// THE LONG NIGHT — pannello nemici: elenco con HP, stati e intenti; la scheda completa è in ui_enemy_sheet.js (BRIEF 7)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var u = UI.util;

  function statuses(e) {
    return UI.status.tokens(e, { cls: 'sz-list' });
  }
  function intent(G, e) {
    var d = G.seq.filter(function (x) { return x.kind === 'ai' && x.enemyType === e.type && x.state !== 'off'; })[0]; // voce 9: il dado è del tipo
    if (!d) return '';
    var a = TLN.data.enemies[e.type].actions[d.actionId];
    return '<span class="int s-' + d.state + '" title="' + a.text + '">' + a.icon + ' <span class="int-n">' + a.name + '</span></span>';
  }

  function render() {
    var G = UI.st.G, box = u.$('enemies'); if (!G || !box) return;
    box.innerHTML = '<div class="ttl">Nemici · ' + TLN.engine.state.aliveEnemies(G).length + '</div>';
    var targets = UI.targeting.targets().map(function (e) { return e.id; });
    G.enemies.forEach(function (e) {
      var def = TLN.data.enemies[e.type];
      var el = u.h('div', 'en' + (e.alive ? '' : ' dead') + (UI.st.selectedEnemy === e.id ? ' sel' : '') + (targets.indexOf(e.id) >= 0 ? ' target' : ''));
      el.innerHTML = '<img src="' + UI.sequence.portrait(e.type) + '"><div class="en-b"><div class="en-n"><span class="en-nm">' + def.name + '</span> <b>' + e.id + '</b>' + (def.armor ? ' <small>Corazza ' + def.armor + '</small>' : '') + '</div>' +
        '<div class="bar hp"><i style="width:' + (e.hp / e.hpMax * 100) + '%"></i></div>' +
        '<div class="en-s">' + e.hp + '/' + e.hpMax + ' ' + statuses(e) + ' ' + (e.alive ? intent(G, e) : '✝') + '</div></div>';
      if (e.alive) el.onclick = function () { if (UI.st.mode) UI.targeting.onUnit(e.id); else UI.enemySheet.toggle(e.id); };
      box.appendChild(el);
    });
  }

  UI.enemyPanel = { render: render };
})(typeof window !== 'undefined' ? window : globalThis);
