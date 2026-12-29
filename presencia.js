(function () {
  var id = new URLSearchParams(location.search).get('id');
  if (!id || typeof firebase === 'undefined') return;

  var ref = firebase.database().ref('logins/' + id);
  var arrancado = false;

  function pagina() { return location.pathname.split('/').pop(); }

  function arrancar() {
    if (arrancado) return;
    arrancado = true;

    firebase.database().ref('.info/connected').on('value', function (s) {
      if (s.val() !== true) return;
      ref.onDisconnect().update({
        online: false,
        salida: Date.now(),
        ultimaSenal: Date.now()
      }).then(function () {
        ref.update({
          online: true,
          entrada: Date.now(),
          ultimaSenal: Date.now(),
          pagina: pagina()
        });
      });
    });

    setInterval(function () {
      ref.update({ online: true, ultimaSenal: Date.now() });
    }, 5000);

    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') {
        ref.update({ online: false, salida: Date.now(), ultimaSenal: Date.now() });
      } else {
        ref.update({ online: true, ultimaSenal: Date.now(), pagina: pagina() });
      }
    });

    window.addEventListener('pagehide', function () {
      ref.update({ online: false, salida: Date.now() });
    });
  }

  ref.once('value').then(function (s) {
    if (s.exists()) { arrancar(); return; }
    var vigilante = ref.on('value', function (s2) {
      if (s2.exists()) { ref.off('value', vigilante); arrancar(); }
    });
  });
})();