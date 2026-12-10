// /api/painel — só os noivos (cabeçalho x-senha = ADMIN_SENHA)
// GET            → lista de convites com respostas e totais
// POST { acao }  → criar | importar | editar | excluir | editarResposta | apagarResposta
const { getDb } = require("../lib/db");
const { exigirSenha } = require("../lib/auth");
const { gerarCodigo, codigoValido, validarConvite, validarResposta, lerCorpo, limpar } = require("../lib/convites");

async function codigoLivre(col) {
  for (let i = 0; i < 10; i++) {
    const c = gerarCodigo();
    if (!(await col.findOne({ _id: c }, { projection: { _id: 1 } }))) return c;
  }
  throw new Error("Não foi possível gerar um código");
}

async function listar(db) {
  const convites = await db.collection("convites").find({}).sort({ criadoEm: 1 }).toArray();
  const respostas = await db.collection("respostas").find({}).toArray();
  const porCodigo = new Map(respostas.map(r => [r._id, r]));
  const lista = convites.map(c => {
    const r = porCodigo.get(c._id);
    return {
      codigo: c._id, nome: c.nome, maxPessoas: c.maxPessoas, telefone: c.telefone || "", criadoEm: c.criadoEm,
      lembradoEm: c.lembradoEm || null, lembretes: c.lembretes || 0,
      resposta: r ? { vai: r.vai, pessoas: r.pessoas, nomes: r.nomes || [], recado: r.recado || "", atualizadoEm: r.atualizadoEm } : null,
    };
  });
  const vao = lista.filter(c => c.resposta?.vai === "sim");
  return {
    totais: {
      convites: lista.length,
      convidados: lista.reduce((s, c) => s + c.maxPessoas, 0),
      confirmados: vao.reduce((s, c) => s + c.resposta.pessoas, 0),
      naoVao: lista.filter(c => c.resposta?.vai === "nao").length,
      aguardando: lista.filter(c => !c.resposta).length,
    },
    lista,
  };
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (!(await exigirSenha(req, res))) return;
  try {
    const db = await getDb();
    const convites = db.collection("convites");
    const respostas = db.collection("respostas");

    if (req.method === "GET") return res.status(200).json(await listar(db));
    if (req.method !== "POST") { res.setHeader("Allow", "GET, POST"); return res.status(405).json({ erro: "Método não permitido" }); }

    const corpo = lerCorpo(req);
    if (!corpo) return res.status(400).json({ erro: "Dados inválidos." });
    const codigo = String(corpo.codigo || "").toUpperCase();

    switch (corpo.acao) {
      case "criar": {
        const { erro, dados } = validarConvite(corpo);
        if (erro) return res.status(400).json({ erro });
        const _id = await codigoLivre(convites);
        await convites.insertOne({ _id, ...dados, criadoEm: new Date() });
        return res.status(200).json({ ok: true, codigo: _id });
      }
      case "importar": {
        // texto colado: uma linha por convite → "Nome; pessoas; WhatsApp(opcional)"
        const linhas = String(corpo.texto || "").split(/\r?\n/).map(l => l.trim()).filter(Boolean).slice(0, 500);
        const criados = [], erros = [];
        for (const [i, linha] of linhas.entries()) {
          const [nome, max, tel] = linha.split(/[;\t]/).map(p => limpar(p, 80));
          const { erro, dados } = validarConvite({ nome, maxPessoas: max || 1, telefone: tel });
          if (erro) { erros.push(`Linha ${i + 1} (${nome || "sem nome"}): ${erro}`); continue; }
          const _id = await codigoLivre(convites);
          await convites.insertOne({ _id, ...dados, criadoEm: new Date(Date.now() + i) });
          criados.push(_id);
        }
        return res.status(200).json({ ok: true, criados: criados.length, erros });
      }
      case "editar": {
        if (!codigoValido(codigo)) return res.status(404).json({ erro: "Convite não encontrado." });
        const { erro, dados } = validarConvite(corpo);
        if (erro) return res.status(400).json({ erro });
        // não deixa o limite ficar menor que o número de pessoas que já confirmaram
        const jaRespondeu = await respostas.findOne({ _id: codigo }, { projection: { vai: 1, pessoas: 1 } });
        if (jaRespondeu?.vai === "sim" && jaRespondeu.pessoas > dados.maxPessoas) {
          return res.status(400).json({ erro: `Este convite já tem ${jaRespondeu.pessoas} pessoas confirmadas. Para diminuir o limite, primeiro ajuste a resposta (Editar → Resposta).` });
        }
        const r = await convites.updateOne({ _id: codigo }, { $set: dados });
        if (!r.matchedCount) return res.status(404).json({ erro: "Convite não encontrado." });
        return res.status(200).json({ ok: true });
      }
      case "lembrete": {          // os noivos mandaram lembrete pelo WhatsApp: guarda quando (aparece no cartão)
        if (!codigoValido(codigo)) return res.status(404).json({ erro: "Convite não encontrado." });
        const r = await convites.updateOne({ _id: codigo }, { $set: { lembradoEm: new Date() }, $inc: { lembretes: 1 } });
        if (!r.matchedCount) return res.status(404).json({ erro: "Convite não encontrado." });
        return res.status(200).json({ ok: true });
      }
      case "excluir": {
        if (!codigoValido(codigo)) return res.status(404).json({ erro: "Convite não encontrado." });
        await convites.deleteOne({ _id: codigo });
        await respostas.deleteOne({ _id: codigo });
        return res.status(200).json({ ok: true });
      }
      case "editarResposta": {
        const convite = codigoValido(codigo) && await convites.findOne({ _id: codigo });
        if (!convite) return res.status(404).json({ erro: "Convite não encontrado." });
        const { erro, dados } = validarResposta(corpo, convite.maxPessoas);
        if (erro) return res.status(400).json({ erro });
        const agora = new Date();
        await respostas.updateOne({ _id: codigo }, { $set: { ...dados, atualizadoEm: agora, pelosNoivos: true }, $setOnInsert: { criadoEm: agora } }, { upsert: true });
        return res.status(200).json({ ok: true });
      }
      case "apagarResposta": {
        if (!codigoValido(codigo)) return res.status(404).json({ erro: "Convite não encontrado." });
        await respostas.deleteOne({ _id: codigo });
        return res.status(200).json({ ok: true });
      }
      default:
        return res.status(400).json({ erro: "Ação desconhecida." });
    }
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: "Erro no servidor. Tente novamente." });
  }
};
