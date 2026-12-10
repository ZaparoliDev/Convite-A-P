/* Modo demonstração da lista de presentes (só carrega com ?demo=1 ou abrindo o arquivo no computador).
   Imita /api/presentes, /api/reservar, /api/contribuir e /api/gerenciar-presentes guardando tudo no navegador.
   No site de verdade este arquivo não é usado: os dados vêm do MongoDB. */
(function () {
  const CHAVE = "demo-presentes-v1";
  let n = 0;
  const novoId = () => (Date.now().toString(16) + (++n).toString(16).padStart(4, "0") + "0000000000000000").slice(0, 24);
  const agora = () => new Date().toISOString();

  function inicial() {
    const t = Date.now();
    const id = i => (t + i).toString(16).padStart(24, "0").slice(-24);
    return {
      itens: [
        ["Jogo de panelas", "cozinha", 450, 1, 1], ["Aparelho de jantar", "mesa", 380, 1, 0], ["Air fryer", "eletro", 420, 1, 0],
        ["Jogo de taças", "mesa", 160, 2, 1], ["Jogo de cama casal", "quarto", 290, 2, 0], ["Cafeteira", "eletro", 250, 1, 0],
        ["Toalhas de banho", "quarto", 140, 2, 0], ["Quadro para a sala", "casa", 220, 1, 0],
      ].map(([nome, categoria, preco, quantidade, reservados], i) => ({
        id: id(i), nome, categoria, preco, quantidade, reservados, descricao: "", link: "", imagem: "",
        reservas: reservados ? [{ id: id(100 + i), item_id: id(i), item_nome: nome, nome: "Tia Marta", recado: "Felicidades!", criadoEm: agora() }] : [],
      })),
      cotas: [
        ["Passagens da lua de mel", "Uma ajudinha para a gente chegar ao destino dos sonhos.", 200, 4000, "aviao"],
        ["Jantar romântico", "Um jantar especial na lua de mel, por sua conta ✦", 150, 600, "jantar"],
        ["Diárias de hotel", "Para descansar depois da festa.", 250, 3000, "hotel"],
        ["Noite sob as estrelas", "Um passeio para ver o céu juntos.", 120, 720, "passeio"],
      ].map(([nome, descricao, valor, meta, icone], i) => ({
        id: id(50 + i), nome, descricao, valor, meta, icone, imagem: "",
        contribuicoes: i === 0 ? [{ id: id(200), codigo: "APDEMO1234", cota_id: id(50), cota_nome: nome, valor: 400, nome: "Padrinhos", recado: "Boa viagem!", status: "recebido", criadoEm: agora() }] : [],
      })),
      config: {
        // DADOS DE EXEMPLO: no site de verdade os noivos preenchem a chave Pix no painel (aba Configurações)
        pixTipo: "email", pixChave: "pix-de-exemplo@exemplo.com.br", pixNome: "PIX DE EXEMPLO", pixCidade: "SAO PAULO",
        whatsapp: "550000000000",   // número FALSO da demonstração (no site de verdade: WhatsApp do noivo)
        textoEntrega: "Você pode levar o presente no dia do casamento ou combinar a entrega com a gente.", mostrarArrecadado: true,
      },
    };
  }
  const gravar = d => { try { localStorage.setItem(CHAVE, JSON.stringify(d)); } catch (e) {} };
  let memoria = null;   // se o navegador não deixar gravar, os dados ficam só nesta aba
  const ler = () => {
    try { const d = JSON.parse(localStorage.getItem(CHAVE)); if (d) return d; } catch (e) {}
    if (!memoria) { memoria = inicial(); gravar(memoria); }      // cria uma vez só (senão os ids mudariam a cada leitura)
    return JSON.parse(JSON.stringify(memoria));
  };
  // comprovantes ficam numa chave separada (só nesta demonstração)
  const COMP = "demo-comprovantes-v1";
  function guardarComprovante(dataUrl) {
    if (!/^data:(image\/(jpeg|png|webp)|application\/pdf);base64,/.test(String(dataUrl || ""))) return null;
    const id = novoId(); let m = {};
    try { m = JSON.parse(localStorage.getItem(COMP)) || {}; } catch (e) {}
    m[id] = dataUrl; try { localStorage.setItem(COMP, JSON.stringify(m)); } catch (e) { (window.__compDemo ||= {})[id] = dataUrl; }
    return id;
  }
  function lerComprovanteDemo(id) {
    try { return (JSON.parse(localStorage.getItem(COMP)) || {})[id] || (window.__compDemo || {})[id]; } catch (e) { return null; }
  }
  const resposta = (status, corpo) => new Response(JSON.stringify(corpo), { status, headers: { "Content-Type": "application/json" } });
  const soma = c => c.contribuicoes.reduce((s, x) => s + Number(x.valor || 0), 0);

  function publico(d) {
    return {
      itens: d.itens.map(({ reservas, ...i }) => i),
      cotas: d.cotas.map(({ contribuicoes, ...c }) => ({ ...c, arrecadado: d.config.mostrarArrecadado ? soma({ contribuicoes }) : null, contribuicoes: contribuicoes.length })),
      config: { pix: d.config.pixChave ? { tipo: d.config.pixTipo, chave: d.config.pixChave, nome: d.config.pixNome, cidade: d.config.pixCidade } : null,
        whatsapp: d.config.whatsapp, textoEntrega: d.config.textoEntrega, pixNosItens: d.config.pixNosItens !== false },
    };
  }
  const lerValor = v => { if (v === "" || v == null) return null; let s = String(v).replace(/[R$\s]/g, ""); if (s.includes(",")) s = s.replace(/\./g, "").replace(",", "."); return Number(s); };

  function gerenciar(metodo, b, d, u_) {
    if (metodo === "GET" && u_.searchParams.get("comprovante")) {
      const dataUrl = lerComprovanteDemo(u_.searchParams.get("comprovante"));
      if (!dataUrl) return resposta(404, { erro: "Comprovante não encontrado." });
      return original(dataUrl);
    }
    if (metodo === "GET") return resposta(200, { ...d, cotas: d.cotas.map(c => ({ ...c, arrecadado: soma(c) })), avulsas: { reservas: [], contribuicoes: [] } });
    const achar = (lista, id) => lista.find(x => x.id === id);
    switch (b.acao) {
      case "salvarItem": {
        const dados = { nome: b.nome, categoria: b.categoria, descricao: b.descricao || "", preco: lerValor(b.preco), quantidade: Number(b.quantidade) || 1, link: b.link || "" };
        if (!dados.nome || dados.nome.length < 2) return resposta(400, { erro: "Informe o nome do presente." });
        const img = b.imagem === undefined ? undefined : String(b.imagem || "");
        let idSalvo = b.id;
        if (b.id) { const i = achar(d.itens, b.id); Object.assign(i, dados, img === undefined ? {} : { imagem: img }); }
        else { idSalvo = novoId(); d.itens.push({ id: idSalvo, ...dados, imagem: img || "", reservados: 0, reservas: [] }); }
        gravar(d); return resposta(200, { ok: true, id: idSalvo });
      }
      case "excluirItem": { const i = achar(d.itens, b.id); const n = i ? i.reservas.filter(r => r.pix).length : 0;
        if (n) return resposta(409, { erro: `Este presente tem ${n} Pix registrado${n > 1 ? "s" : ""}. Libere cada Pix antes de excluir o presente.` });
        d.itens = d.itens.filter(i => i.id !== b.id); break; }
      case "liberarReserva": for (const i of d.itens) { const k = i.reservas.findIndex(r => r.id === b.id); if (k >= 0) { i.reservas.splice(k, 1); i.reservados = Math.max(0, i.reservados - 1); } } break;
      case "salvarCota": {
        const dados = { nome: b.nome, descricao: b.descricao || "", valor: lerValor(b.valor), meta: lerValor(b.meta), icone: b.icone || "presente" };
        if (!(dados.valor >= 1)) return resposta(400, { erro: "O valor da cota vai de R$ 1 a R$ 50.000." });
        const img = b.imagem === undefined ? undefined : String(b.imagem || "");
        if (b.id) Object.assign(achar(d.cotas, b.id), dados, img === undefined ? {} : { imagem: img });
        else d.cotas.push({ id: novoId(), ...dados, imagem: img || "", contribuicoes: [] });
        break;
      }
      case "excluirCota": { const c = achar(d.cotas, b.id); const n = c ? c.contribuicoes.length : 0;
        if (n) return resposta(409, { erro: `Esta cota já recebeu ${n} Pix. Exclua cada Pix da cota antes de excluir a cota.` });
        d.cotas = d.cotas.filter(c => c.id !== b.id); break; }
      case "marcarContribuicao": for (const c of d.cotas) for (const x of c.contribuicoes) if (x.id === b.id) x.status = b.status === "recebido" ? "recebido" : "informado"; break;
      case "marcarReservaPix": for (const i of d.itens) for (const r of i.reservas) if (r.id === b.id && r.pix) r.pix.status = b.status === "recebido" ? "recebido" : "informado"; break;
      case "anexarComprovante": {
        const cid = guardarComprovante(b.comprovante);
        if (!cid) return resposta(400, { erro: "Envie uma imagem ou PDF." });
        if (b.tipo === "reserva") { for (const i of d.itens) for (const r of i.reservas) if (r.id === b.id && r.pix) r.pix.comprovante_id = cid; }
        else for (const c of d.cotas) for (const x of c.contribuicoes) if (x.id === b.id) x.comprovante_id = cid;
        break;
      }
      case "excluirContribuicao": for (const c of d.cotas) c.contribuicoes = c.contribuicoes.filter(x => x.id !== b.id); break;
      case "salvarConfig":
        if (String(b.pixChave || "").trim() && !String(b.whatsapp || "").replace(/\D/g, "")) return resposta(400, { erro: "Informe o WhatsApp do noivo: é para lá que os convidados mandam o comprovante do Pix." });
        // mesma normalização da chave que o servidor faz (lib/presentes.js → normalizarChave)
        const dig = String(b.pixChave || "").replace(/\D/g, ""), bruta = String(b.pixChave || "").trim();
        const chaveNorm = b.pixTipo === "telefone" ? (dig.length === 10 || dig.length === 11 ? "+55" + dig : dig.startsWith("55") ? "+" + dig : bruta)
          : b.pixTipo === "cpf" || b.pixTipo === "cnpj" ? dig : b.pixTipo === "email" || b.pixTipo === "aleatoria" ? bruta.toLowerCase() : bruta;
        Object.assign(d.config, { pixTipo: b.pixTipo, pixChave: chaveNorm, pixNome: b.pixNome, pixCidade: b.pixCidade, whatsapp: b.whatsapp, textoEntrega: b.textoEntrega, mostrarArrecadado: b.mostrarArrecadado !== false, pixNosItens: b.pixNosItens !== false }); break;
      default: return resposta(400, { erro: "Ação desconhecida." });
    }
    gravar(d);
    return resposta(200, { ok: true, config: d.config });
  }

  // fotos de exemplo (desenhos) no lugar das do Google
  function fotosDemo(termo) {
    const cores = [["#EFE6CF", "#B8975A"], ["#E3E7D3", "#6E7A45"], ["#F2ECE0", "#8C6B3A"], ["#E9E4D2", "#4F5E33"], ["#F5F0E4", "#A07B45"], ["#E6E1CC", "#5A6B32"]];
    const nome = String(termo).replace(/[<>&"]/g, "").slice(0, 22);
    return cores.map(([fundo, tinta], n) => {
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 600"><rect width="600" height="600" fill="${fundo}"/><rect x="170" y="150" width="260" height="230" rx="${20 + n * 18}" fill="${tinta}" opacity=".85"/><ellipse cx="300" cy="420" rx="170" ry="18" fill="#000" opacity=".08"/><text x="300" y="500" font-family="Georgia" font-size="34" fill="${tinta}" text-anchor="middle">${nome}</text><text x="300" y="545" font-family="Georgia" font-size="22" font-style="italic" fill="${tinta}" opacity=".7" text-anchor="middle">foto de exemplo ${n + 1}</text></svg>`;
      const url = "data:image/svg+xml," + encodeURIComponent(svg);
      return { url, miniatura: url, fonte: "exemplo", largura: 600, altura: 600 };
    });
  }

  const original = window.fetch.bind(window);
  window.fetch = async function (url, op) {
    const u = new URL(String(url), location.href);
    if (!/\/api\/(presentes|reservar|contribuir|gerenciar-presentes|fotos)$/.test(u.pathname)) return original(url, op);
    await new Promise(r => setTimeout(r, 250));
    const metodo = (op && op.method) || "GET";
    const b = op && op.body ? JSON.parse(op.body) : {};
    const d = ler();
    if (u.pathname.endsWith("/presentes")) return resposta(200, publico(d));
    if (u.pathname.endsWith("/fotos")) {      // no site de verdade: fotos do Google Imagens (chave SERPER_API_KEY)
      if (u.searchParams.get("q")) return resposta(200, { fotos: fotosDemo(u.searchParams.get("q")) });
      const svg = decodeURIComponent(String(u.searchParams.get("url")).replace(/^data:image\/svg\+xml,/, ""));
      return new Response(new Blob([svg], { type: "image/svg+xml" }), { status: 200 });
    }
    if (u.pathname.endsWith("/gerenciar-presentes")) return gerenciar(metodo, b, d, u);
    if (u.pathname.endsWith("/contribuir")) {
      const c = d.cotas.find(x => x.id === b.cota_id);
      if (!c) return resposta(404, { erro: "Essa cota não está mais na lista." });
      if (c.contribuicoes.some(x => x.codigo === b.codigo)) return resposta(200, { ok: true });
      const comprovante_id = guardarComprovante(b.comprovante);
      if (!comprovante_id) return resposta(400, { erro: "Anexe o comprovante do Pix (print, foto ou PDF) para concluir." });
      c.contribuicoes.push({ comprovante_id, id: novoId(), codigo: b.codigo, cota_id: c.id, cota_nome: c.nome, valor: Number(b.valor), nome: b.nome, recado: b.recado || "", status: "informado", criadoEm: agora() });
      gravar(d); return resposta(200, { ok: true });
    }
    // /api/reservar
    if (metodo === "GET") {
      const ids = (u.searchParams.get("ids") || "").split(",");
      return resposta(200, { existem: d.itens.flatMap(i => i.reservas.map(r => r.id)).filter(id => ids.includes(id)) });
    }
    if (metodo === "POST") {
      const i = d.itens.find(x => x.id === b.item_id);
      if (!i) return resposta(404, { erro: "Esse presente não está mais na lista." });
      if (i.reservados >= i.quantidade) return resposta(409, { erro: "Esse presente acabou de ser escolhido por outra pessoa." });
      if (!b.nome || b.nome.trim().length < 3) return resposta(400, { erro: "Informe seu nome para os noivos saberem quem presenteou." });
      const r = { id: novoId(), item_id: i.id, item_nome: i.nome, nome: b.nome, recado: b.recado || "", criadoEm: agora(), ...(b.pix ? { pix: { valor: Number(b.pix.valor), codigo: b.pix.codigo, status: "informado" } } : {}) };
      i.reservas.push(r); i.reservados += 1; gravar(d);
      return resposta(200, { ok: true, reserva: { id: r.id, token: "demo" } });
    }
    if (metodo === "PATCH") {
      const r = d.itens.flatMap(i => i.reservas).find(x => x.id === b.reserva_id);
      if (!r) return resposta(404, { erro: "Essa reserva não existe mais. Escolha o presente de novo." });
      const comprovante_id = guardarComprovante(b.comprovante);
      if (!comprovante_id) return resposta(400, { erro: "Anexe o comprovante do Pix (print, foto ou PDF) para concluir." });
      r.pix = { ...(r.pix || {}), comprovante_id, enviadoEm: agora() }; gravar(d);
      return resposta(200, { ok: true });
    }
    if (metodo === "DELETE") {
      for (const i of d.itens) { const k = i.reservas.findIndex(r => r.id === b.reserva_id); if (k >= 0) { i.reservas.splice(k, 1); i.reservados = Math.max(0, i.reservados - 1); } }
      gravar(d); return resposta(200, { ok: true });
    }
    return resposta(405, { erro: "Método não permitido" });
  };
  window.MODO_DEMO_PRESENTES = true;
  document.addEventListener("DOMContentLoaded", () => {
    const selo = document.createElement("p");
    selo.textContent = "Demonstração · nada é salvo";
    selo.style.cssText = "display:table;margin:10px auto 0;position:relative;z-index:95;padding:6px 14px;font:600 .62rem/1 Manrope,sans-serif;letter-spacing:.12em;text-transform:uppercase;color:var(--ceu-alto);background:var(--ouro);border-radius:999px;pointer-events:none;white-space:nowrap";
    document.body.insertBefore(selo, document.body.firstChild);
    const senha = document.getElementById("senha");
    if (senha && document.getElementById("login")) { senha.value = "demo"; document.getElementById("login").requestSubmit(); }
  });
})();
