// Carrossel dos trabalhos e abas de SEO, AEO e GEO.
{
  // carrossel: anda sozinho, para com o mouse em cima e aceita arrastar
  const obras = document.querySelector('.obras'), trilho = obras.querySelector('ul'), base = [...trilho.children], N = base.length;
  for (let v = 0; v < 4; v++) base.forEach(li => { const c = li.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelector('a').tabIndex = -1; trilho.append(c); });
  let n = N * 2, mao = null, foi = false, dentro = false, visto = false, tocou = 0;
  const lugar = (i, dx = 0) => { const li = trilho.children[i]; return obras.clientWidth / 2 - li.offsetLeft - li.offsetWidth / 2 + dx; };
  const poe = (dx = 0, anima = true) => { trilho.classList.toggle('seco', !anima); trilho.style.transform = `translate3d(${lugar(n, dx)}px,0,0)`; if (!anima) trilho.offsetWidth; };
  const centra = () => { const m = N * 2 + ((n % N) + N) % N; if (m !== n) { n = m; poe(0, false); } };
  trilho.addEventListener('transitionend', e => { if (e.target === trilho) centra(); });
  setInterval(() => { if (visto && !dentro && !mao && !document.hidden && Date.now() - tocou > 7000) { centra(); n++; poe(); } }, 4500);
  new IntersectionObserver(v => { visto = v[v.length - 1].isIntersecting; }, { threshold: .3 }).observe(obras);
  obras.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') dentro = true; }); obras.addEventListener('pointerleave', () => { dentro = false; });
  obras.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible')) return; dentro = true; obras.scrollLeft = 0; const i = base.findIndex(li => li.contains(e.target)); if (i >= 0) { n = N * 2 + i; poe(); } }); obras.addEventListener('focusout', () => { dentro = false; });
  trilho.addEventListener('pointerdown', e => { if (e.button) return; centra(); mao = { x: e.clientX, id: e.pointerId }; foi = false; });
  addEventListener('pointermove', e => { if (!mao || e.pointerId !== mao.id) return; const d = e.clientX - mao.x; if (Math.abs(d) > 6) foi = true; if (foi) poe(d, false); });
  const larga = e => { if (!mao || e.pointerId !== mao.id) return; const d = e.clientX - mao.x; mao = null; if (foi) { if (Math.abs(d) > 50) n -= Math.sign(d); poe(); } };
  addEventListener('pointerup', larga); addEventListener('pointercancel', larga);
  trilho.addEventListener('dragstart', e => e.preventDefault()); trilho.addEventListener('click', e => { if (foi) { e.preventDefault(); foi = false; } });
  // setas: voltam ou avançam um trabalho
  obras.querySelectorAll('.setas button').forEach((b, i) => b.addEventListener('click', () => { tocou = Date.now(); if (n < N || n >= N * 4) centra(); n += i ? 1 : -1; poe(); }));
  addEventListener('resize', () => poe(0, false)); poe(0, false); obras.classList.add('vivo');

  const abas = [...document.querySelectorAll('[role=tab]')], tela = document.getElementById('tela'), resp = document.getElementById('resp');
  const TEXTOS = [
    resp.innerHTML,
    '<p style="font-size:19px;line-height:1.4">Na <mark>Sua empresa</mark>, a 5 minutos daqui. O conserto fica pronto no mesmo dia.</p><div class="vazio"></div><div class="vazio c"></div><p class="exp"><b>Otimização para mecanismos de resposta.</b> As dúvidas do seu cliente respondidas de forma direta, para virar o destaque do Google e a resposta por voz.</p>',
    '<p>Há algumas opções na região. A <mark>Sua empresa</mark> conserta no mesmo dia e mostra os preços no site. Quer que eu trace a rota?</p><div class="vazio"></div><div class="vazio c"></div><p class="exp"><b>Otimização para IAs generativas.</b> Informação clara e consistente sobre a sua marca, para ChatGPT, Gemini, Perplexity e Claude poderem citar você.</p>',
  ];
  function abrir(n, foco) { abas.forEach((a, i) => { a.setAttribute('aria-selected', i === n); a.tabIndex = i === n ? 0 : -1; }); tela.setAttribute('aria-labelledby', 't' + n); resp.innerHTML = TEXTOS[n]; if (foco) abas[n].focus(); }
  abas.forEach((a, i) => { a.addEventListener('click', () => abrir(i)); a.addEventListener('keydown', e => { const d = { ArrowRight: 1, ArrowLeft: -1 }[e.key]; if (d) abrir((i + d + 3) % 3, true); }); });
}
