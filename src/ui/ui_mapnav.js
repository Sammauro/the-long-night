// THE LONG NIGHT — spostare e ricentrare la mappa (punto 6): pulsante "Centra" e ridisegno di ciò che è ancorato alle caselle
(function (root) {
  var TLN = root.TLN = root.TLN || {};
  var UI = TLN.ui = TLN.ui || {};
  var raf = 0;

  function sync() {
    var b = document.getElementById('recenter'); if (!b) return;
    b.classList.toggle('on', TLN.render.camera.isPanned());
  }
  // I numeri di costo e le evidenziazioni seguono la camera: al massimo un ridisegno per fotogramma
  function follow() {
    sync();
    if (raf) return;
    raf = requestAnimationFrame(function () { raf = 0; if (UI.st.G && UI.refreshGrid) UI.refreshGrid(); });
  }
  function recenter() { TLN.render.camera.recenter(true); UI.tip && UI.tip.hide(); }
  function init() {
    var b = document.getElementById('recenter');
    if (b) b.addEventListener('click', function (e) { e.stopPropagation(); recenter(); });
    TLN.render.camera.onChange(follow);
  }
  UI.mapnav = { init: init, sync: sync, follow: follow, recenter: recenter };
})(typeof window !== 'undefined' ? window : globalThis);
