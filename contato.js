// WhatsApp, Google Tag Manager, aviso de cookies e medição dos botões.
const AJUSTES = {
  whatsapp: '5548991238070',  // só números, com 55 e DDD
  mensagem: 'Oi, Alex! Vim pelo site da think bigger e quero saber como a minha empresa aparece no Google.',
  gtm: 'GTM-NBT8D8XR',        // Google Tag Manager
  conversoes: {               // conversões do Google Ads disparadas direto daqui
    whatsapp: { send_to: 'AW-18660363166/no4tCNyHlNYdEJ6X-sFF', value: 1.0, currency: 'BRL' },
  },
};

{
  const A = window.AJUSTES_TESTE || AJUSTES, raiz = document.documentElement;
  const BASE = new URL('.', document.currentScript.src).href;  // o blog fica em subpastas

  // ---------- Consentimento e Google Tag Manager ----------
  // Tudo começa negado. As tags do Google só usam cookies depois do "Aceitar".
  const ESCOLHA = 'cookies-escolha', TIPOS = ['ad_storage', 'ad_user_data', 'ad_personalization', 'analytics_storage'];
  let escolha = null; try { escolha = localStorage.getItem(ESCOLHA); } catch {}
  const valores = v => Object.fromEntries(TIPOS.map(t => [t, v]));
  window.dataLayer = window.dataLayer || [];
  window.gtag = window.gtag || function () { dataLayer.push(arguments); };
  gtag('consent', 'default', valores(escolha === 'sim' ? 'granted' : 'denied'));
  gtag('set', 'ads_data_redaction', true); gtag('set', 'url_passthrough', true);
  if (A.gtm) {
    dataLayer.push({ 'gtm.start': Date.now(), event: 'gtm.js' });
    const s = document.createElement('script'); s.async = true; s.src = 'https://www.googletagmanager.com/gtm.js?id=' + A.gtm; document.head.append(s);
    if (!escolha) {
      document.body.insertAdjacentHTML('beforeend', `<section class="aviso" aria-label="Aviso de cookies"><p>Posso usar cookies para medir quais anúncios trazem contatos? <a href="${BASE}privacidade.html">Privacidade</a></p><div><button type="button" value="nao">Recusar</button><button type="button" value="sim">Aceitar</button></div></section>`);
      const aviso = document.querySelector('.aviso'), mede = new ResizeObserver(() => raiz.style.setProperty('--aviso', aviso.offsetHeight + 'px'));
      raiz.classList.add('com-aviso'); mede.observe(aviso);
      aviso.addEventListener('click', e => {
        const b = e.target.closest('button'); if (!b) return;
        escolha = b.value; try { localStorage.setItem(ESCOLHA, escolha); } catch {}
        if (escolha === 'sim') gtag('consent', 'update', valores('granted'));
        dataLayer.push({ event: 'cookies_' + (escolha === 'sim' ? 'aceitos' : 'recusados') });
        mede.disconnect(); aviso.remove(); raiz.classList.remove('com-aviso'); raiz.style.removeProperty('--aviso'); dispatchEvent(new Event('aviso-respondido'));
      });
    }
  }

  { const t = document.createElement('script'); t.src = BASE + 'ads-temporario.js'; document.head.append(t); }  // TEMPORÁRIO: conta antiga do Google Ads

  // ---------- Cliques: um só ponto mede todos os botões ----------
  const canal = u => /wa\.me/.test(u) ? 'whatsapp' : /^mailto:/.test(u) ? 'email' : /instagram\.com/.test(u) ? 'instagram' : /linkedin\.com/.test(u) ? 'linkedin' : /github\.com/.test(u) ? 'github' : '';
  const lugar = a => a.dataset.lugar || (a.closest('.palco') ? 'abertura' : a.closest('.fim') ? 'contato' : 'pagina');
  function medir(e) {
    if (e.type === 'auxclick' && e.button !== 1) return;
    const a = e.target.closest('a[href]'), c = a && canal(a.href);
    if (!c || a.closest('footer')) return;
    dataLayer.push({ event: 'clique_' + c, canal: c, lugar: lugar(a) });
    if (A.conversoes?.[c]) gtag('event', 'conversion', { ...A.conversoes[c] });
  }
  addEventListener('click', medir); addEventListener('auxclick', medir);

  // ---------- WhatsApp ----------
  if (/^\d{12,13}$/.test(A.whatsapp)) {
    const link = `https://wa.me/${A.whatsapp}?text=${encodeURIComponent(document.body.dataset.mensagem || A.mensagem)}`;
    const n = A.whatsapp.replace(/^55(\d\d)(\d{4,5})(\d{4})$/, '($1) $2-$3');
    const icone = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/></svg>';
    const abre = `href="${link}" target="_blank" rel="noopener"`;
    raiz.classList.add('tem-zap');

    const cta = document.querySelector('.pe .botao');
    if (cta) { cta.href = link; cta.target = '_blank'; cta.rel = 'noopener'; }
    document.querySelector('.canais')?.insertAdjacentHTML('afterbegin', `<a class="principal" ${abre}>${icone}<span><b>WhatsApp</b>${n}</span></a>`);

    document.body.insertAdjacentHTML('beforeend', `<aside class="zap" aria-label="Contato pelo WhatsApp">
      <div class="balao" hidden><button type="button" aria-label="Fechar aviso"><svg viewBox="0 0 14 14" aria-hidden="true"><path d="M2 2l10 10M12 2L2 12"/></svg></button>
        <i></i><p><b>Oi! Eu sou o Alex.</b> Quer saber como a sua empresa aparece no Google?</p><a ${abre} data-lugar="balao">Chamar no WhatsApp</a></div>
      <a class="bola" ${abre} data-lugar="botao_flutuante" aria-label="Chamar no WhatsApp">${icone}</a></aside>`);

    // o balão aparece uma vez por visita: no computador depois de 6 segundos, no celular depois da abertura
    const balao = document.querySelector('.balao'), chave = 'zap-visto';
    let visto = false; try { visto = !!sessionStorage.getItem(chave); } catch {}
    const guardar = () => { visto = true; try { sessionStorage.setItem(chave, '1'); } catch {} };
    const mostrar = () => { if (!visto) { balao.hidden = false; guardar(); } };
    // no blog o balão não aparece sozinho, para não atrapalhar a leitura
    const palco = document.querySelector('.palco');
    if (palco && matchMedia('(min-aspect-ratio:5/4) and (min-width:861px)').matches) setTimeout(mostrar, 6000);
    else if (palco) new IntersectionObserver((v, o) => { if (!v[0].isIntersecting) { o.disconnect(); raiz.classList.contains('com-aviso') ? addEventListener('aviso-respondido', () => setTimeout(mostrar, 1500), { once: true }) : mostrar(); } }, { rootMargin: '-90px 0px' }).observe(palco);
    // perto dos contatos e do rodapé o botão sai da frente: o WhatsApp já está grande na tela
    const zap = document.querySelector('.zap'), perto = new Set();
    const vigia = new IntersectionObserver(v => { v.forEach(x => x.isIntersecting ? perto.add(x.target) : perto.delete(x.target)); zap.classList.toggle('fora', perto.size > 0); });
    document.querySelectorAll('.canais .principal, .fim .botao, footer').forEach(x => vigia.observe(x));
    balao.querySelector('button').addEventListener('click', () => { balao.hidden = true; document.querySelector('.bola').focus({ preventScroll: true }); });
    document.querySelectorAll('.zap a').forEach(a => a.addEventListener('click', () => { balao.hidden = true; guardar(); }));
  }
}
