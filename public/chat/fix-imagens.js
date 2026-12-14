/*
 * Chat (Typebot) — imagens servidas pelo próprio site.
 * 14/12/2026 (Claude/Digitha, pedido de Adaildo): em algumas conexões o servidor de arquivos
 * do Typebot (s3.typebotstorage.com) não carrega, e o chat aparecia sem a foto do prédio e sem
 * o avatar. Este script troca essas imagens por cópias leves em /chat/ (mesmo domínio do site).
 * Imagem nova adicionada no Typebot: se não estiver no mapa, continua vindo do Typebot.
 */
(function () {
  var MAPA = {
    'hi3k1d0wgqpzyybh4rnem254/hostAvatar': '/chat/avatar.png',
    'hi3k1d0wgqpzyybh4rnem254/blocks/chlzivqu9065sfqx2w5o1v7n': '/chat/predio.jpg'
  };
  function trocar(img) {
    var src = img.getAttribute('src') || '';
    if (src.indexOf('typebotstorage.com') === -1) return;
    for (var k in MAPA) {
      if (src.indexOf(k) !== -1) { img.setAttribute('src', MAPA[k]); return; }
    }
  }
  function varrer(raiz) {
    var imgs = raiz.querySelectorAll ? raiz.querySelectorAll('img') : [];
    for (var i = 0; i < imgs.length; i++) trocar(imgs[i]);
  }
  function vigiar(raiz) {
    varrer(raiz);
    new MutationObserver(function (ms) {
      ms.forEach(function (m) {
        if (m.type === 'attributes' && m.target.tagName === 'IMG') trocar(m.target);
        (m.addedNodes || []).forEach(function (n) {
          if (n.nodeType !== 1) return;
          if (n.tagName === 'IMG') trocar(n); else varrer(n);
        });
      });
    }).observe(raiz, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  }
  var tentativas = 0;
  (function esperar() {
    var el = document.querySelector('typebot-bubble');
    if (el && el.shadowRoot) { vigiar(el.shadowRoot); return; }
    if (++tentativas < 120) setTimeout(esperar, 250);
  })();
})();
