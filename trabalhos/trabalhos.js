// Prévia das páginas: toca quando aparece na tela, e o botão pausa.
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.querySelectorAll('.obra').forEach(o => {
  const v = o.querySelector('video'), b = o.querySelector('.para'); let quer = !calmo, vendo = false;
  const vai = () => { b.textContent = quer ? 'Pausar prévia' : 'Tocar prévia'; quer && vendo ? v.play().catch(() => {}) : v.pause(); };
  b.addEventListener('click', () => { quer = !quer; vai(); });
  new IntersectionObserver(l => { vendo = l[0].isIntersecting; vai(); }, { threshold: .3 }).observe(v); vai();
});
