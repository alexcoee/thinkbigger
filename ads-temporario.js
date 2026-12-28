// TEMPORÁRIO: conta antiga do Google Ads, usada só até acabar o saldo.
// Para remover: apague este arquivo e a linha marcada com TEMPORÁRIO no contato.js.
// A conta principal (AW-18660363166) fica no contato.js e não depende de nada daqui.
{
  const CONTA = 'AW-16705526296';
  const ROTULO = '';  // rótulo da conversão de clique no WhatsApp desta conta (o que vem depois da barra no send_to)

  // o consentimento de cookies já foi definido pelo contato.js, que carrega este arquivo
  const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtag/js?id=' + CONTA; document.head.append(s);
  gtag('js', new Date());
  gtag('config', CONTA);

  const medir = e => {
    if (!ROTULO || (e.type === 'auxclick' && e.button !== 1)) return;
    const a = e.target.closest('a[href*="wa.me"]');
    if (a && !a.closest('footer')) gtag('event', 'conversion', { send_to: CONTA + '/' + ROTULO, value: 1.0, currency: 'BRL' });
  };
  addEventListener('click', medir); addEventListener('auxclick', medir);
}
