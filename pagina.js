// Faixa de idiomas da abertura e abas de SEO, AEO e GEO.
{
  // faixa da abertura: anda sempre, em qualquer computador; quem preferir para no botão de pausa
  const faixa = document.querySelector('.faixa'), pausa = document.getElementById('pausa');
  const passa = faixa.animate([{ transform: 'translateX(0)' }, { transform: 'translateX(-50%)' }], { duration: 34000, iterations: Infinity });
  let rodando = true;
  pausa.addEventListener('click', () => {
    rodando = !rodando; rodando ? passa.play() : passa.pause(); dispatchEvent(new CustomEvent('pausa', { detail: !rodando }));
    pausa.querySelector('path').setAttribute('d', rodando ? 'M4 2h4v14H4zM10 2h4v14h-4z' : 'M4 2l12 7-12 7z'); pausa.setAttribute('aria-label', rodando ? 'Pausar os movimentos' : 'Continuar os movimentos');
  });

  const abas = [...document.querySelectorAll('[role=tab]')], tela = document.getElementById('tela'), resp = document.getElementById('resp');
  const TEXTOS = [
    resp.innerHTML,
    '<p style="font-size:19px;line-height:1.4">Na <mark>Sua empresa</mark>, a 5 minutos daqui. O conserto fica pronto no mesmo dia.</p><div class="vazio"></div><div class="vazio c"></div><p class="exp"><b>Otimização para mecanismos de resposta.</b> As dúvidas do seu cliente respondidas de forma direta, para virar o destaque do Google e a resposta por voz.</p>',
    '<p>Há algumas opções na região. A <mark>Sua empresa</mark> conserta no mesmo dia e mostra os preços no site. Quer que eu trace a rota?</p><div class="vazio"></div><div class="vazio c"></div><p class="exp"><b>Otimização para IAs generativas.</b> Informação clara e consistente sobre a sua marca, para ChatGPT, Gemini, Perplexity e Claude poderem citar você.</p>',
  ];
  function abrir(n, foco) { abas.forEach((a, i) => { a.setAttribute('aria-selected', i === n); a.tabIndex = i === n ? 0 : -1; }); tela.setAttribute('aria-labelledby', 't' + n); resp.innerHTML = TEXTOS[n]; if (foco) abas[n].focus(); }
  abas.forEach((a, i) => { a.addEventListener('click', () => abrir(i)); a.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) abrir((i + d + 3) % 3, true); }); });
}
