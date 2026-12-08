const { exigirSenha } = require("../lib/auth");

// Fotos automáticas dos presentes (só para os noivos: cabeçalho x-senha)
//   GET ?q=air+fryer      → até 10 fotos do Google Imagens (via Serper.dev, chave SERPER_API_KEY)
//   GET ?url=https://...  → baixa a foto escolhida e devolve os bytes, para o painel reduzir e salvar no banco
// A API oficial de busca do Google foi fechada para novos clientes e será desligada em 01/01/2027;
// o Serper entrega os mesmos resultados do Google Imagens (2.500 buscas grátis ao criar a conta).
const MAX_BYTES = 6 * 1024 * 1024;

function enderecoPrivado(host) {
  return /^(localhost|.*\.local|.*\.internal)$/i.test(host)
    || /^(127\.|10\.|192\.168\.|169\.254\.|172\.(1[6-9]|2\d|3[01])\.|0\.)/.test(host)
    || host.includes(":");                       // IPv6 literal
}

async function buscar(termo, res) {
  const chave = process.env.SERPER_API_KEY;
  if (!chave) return res.status(503).json({ erro: "A busca de fotos ainda não foi ligada: falta a chave SERPER_API_KEY no Vercel (veja o LEIA-ME)." });
  const r = await fetch("https://google.serper.dev/images", {
    method: "POST",
    headers: { "X-API-KEY": chave, "Content-Type": "application/json" },
    body: JSON.stringify({ q: termo, gl: "br", hl: "pt-br", num: 20 }),
    signal: AbortSignal.timeout(9000),
  });
  if (r.status === 401 || r.status === 403) return res.status(503).json({ erro: "A chave SERPER_API_KEY foi recusada. Confira no Vercel." });
  if (!r.ok) return res.status(502).json({ erro: "A busca de fotos não respondeu. Tente de novo." });
  const j = await r.json();
  const fotos = (j.images || [])
    .filter(f => /^https:\/\//i.test(f.imageUrl || "") && !/\.svg(\?|$)/i.test(f.imageUrl))
    .filter(f => !f.imageWidth || (f.imageWidth >= 250 && f.imageHeight >= 250))
    .map(f => ({ url: f.imageUrl, miniatura: f.thumbnailUrl || f.imageUrl, fonte: f.domain || f.source || "", largura: f.imageWidth || 0, altura: f.imageHeight || 0 }))
    // fotos mais "quadradas" primeiro: ficam melhor no arco do cartão
    .sort((a, b) => quadrado(b) - quadrado(a))
    .slice(0, 10);
  return res.status(200).json({ fotos });
}
const quadrado = f => (f.largura && f.altura ? Math.min(f.largura, f.altura) / Math.max(f.largura, f.altura) : .5);

async function baixar(endereco, res) {
  let u;
  try { u = new URL(endereco); } catch { return res.status(400).json({ erro: "Endereço da foto inválido." }); }
  if (u.protocol !== "https:" || enderecoPrivado(u.hostname)) return res.status(400).json({ erro: "Endereço da foto inválido." });
  let r;
  try {
    r = await fetch(u, { redirect: "follow", signal: AbortSignal.timeout(9000), headers: { "User-Agent": "Mozilla/5.0 (lista de presentes)", Accept: "image/*" } });
  } catch { return res.status(502).json({ erro: "Não foi possível baixar essa foto. Escolha outra." }); }
  const tipo = (r.headers.get("content-type") || "").split(";")[0].trim().toLowerCase();
  if (!r.ok || !/^image\/(jpeg|png|webp|gif|avif)$/.test(tipo)) return res.status(502).json({ erro: "Esse site não liberou a foto. Escolha outra." });
  if (Number(r.headers.get("content-length") || 0) > MAX_BYTES) return res.status(413).json({ erro: "Foto grande demais. Escolha outra." });
  const dados = Buffer.from(await r.arrayBuffer());
  if (dados.length > MAX_BYTES) return res.status(413).json({ erro: "Foto grande demais. Escolha outra." });
  res.setHeader("Content-Type", tipo);
  return res.status(200).end(dados);
}

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).json({ erro: "Método não permitido" }); }
  if (!(await exigirSenha(req, res))) return;
  try {
    const termo = String(req.query?.q || "").replace(/\s+/g, " ").trim().slice(0, 120);
    if (termo) return await buscar(termo, res);
    if (req.query?.url) return await baixar(String(req.query.url), res);
    return res.status(400).json({ erro: "Informe o que buscar." });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: "Não foi possível buscar fotos agora." });
  }
};
