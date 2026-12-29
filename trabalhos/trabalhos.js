// Prévias das páginas: tocam quando aparecem na tela, e o botão pausa.
const calmo = matchMedia('(prefers-reduced-motion:reduce)').matches;
document.querySelectorAll('.previa').forEach(v => {
  const b = v.closest('.card').querySelector('.para'); let quer = !calmo, vendo = false;
  const vai = () => { b.setAttribute('aria-label', quer ? 'Pausar prévia' : 'Tocar prévia'); b.querySelector('path').setAttribute('d', quer ? 'M4 2h4v14H4zM10 2h4v14h-4z' : 'M4 2l12 7-12 7z'); quer && vendo ? v.play().catch(() => {}) : v.pause(); };
  b.addEventListener('click', () => { quer = !quer; vai(); });
  new IntersectionObserver(l => { vendo = l[l.length - 1].isIntersecting; vai(); }, { threshold: .3 }).observe(v); vai();
});
// Vídeos: abrem em uma janela por cima da página.
const sala = document.getElementById('sala'), filme = sala.querySelector('video');
document.querySelectorAll('[data-video]').forEach(b => b.addEventListener('click', () => { filme.src = b.dataset.video; sala.showModal(); filme.play().catch(() => {}); }));
sala.querySelector('.fecha').addEventListener('click', () => sala.close());
sala.addEventListener('click', e => { if (e.target === sala) sala.close(); });
sala.addEventListener('close', () => { filme.pause(); filme.removeAttribute('src'); filme.load(); });
