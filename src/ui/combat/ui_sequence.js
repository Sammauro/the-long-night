// THE LONG NIGHT — la Sequenza Vincolata e l'anteprima dei dadi IA (BRIEF 7)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var u = UI.util;

  var portraitCache = {};
  var SPRITE_OF = { zombie: 'zombie', sussurratore: 'sussurratore', falena: 'falena', custode: 'custode' };
  function portrait(type) {
    if (portraitCache[type]) return portraitCache[type];
    var def = TLN.render.sprites[SPRITE_OF[type]];
    var c = TLN.render.spriteFactory.frameCanvas(def, 0, 'full', 1);
    var out = document.createElement('canvas'); out.width = 24; out.height = 24;
    var g = out.getContext('2d'); g.imageSmoothingEnabled = false;
    var s = Math.min(24 / def.w, 24 / (def.h * 0.55)) * 1.0;
    g.drawImage(c, 0, 0, def.w, def.h * 0.55, (24 - def.w * s) / 2, 0, def.w * s, def.h * 0.55 * s);
    portraitCache[type] = out.toDataURL();
    return portraitCache[type];
  }

  function dieEl(G, d, plan) {
    var el = u.h('div', 'die k-' + d.kind + ' s-' + d.state);
    el.dataset.uid = d.uid;
    if (d.kind === 'ai') {
      // REGOLA voce 9: un dado per TIPO — "Zombie ×3" invece di un dado per nemico
      var n = TLN.engine.dice.members(G, d.enemyType).length, def = TLN.data.enemies[d.enemyType], act = def.actions[d.actionId];
      el.innerHTML = '<img class="por" src="' + portrait(d.enemyType) + '"><span class="ai-act">' + act.icon + '</span><span class="val">' + d.value + '</span><span class="own">×' + n + '</span>';
      el.title = def.name + ' ×' + n + ' (agiscono tutti insieme): ' + act.name + ' — ' + act.text;
      if (!n) el.classList.add('dead');
    } else {
      el.innerHTML = '<span class="ic">' + u.ICON[d.kind] + '</span><span class="val">' + (d.value + d.bonus) + '</span>' + (d.infused ? '<span class="inf">+1</span>' : '');
    }
    if (plan && d.kind !== 'ai') {
      var info = plan.dice[d.uid];
      el.classList.add(UI.st.G.sel.keep[d.uid] ? 'kept' : 'dropping');
      // etichette impilate sotto il dado, larghe quanto il dado: non si sovrappongono ai vicini
      var kept = UI.st.G.sel.keep[d.uid], labs = u.h('span', 'labs');
      // REGOLA voce 42: sotto ogni dado, il conto adesso e cosa cambia toccandolo
      var gain = rewardText(TLN.data.dice.types[d.kind].discard);
      var keepTxt = info.label === 'nessuno slot' ? 'nessuno slot' : info.label === 'libero' ? 'gratis' : '−' + info.label;
      if (kept) {
        labs.appendChild(u.h('span', 'lab' + (info.label === 'nessuno slot' ? ' bad' : ''), 'tieni: ' + keepTxt));
        labs.appendChild(u.h('span', 'lab2', 'tocca: scarto ' + gain));
      } else {
        labs.appendChild(u.h('span', 'lab gainl', 'scarto: ' + gain));
        labs.appendChild(u.h('span', 'lab2', 'tocca: tieni ' + keepTxt));
      }
      el.appendChild(labs);
    }
    if (UI.st.preview === d.uid) el.classList.add('peek');
    if (UI.targeting.wantsDie && UI.targeting.wantsDie(d)) el.classList.add('pickable');
    // tutorial: indica quali dadi toccare (prima non c'era modo di sapere quali fossero "i dadi indicati")
    if (UI.coach && UI.coach.wantedDice) {
      if (d.kind === 'ai' && UI.coach.wantsAiInspect()) el.classList.add('tut-want');
      var w = d.kind !== 'ai' && UI.coach.wantedDice(G);
      if (w) {
        var keptNow = !!G.sel.keep[d.uid];
        if (w.exact) {
          if (!w.want[d.uid] && keptNow) el.classList.add('tut-want'); // da scartare
          else if (w.want[d.uid] && !keptNow) el.classList.add('tut-no'); // scartato per errore: da riprendere
        } else if (w.want[d.uid] && !keptNow) el.classList.add('tut-no');
      }
    }
    el.onclick = function () { onDie(d); };
    el.onmouseenter = function () { if (d.kind === 'ai' && !UI.st.pinned) { UI.st.preview = d.uid; UI.refreshPreview(); } };
    el.onmouseleave = function () { if (d.kind === 'ai' && !UI.st.pinned && UI.st.preview === d.uid) { UI.st.preview = null; UI.refreshPreview(); } };
    return el;
  }
  function rewardText(r) { return Object.keys(r).map(function (k) { return '+' + r[k] + ' ' + { pm: 'PM', luce: 'Luce', pt: 'PT' }[k]; }).join(' '); }

  function onDie(d) {
    var G = UI.st.G;
    if (UI.targeting.wantsDie && UI.targeting.wantsDie(d)) { UI.targeting.onDie(d); return; }
    if (d.kind === 'ai') {
      UI.st.pinned = UI.st.preview === d.uid && UI.st.pinned ? false : true;
      UI.st.preview = UI.st.pinned ? d.uid : null;
      UI.send({ type: 'INSPECT_DIE', die: d.uid }, { keepMode: true });
      return;
    }
    if (G.phase === 'SELEZIONE') UI.send({ type: 'SEL_TOGGLE', die: d.uid });
  }

  function render() {
    var G = UI.st.G, box = u.$('seq'); if (!G || !box) return;
    box.innerHTML = '';
    var plan = G.phase === 'SELEZIONE' ? TLN.engine.dice.selectionPlan(G) : null;
    var cur = G.res ? G.res.cursor : -1;
    G.seq.forEach(function (d, i) {
      if (G.phase === 'RISOLUZIONE' && i === cur && !G.res.active) box.appendChild(u.h('div', 'cursor', '▸'));
      var el = dieEl(G, d, plan);
      if (UI.st.justRolled) el.classList.add('rolling');
      box.appendChild(el);
    });
    if (G.phase === 'RISOLUZIONE' && cur >= G.seq.length) box.appendChild(u.h('div', 'cursor', '▸'));
    if (G.seqDropped && G.seqDropped.length && G.phase !== 'SELEZIONE') {
      var dr = u.h('div', 'dropped', '<small>scartati</small>');
      G.seqDropped.forEach(function (d) { dr.appendChild(u.h('span', 'mini k-' + d.kind, u.ICON[d.kind] + d.value)); });
      box.appendChild(dr);
    }
    UI.st.justRolled = false;
  }

  // Cosa farà un nemico con l'azione act in questo turno (anteprima di gruppo), senza il nome del nemico
  function pvParts(act, pv) {
    var parts = [];
    if (pv.stunned) return 'è stordito: salta';
    if (pv.path.length) parts.push(pv.flight ? 'vola di fianco a te' : 'si muove di ' + pv.path.length);
    if (act.dmg != null || act.stealLight) {
      if (!pv.reach) parts.push('non ti raggiunge');
      else {
        if (pv.steal) parts.push('ruba ' + pv.steal + ' Luce');
        if (pv.raw) parts.push(pv.dmg + ' danni' + (pv.absorbed ? ' (' + pv.absorbed + ' assorbiti)' : ''));
        if (pv.push) parts.push('ti spinge');
      }
    }
    if (pv.ptLoss != null) parts.push(pv.reach ? '−' + pv.ptLoss + ' PT' : 'fuori gittata');
    if (pv.seal) parts.push(pv.seal === 'sigillo' ? 'Sigillo sulla Plancia' : '−1 Luce (Plancia piena)');
    if (pv.shield) parts.push('+' + pv.shield + ' Scudi');
    return parts.join(', ') || 'nessun effetto';
  }

  // Anteprima del dado IA: evidenzia il nemico, il percorso previsto e il danno che farebbe adesso
  function previewInfo() {
    var G = UI.st.G, uid = UI.st.preview; if (!G || !uid) return null;
    var d = G.seq.filter(function (x) { return x.uid === uid; })[0];
    if (!d || d.kind !== 'ai') return null;
    var def = TLN.data.enemies[d.enemyType], act = def.actions[d.actionId];
    var group = TLN.engine.ai.previewGroup(G, d.enemyType, d.actionId);
    if (!group.length) return { die: d, dead: true, members: [], text: def.name + ': sono tutti morti, il dado sparisce.' };
    function line(pv) { return '<b>' + pv.enemy + '</b> ' + pvParts(act, pv); }
    var head = '<b>' + def.name + (group.length > 1 ? ' ×' + group.length : '') + '</b> · ' + act.name + (group.length > 1 ? ' (in ordine, uno dopo l\'altro)' : '') + ': ';
    return { die: d, members: group.map(function (pv) { return { enemy: TLN.engine.state.unitById(G, pv.enemy), pv: pv }; }),
      text: head + group.map(line).join(' · ') };
  }
  function S() { return TLN.engine.state; }

  // Evidenzia il dado in anteprima senza ridisegnare la Sequenza (un ridisegno farebbe perdere il clic)
  function markPeek() {
    var els = document.querySelectorAll('#seq .die');
    for (var i = 0; i < els.length; i++) els[i].classList.toggle('peek', els[i].dataset.uid === UI.st.preview);
  }

  UI.sequence = { render: render, previewInfo: previewInfo, portrait: portrait, markPeek: markPeek, pvParts: pvParts };
})(typeof window !== 'undefined' ? window : globalThis);
