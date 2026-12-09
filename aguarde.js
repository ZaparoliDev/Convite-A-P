/* Tela de "aguarde" para as conversas com o banco de dados e os envios de arquivo.
   Usada por index.html, presentes.html, admin-presentes.html e painel.html.
   - Envolve o fetch da página: toda chamada a /api/... mostra a tela se demorar.
   - Gravações e envios aparecem depois de 250 ms; leituras, depois de 600 ms (sem piscar quando o servidor é rápido).
   - Enquanto aparece, bloqueia toques (evita enviar duas vezes).
   - <script src="aguarde.js" data-ignorar="GET /api/convite"> : chamadas que acontecem em segundo plano e não mostram a tela.
   - Aguarde.proxima("texto") troca a mensagem da próxima chamada; Aguarde.mostrar()/esconder() para uso manual.
   - Teste: no modo demonstração, ?lento=1 faz cada chamada demorar 1,5 s para ver a tela. */
(function () {
  if (window.Aguarde) return;
  const script = document.currentScript;
  const ignorar = String(script?.dataset.ignorar || "").split(",").map(s => s.trim()).filter(Boolean)
    .map(s => { const [m, u] = s.includes(" ") ? s.split(/\s+/) : ["*", s]; return { metodo: m.toUpperCase(), url: u }; });
  const params = new URLSearchParams(location.search);
  const lento = params.has("lento") && (params.has("demo") || location.protocol === "file:");

  const css = `
#aguarde{position:fixed;inset:0;z-index:2147483000;display:grid;place-items:center;padding:24px;background:rgba(18,23,12,.58);
  opacity:0;visibility:hidden;transition:opacity .22s ease,visibility 0s linear .22s;-webkit-tap-highlight-color:transparent}
#aguarde.ativo{opacity:1;visibility:visible;transition:opacity .22s ease}
#aguarde .ag-cartao{display:grid;justify-items:center;gap:12px;min-width:220px;max-width:320px;padding:26px 26px 22px;text-align:center;
  color:#2A3420;background:#F3EEDC;border:1px solid rgba(184,145,63,.55);border-radius:22px;box-shadow:0 18px 50px rgba(0,0,0,.35);
  transform:translateY(10px) scale(.97);transition:transform .3s cubic-bezier(.2,.9,.3,1.2)}
#aguarde.ativo .ag-cartao{transform:none}
#aguarde .ag-roda{position:relative;width:64px;height:64px}
#aguarde .ag-roda::before{content:"";position:absolute;inset:0;border-radius:50%;border:3px solid rgba(184,145,63,.22);border-top-color:#B8913F;animation:ag-gira 1s linear infinite}
#aguarde .ag-roda svg{position:absolute;inset:17px;width:30px;height:30px;color:#8A6A2A;animation:ag-brilha 1.6s ease-in-out infinite}
#aguarde .ag-texto{font:600 1.22rem/1.3 "Cormorant Garamond",Georgia,serif}
#aguarde .ag-sub{font:500 .95rem/1.35 "Cormorant Garamond",Georgia,serif;color:#5B6440}
#aguarde .ag-lento{display:none;font:500 .9rem/1.35 "Cormorant Garamond",Georgia,serif;color:#7A5A1E}
#aguarde.demorando .ag-lento{display:block}
@keyframes ag-gira{to{transform:rotate(360deg)}}
@keyframes ag-brilha{0%,100%{transform:scale(.82) rotate(0);opacity:.75}50%{transform:scale(1.08) rotate(45deg);opacity:1}}
@media (prefers-reduced-motion:reduce){#aguarde .ag-roda::before{animation-duration:2.4s}#aguarde .ag-roda svg{animation:none}#aguarde .ag-cartao{transition:none}}`;

  let tela, contagem = 0, timerMostrar = null, timerLento = null, mensagemFixa = null;

  function montar() {
    if (tela) return tela;
    const st = document.createElement("style"); st.textContent = css; document.head.appendChild(st);
    tela = document.createElement("div"); tela.id = "aguarde"; tela.setAttribute("role", "status"); tela.setAttribute("aria-live", "polite");
    tela.innerHTML = `<div class="ag-cartao"><div class="ag-roda" aria-hidden="true"><svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 1.5c.5 5.6 4.9 10 10.5 10.5-5.6.5-10 4.9-10.5 10.5C11.5 16.9 7.1 12.5 1.5 12 7.1 11.5 11.5 7.1 12 1.5Z"/></svg></div>
      <div class="ag-texto">Aguarde…</div><div class="ag-sub">Só um instante</div>
      <div class="ag-lento">A internet está lenta. Não feche esta tela.</div></div>`;
    // segura toques e rolagem por baixo enquanto espera
    ["click", "touchmove", "wheel"].forEach(ev => tela.addEventListener(ev, e => { e.preventDefault(); e.stopPropagation(); }, { passive: false }));
    document.body.appendChild(tela);
    return tela;
  }

  function mostrar(texto, sub) {
    montar();
    tela.querySelector(".ag-texto").textContent = texto || "Aguarde…";
    tela.querySelector(".ag-sub").textContent = sub || "Só um instante";
    tela.classList.add("ativo"); tela.classList.remove("demorando");
    document.body.setAttribute("aria-busy", "true");
    if (document.activeElement && document.activeElement.blur && /INPUT|TEXTAREA/.test(document.activeElement.tagName)) document.activeElement.blur();
    clearTimeout(timerLento); timerLento = setTimeout(() => tela.classList.add("demorando"), 12000);
  }
  function esconder() {
    clearTimeout(timerMostrar); clearTimeout(timerLento); timerMostrar = null;
    if (tela) tela.classList.remove("ativo", "demorando");
    document.body.removeAttribute("aria-busy");
  }

  // Mensagem de acordo com o que está sendo feito
  function mensagem(url, metodo, corpo) {
    const b = typeof corpo === "string" ? corpo : "";
    const temArquivo = /"(comprovante|imagem)"\s*:\s*"data:/.test(b);
    if (/"comprovante"\s*:\s*"data:/.test(b)) return ["Enviando o comprovante…", "Pode levar alguns segundos"];
    if (/"imagem"\s*:\s*"data:/.test(b)) return ["Enviando a foto…", "Pode levar alguns segundos"];
    if (/\/api\/fotos/.test(url)) return ["Buscando fotos…", "Procurando no Google Imagens"];
    if (/\/api\/confirmar/.test(url)) return ["Enviando sua resposta…", "Só um instante"];
    if (/\/api\/reservar/.test(url)) {
      if (metodo === "DELETE") return ["Desfazendo a reserva…", "Só um instante"];
      if (/"pix"\s*:/.test(b)) return ["Gerando o seu Pix…", "Reservando o presente no seu nome"];
      if (metodo === "POST") return ["Reservando o presente…", "Só um instante"];
    }
    if (/\/api\/contribuir/.test(url)) return ["Enviando o comprovante…", "Pode levar alguns segundos"];
    if (/[?&]comprovante=/.test(url)) return ["Abrindo o comprovante…", "Só um instante"];
    if (/"acao"\s*:\s*"criar"/.test(b)) return ["Criando o convite…", "Só um instante"];
    if (/"acao"\s*:\s*"importar"/.test(b)) return ["Cadastrando os convites…", "Pode levar alguns segundos"];
    if (/"acao"\s*:\s*"lembrete"/.test(b)) return ["Registrando o lembrete…", "Só um instante"];
    if (metodo === "GET") return ["Carregando…", "Buscando as informações"];
    if (/"acao"\s*:\s*"excluir/.test(b) || metodo === "DELETE") return ["Excluindo…", "Só um instante"];
    return [temArquivo ? "Enviando…" : "Salvando…", "Só um instante"];
  }

  function deveIgnorar(url, metodo) {
    return ignorar.some(r => (r.metodo === "*" || r.metodo === metodo) && url.includes(r.url));
  }

  // Acompanha uma espera: mostra a tela se passar do tempo e esconde quando a última terminar
  function acompanhar(fazer, texto, sub, metodo) {
    contagem++;
    if (!tela || !tela.classList.contains("ativo")) {
      clearTimeout(timerMostrar);
      timerMostrar = setTimeout(() => { if (contagem > 0) mostrar(texto, sub); }, metodo === "GET" ? 600 : 250);
    } else { tela.querySelector(".ag-texto").textContent = texto; tela.querySelector(".ag-sub").textContent = sub; }
    const atraso = lento ? new Promise(r => setTimeout(r, 1500)) : Promise.resolve();
    return atraso.then(fazer).finally(() => {
      contagem = Math.max(0, contagem - 1);
      if (!contagem) esconder();
    });
  }

  const fetchAntes = window.fetch.bind(window);
  window.fetch = function (entrada, opcoes) {
    const url = typeof entrada === "string" ? entrada : (entrada && entrada.url) || "";
    const metodo = String((opcoes && opcoes.method) || (entrada && entrada.method) || "GET").toUpperCase();
    if (!/\/api\//.test(url) || deveIgnorar(url, metodo)) { mensagemFixa = null; return fetchAntes(entrada, opcoes); }
    const [texto, sub] = mensagemFixa || mensagem(url, metodo, opcoes && opcoes.body);
    mensagemFixa = null;
    return acompanhar(() => fetchAntes(entrada, opcoes), texto, sub, metodo);
  };

  window.Aguarde = {
    mostrar, esconder,
    // para chamadas que não usam fetch (o modo demonstração do convite e do painel)
    durante(fazer, url, metodo, corpo) {
      metodo = String(metodo || "GET").toUpperCase();
      if (deveIgnorar(url || "", metodo)) return Promise.resolve().then(fazer);
      const [texto, sub] = mensagemFixa || mensagem(url || "", metodo, corpo); mensagemFixa = null;
      return acompanhar(fazer, texto, sub, metodo);
    },
    proxima(texto, sub) { mensagemFixa = [texto, sub || "Só um instante"]; },
  };
})();
