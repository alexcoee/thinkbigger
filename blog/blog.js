// Cenário do blog: os desenhos seguem de leve o mouse, e o botão pausa os movimentos.
document.querySelectorAll('.topo-cena').forEach(cena => {
  const ceu = cena.querySelector('.ceu'), pausa = cena.querySelector('.pausa'), raiz = document.documentElement;
  if (matchMedia('(hover:hover) and (prefers-reduced-motion:no-preference)').matches) cena.addEventListener('pointermove', e => {
    if (raiz.classList.contains('parado')) return;
    ceu.style.setProperty('--mx', (e.clientX / innerWidth - .5).toFixed(3)); ceu.style.setProperty('--my', (e.clientY / innerHeight - .5).toFixed(3));
  });
  pausa.addEventListener('click', () => {
    const parado = raiz.classList.toggle('parado');
    document.querySelectorAll('.pausa').forEach(b => { b.setAttribute('aria-label', parado ? 'Continuar os movimentos' : 'Pausar os movimentos'); b.querySelector('path').setAttribute('d', parado ? 'M4 2l12 7-12 7z' : 'M4 2h4v14H4zM10 2h4v14h-4z'); });
  });
});
