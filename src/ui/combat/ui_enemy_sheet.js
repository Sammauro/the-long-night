// THE LONG NIGHT — scheda del nemico ancorata al nemico in mappa (punto 9): ritratto, HP, caratteristiche, stati, azione di questo turno, tabella d4
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var u = UI.util, S = function () { return TLN.engine.state; };

  function sel() { var G = UI.st.G, id = UI.st.selectedEnemy; var e = G && id && S().unitById(G, id); return e && e.alive ? e : null; }
  function kw(id, label) { return '<span class="kw" data-kw="' + id + '">' + label + '</span>'; }

  // Cosa fa QUESTO nemico in questo turno: il dado del suo tipo (voce 9) e l'anteprima di gruppo
  function nowHtml(G, e, def) {
    if (S().statusCount(e, 'stun') > 0) return '<div class="sh-now">Stordito: salta la sua attivazione.</div>';
    var d = G.seq.filter(function (x) { return x.kind === 'ai' && x.enemyType === e.type && x.state !== 'off'; })[0];
    if (!d) return '';
    var a = def.actions[d.actionId], extra = '';
    if (d.state !== 'resolved') {
      var pv = TLN.engine.ai.previewGroup(G, e.type, d.actionId).filter(function (x) { return x.enemy === e.id; })[0];
      if (pv && !pv.stunned) extra = '<span class="sh-pv">Adesso: ' + UI.sequence.pvParts(a, pv) + '.</span>';
    } else extra = '<span class="sh-pv">Ha già agito.</span>';
    return '<div class="sh-now"><b>Questo turno:</b> ⚄ ' + d.value + ' · ' + a.icon + ' ' + a.name + ': ' + a.text + extra + '</div>';
  }

  function render() {
    var G = UI.st.G, box = u.$('enemy-sheet'); if (!box) return;
    var e = sel();
    if (!e) { if (UI.st.selectedEnemy) UI.st.selectedEnemy = null; box.classList.remove('on'); return; }
    var def = TLN.data.enemies[e.type], d = G.seq.filter(function (x) { return x.kind === 'ai' && x.enemyType === e.type && x.state !== 'off'; })[0];
    var face = d ? d.value : 0;
    var rows = [1, 2, 3, 4].map(function (v) { var a = def.actions[def.d4[v]]; return '<tr' + (v === face ? ' class="hit"' : '') + '><td>' + v + '</td><td>' + a.icon + ' <b>' + a.name + '</b><br><small>' + a.text + '</small></td></tr>'; }).join('');
    var sts = S().STATUS_KINDS.filter(function (k) { return S().statusCount(e, k); }).map(function (k) {
      return '<div class="sh-sr">' + UI.status.token(k, e, { cls: 'sz-list' }) + '<div>' + UI.status.tipHtml(k, e) + '</div></div>';
    }).join('');
    box.innerHTML = '<div class="sh-in"><div class="sh-t"><img src="' + UI.sequence.portrait(e.type) + '"><span>' + def.name + ' ' + e.id + '</span><button class="x" aria-label="Chiudi">✕</button></div>' +
      '<div class="sh-hp"><span class="bar hp"><i style="width:' + Math.max(0, e.hp / e.hpMax * 100) + '%"></i></span><b>' + e.hp + '/' + e.hpMax + '</b></div>' +
      '<div class="sh-s">Mov ' + def.mov + (def.range > 1 ? ' · Gittata ' + def.range : '') + (def.fly ? ' · ' + kw('volo', 'Volo') : '') + (def.armor ? ' · ' + kw('corazza', 'Corazza ' + def.armor) : '') + '</div>' +
      (sts ? '<div class="sh-sts">' + sts + '</div>' : '') + nowHtml(G, e, def) +
      '<table>' + rows + '</table>' +
      (e.type !== 'custode' ? '<div class="sh-sh">' + UI.glossary.get('dadoTipo').text + '</div>' : '') + '</div>';
    box.querySelector('.x').onclick = function (ev) { ev.stopPropagation(); close(); };
    box.classList.add('on');
    box._h = 0; place();
  }
  function close() { UI.st.selectedEnemy = null; UI.refresh(); }
  function toggle(id) { UI.st.selectedEnemy = UI.st.selectedEnemy === id ? null : id; UI.refresh(); }

  // Ogni fotogramma: accanto al nemico (a destra se sta nella metà sinistra), centrata in verticale, mai sopra la Sequenza
  function place() {
    var box = u.$('enemy-sheet'), e = sel(), R = TLN.render;
    if (!box || !e || !box.classList.contains('on')) return;
    var wp = R.units.worldPos(e.id); if (!wp) return;
    var W = window.innerWidth, H = window.innerHeight, phone = H <= 520;
    var s = R.scene.toScreen(wp.x, wp.y + 1.4, wp.z), w = phone ? 240 : 260;
    var sr = u.$('seq-row'), srr = sr && sr.getBoundingClientRect(), lim = srr && srr.height ? srr.top - 8 : H - 8;
    var inner = box.firstChild; inner.style.maxHeight = Math.max(80, Math.min(phone ? H - 120 : H * 0.6, lim - 8)) + 'px';
    var h = box.offsetHeight, right = s.x < W / 2;
    var x = right ? s.x + 44 : s.x - 44 - w, y = Math.max(8, Math.min(s.y - h / 2, lim - h));
    x = Math.max(4, Math.min(W - w - 4, x));
    box.style.width = w + 'px';
    box.style.transform = 'translate(' + Math.round(x) + 'px,' + Math.round(y) + 'px)';
    box.className = 'panel on ' + (right ? 'r' : 'l');
    box.style.setProperty('--ay', Math.max(12, Math.min(h - 12, s.y - y)) + 'px');
  }

  function init() {
    TLN.render.scene.onUpdate(place);
    var box = u.$('enemy-sheet'), phone = function () { return UI.st.touch || window.innerHeight <= 520; };
    box.addEventListener('pointerover', function (e) {
      if (e.pointerType === 'touch') return;
      var k = e.target.closest && e.target.closest('.kw'); if (k) UI.tip.show(UI.glossary.html(k.dataset.kw), k);
    });
    box.addEventListener('pointerout', function (e) { if (e.target.closest && e.target.closest('.kw')) UI.tip.hide(); });
    box.addEventListener('click', function (e) {
      var k = e.target.closest && e.target.closest('.kw');
      if (k && phone()) UI.tip.show(UI.glossary.html(k.dataset.kw), k, { sticky: true });
    });
  }

  UI.enemySheet = { render: render, place: place, close: close, toggle: toggle, init: init };
})(typeof window !== 'undefined' ? window : globalThis);
