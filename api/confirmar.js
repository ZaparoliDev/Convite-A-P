// POST /api/confirmar — público: o convidado responde pelo link pessoal { c, vai, pessoas, nomes[], recado }
const { getDb } = require("../lib/db");
const { PRAZO, codigoValido, validarResposta, lerCorpo } = require("../lib/convites");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "POST") { res.setHeader("Allow", "POST"); return res.status(405).json({ erro: "Método não permitido" }); }
  if (new Date() > PRAZO) return res.status(403).json({ erro: "O prazo para confirmar presença terminou." });

  const corpo = lerCorpo(req);
  if (!corpo) return res.status(400).json({ erro: "Dados inválidos." });
  if (corpo.site) return res.status(200).json({ ok: true });            // campo invisível: só robôs preenchem

  const c = String(corpo.c || "").toUpperCase();
  if (!codigoValido(c)) return res.status(404).json({ erro: "Convite não encontrado. Use o link que você recebeu." });

  try {
    const db = await getDb();
    const convite = await db.collection("convites").findOne({ _id: c });
    if (!convite) return res.status(404).json({ erro: "Convite não encontrado. Use o link que você recebeu." });

    const { erro, dados } = validarResposta(corpo, convite.maxPessoas);
    if (erro) return res.status(400).json({ erro });

    const agora = new Date();
    const r = await db.collection("respostas").updateOne(
      { _id: c },
      { $set: { ...dados, atualizadoEm: agora }, $setOnInsert: { criadoEm: agora } },
      { upsert: true }
    );
    return res.status(200).json({ ok: true, atualizado: r.matchedCount > 0 });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: "Não foi possível salvar agora. Tente novamente em instantes." });
  }
};
