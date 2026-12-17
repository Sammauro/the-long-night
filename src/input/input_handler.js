// THE LONG NIGHT — click, tocco e tastiera sulla griglia, trattati insieme (BRIEF 2, 7)
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  TLN.input = TLN.input || {};

  // Punto 3: terreno della casella (colonna, Braciere, trappola), solo se non c'è un'unità
  function terrainTip(c) {
    var UI = TLN.ui, G = UI.st.G; if (!G || !c) return null;
    var t = G.terrain[c[0] + ',' + c[1]];
    if (!t || TLN.engine.state.unitAt(G, c)) return null;
    var g = UI.glossary.terrain(t.type);
    return g ? '<b class="tp-t">' + g.title + '</b><span class="tp-x">' + g.text + '</span>' : null;
  }

  function init(canvas) {
    var UI = TLN.ui, down = null, longT = null, tipT = null, tipCell = null, lastX = 0, lastY = 0;
    canvas.addEventListener('pointerdown', function (e) {
      UI.st.touch = e.pointerType === 'touch';
      down = { x: e.clientX, y: e.clientY, t: Date.now(), long: false, drag: false, lx: e.clientX, ly: e.clientY, pan: e.button === 0 };
      try { canvas.setPointerCapture(e.pointerId); } catch (err) { /* il trascinamento resta valido dentro il canvas */ }
      clearTimeout(longT);
      // tocco prolungato = dettaglio (scheda del nemico)
      longT = setTimeout(function () {
        if (!down) return;
        down.long = true;
        var c = TLN.render.scene.pick(down.x, down.y);
        var unit = c && TLN.engine.state.unitAt(UI.st.G, c);
        if (unit && unit.kind === 'enemy') { if (UI.st.selectedEnemy !== unit.id) { UI.st.selectedEnemy = unit.id; UI.refresh(); } return; }
        var html = c && terrainTip(c);   // tocco prolungato su un elemento della mappa: riquadro sopra la casella, 4 s
        if (html) UI.tip.show(html, TLN.render.scene.cellToScreen(c, 1.2), { above: true, ttl: 4000, sticky: true });
      }, 500);
    });
    canvas.addEventListener('pointercancel', function () { clearTimeout(longT); down = null; });
    canvas.addEventListener('pointerup', function (e) {
      clearTimeout(longT);
      if (!down || down.long || down.drag) { down = null; return; }
      UI.tip.hide();
      var moved = Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12;
      down = null;
      if (moved) return;
      if (UI.st.busy) { UI.st.fast = true; return; } // un tocco durante le animazioni le accelera
      var c = TLN.render.scene.pick(e.clientX, e.clientY);
      if (c) UI.targeting.onCell(c);
    });
    canvas.addEventListener('pointermove', function (e) {
      // il tocco prolungato si annulla se il dito si sposta di più di 12 px
      if (down && !down.long && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 12) {
        clearTimeout(longT);
        if (down.pan && !down.drag) { down.drag = true; down.lx = down.x; down.ly = down.y; UI.tip.hide(); }   // da qui è un trascinamento: sposta la mappa
      }
      if (down && down.drag) {
        TLN.render.camera.panBy(e.clientX - down.lx, e.clientY - down.ly);
        down.lx = e.clientX; down.ly = e.clientY;
        return;
      }
      if (e.pointerType === 'touch') return;
      var c = TLN.render.scene.pick(e.clientX, e.clientY);
      // puntatore fermo 250 ms su un elemento della mappa: cos'è e cosa fa
      var tk = c ? c[0] + ',' + c[1] : null;
      if (tk !== tipCell) {
        tipCell = tk; clearTimeout(tipT); UI.tip.hide();
        if (c && terrainTip(c)) tipT = setTimeout(function () { var h = terrainTip(c); if (h && tipCell === tk) UI.tip.show(h, lastX, lastY); }, 250);
      }
      lastX = e.clientX; lastY = e.clientY;
      if (TLN.render.hexes.setHover) TLN.render.hexes.setHover(c);
      UI.targeting.onHover(c);
    });
    canvas.addEventListener('pointerleave', function (e) { if (e.pointerType === 'touch') return; tipCell = null; clearTimeout(tipT); UI.tip.hide(); if (TLN.render.hexes.setHover) TLN.render.hexes.setHover(null); });
    canvas.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('keydown', function (e) {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
      // frecce: spostano la mappa di 40 px; C la ricentra
      var arrows = { ArrowLeft: [40, 0], ArrowRight: [-40, 0], ArrowUp: [0, 40], ArrowDown: [0, -40] };
      if (arrows[e.code] && !e.ctrlKey && !e.altKey && !e.metaKey) { e.preventDefault(); TLN.render.camera.panBy(arrows[e.code][0], arrows[e.code][1]); return; }
      if (e.code === 'KeyC' && !e.ctrlKey && !e.altKey && !e.metaKey) { UI.mapnav.recenter(); return; }
      if (e.code === 'Space') {
        e.preventDefault();
        if (UI.st.busy) { UI.st.fast = true; return; }
        var m = document.getElementById('modal');
        if (m && m.classList.contains('on')) return;
        UI.keySpace && UI.keySpace();
      }
      if (e.code === 'Escape') {
        var md = document.getElementById('modal');
        if (md && md.classList.contains('on')) { md.classList.remove('on'); return; }
        if (UI.st.mode) UI.targeting.cancel();
        else if (UI.st.pinned) { UI.st.pinned = false; UI.st.preview = null; UI.refresh(); }
        else if (UI.st.selectedEnemy) UI.enemySheet.close();
      }
    });
  }

  TLN.input.handler = { init: init };
})(typeof window !== 'undefined' ? window : globalThis);
