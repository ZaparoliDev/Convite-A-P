// Regras compartilhadas da confirmação de presença (um link por pessoa/família)
const crypto = require("crypto");

// Até o fim do dia 05/02/2027 (horário de Brasília)
const PRAZO = new Date("2027-02-05T23:59:59-03:00");
const MAX_POR_CONVITE = 20;

// 8 caracteres sem os que se confundem (0/O, 1/I/L) — fácil de ditar e impossível de adivinhar
const ALFABETO = "ABCDEFGHJKMNPQRSTUVWXYZ23456789";
function gerarCodigo() {
  let c = "";
  for (let i = 0; i < 8; i++) c += ALFABETO[crypto.randomInt(ALFABETO.length)];
  return c;
}
const codigoValido = c => typeof c === "string" && /^[A-Z2-9]{8}$/.test(c);

const limpar = (v, max) => String(v ?? "").replace(/\s+/g, " ").trim().slice(0, max);

function lerCorpo(req) {
  if (typeof req.body === "string") { try { return JSON.parse(req.body || "{}"); } catch { return null; } }
  return req.body || {};
}

// Dados de um convite cadastrado pelos noivos
function validarConvite(corpo) {
  const nome = limpar(corpo.nome, 80);
  const maxPessoas = Math.trunc(Number(corpo.maxPessoas));
  const telefone = limpar(corpo.telefone, 20).replace(/\D/g, "");
  // o nome é opcional: sem ele, o convite chega sem personalização e quem confirma escreve os próprios nomes
  if (!(maxPessoas >= 1 && maxPessoas <= MAX_POR_CONVITE)) return { erro: `O limite deve ser de 1 a ${MAX_POR_CONVITE} pessoas.` };
  if (telefone && (telefone.length < 10 || telefone.length > 13)) return { erro: "WhatsApp inválido (use DDD + número)." };
  return { dados: { nome, maxPessoas, telefone } };
}

// Resposta do convidado: { vai, pessoas, nomes[], recado }
function validarResposta(corpo, maxPessoas) {
  const vai = corpo.vai === "sim" ? "sim" : corpo.vai === "nao" ? "nao" : null;
  if (!vai) return { erro: "Diga se vai ou não." };
  const recado = limpar(corpo.recado, 400);
  const recebidos = Array.isArray(corpo.nomes) ? corpo.nomes : [];
  if (vai === "nao") {
    const quem = limpar(recebidos[0], 80);
    return { dados: { vai, pessoas: 0, nomes: quem ? [quem] : [], recado } };
  }
  const pessoas = Math.trunc(Number(corpo.pessoas));
  if (!(pessoas >= 1)) return { erro: "Quantidade de pessoas inválida." };
  if (pessoas > maxPessoas) return { erro: `Este convite é para até ${maxPessoas} ${maxPessoas === 1 ? "pessoa" : "pessoas"}.` };
  const nomes = [];
  for (let i = 0; i < pessoas; i++) {
    const n = limpar(recebidos[i], 80);
    if (n.length < 2) return { erro: i === 0 ? "Escreva o seu nome." : `Escreva o nome da ${i + 1}ª pessoa.` };
    nomes.push(n);
  }
  return { dados: { vai, pessoas, nomes, recado } };
}

module.exports = { PRAZO, MAX_POR_CONVITE, gerarCodigo, codigoValido, validarConvite, validarResposta, lerCorpo, limpar };
