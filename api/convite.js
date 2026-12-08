// GET /api/convite?c=CODIGO — público: o convite descobre de quem é o link e a resposta anterior
const { getDb } = require("../lib/db");
const { PRAZO, codigoValido } = require("../lib/convites");

module.exports = async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  if (req.method !== "GET") { res.setHeader("Allow", "GET"); return res.status(405).json({ erro: "Método não permitido" }); }
  const c = String(req.query?.c || "").toUpperCase();
  if (!codigoValido(c)) return res.status(404).json({ erro: "Convite não encontrado." });
  try {
    const db = await getDb();
    const convite = await db.collection("convites").findOne({ _id: c });
    if (!convite) return res.status(404).json({ erro: "Convite não encontrado." });
    const r = await db.collection("respostas").findOne({ _id: c });
    return res.status(200).json({
      nome: convite.nome,
      maxPessoas: convite.maxPessoas,
      prazo: PRAZO.toISOString(),
      resposta: r ? { vai: r.vai, pessoas: r.pessoas, nomes: r.nomes || [], recado: r.recado || "" } : null,
    });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ erro: "Não foi possível carregar o convite agora." });
  }
};
