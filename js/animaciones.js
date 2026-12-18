(function () {
  const HOJAS_MAPA = {
    "erhnam-djinn": "img/sprite-sheets/erhnam-djinn-mapa.png?v=20261211-1",
    "balance": "img/sprite-sheets/balance-mapa.png?v=20261211-1",
    "ancestral-recall": "img/sprite-sheets/ancestral-recall-mapa.png?v=20261211-1",
    "demonic-tutor": "img/sprite-sheets/demonic-tutor-mapa.png?v=20261211-1",
    "llanowar-elves": "img/sprite-sheets/llanowar-elves-mapa.png?v=20261211-2",
    "dark-ritual": "img/sprite-sheets/dark-ritual-mapa.png?v=20261211-1",
    "kird-ape": "img/sprite-sheets/kird-ape-mapa.png?v=20261211-2",
    "giant-growth": "img/sprite-sheets/giant-growth-mapa.png?v=20261211-1",
    "earth-elemental": "img/sprite-sheets/earth-elemental-mapa.png?v=20261211-1",
    "drugge-skeleton": "img/sprite-sheets/drugge-skeleton-mapa.png?v=20261211-1",
    "amnesia": "img/sprite-sheets/amnesia-mapa.png?v=20261211-1",
    "black-knight": "img/sprite-sheets/black-knight-mapa.png?v=20261211-1",
    "craw-wurn": "img/sprite-sheets/craw-wurn-mapa.png?v=20261211-1",
    "counterspell": "img/sprite-sheets/counterspell-mapa.png?v=20261211-1",
    "hypnotic-specter": "img/sprite-sheets/hypnotic-specter-mapa.png?v=20261211-1",
    "juggernaut": "img/sprite-sheets/juggernaut-mapa.png?v=20261211-1",
    "serra-angel": "img/sprite-sheets/serra-angel-mapa.png?v=20261211-1",
    "sengir-vampire": "img/sprite-sheets/sengir-vampire-mapa.png?v=20261211-1",
    "illusionary-mask": "img/sprite-sheets/illusionary-mask-mapa.png?v=20261211-1",
    "chaos-orb": "img/sprite-sheets/chaos-orb-mapa.png?v=20261211-1",
    "fastbond": "img/sprite-sheets/fastbond-mapa.png?v=20261211-1",
    "mahamoti-djinn": "img/sprite-sheets/mahamoti-djinn-mapa.png?v=20261211-1",
    "lord-of-the-pit": "img/sprite-sheets/lord-of-the-pit-mapa.png?v=20261211-1",
    "sedge-troll": "img/sprite-sheets/sedge-troll-mapa.png?v=20261211-1",
  };

  const COLUMNAS_MAPA = {
    "hypnotic-specter": 5,
    "fastbond": 5,
  };

  function hojaMapa(id) {
    return HOJAS_MAPA[id] || null;
  }

  function columnasMapa(id) {
    return COLUMNAS_MAPA[id] || 6;
  }

  function aplicarHoja(raiz, id, opciones) {
    if (!raiz) {
      return;
    }
    const opcionesHoja = opciones || {};
    const claseHoja = opcionesHoja.clase || "map-sheet";
    const selectorContenedor = opcionesHoja.contenedor || ".map-avatar";
    const src = hojaMapa(id);
    const columnas = columnasMapa(id);
    const hoja = raiz.querySelector("." + claseHoja);
    if (!src) {
      raiz.classList.remove("has-sprite-sheet");
      raiz.style.removeProperty("--map-sheet-url");
      raiz.style.removeProperty("--map-sheet-size");
      raiz.style.removeProperty("--map-sheet-cols");
      if (hoja) {
        hoja.remove();
      }
      return;
    }
    raiz.classList.add("has-sprite-sheet");
    raiz.style.setProperty("--map-sheet-url", 'url("' + new URL(src, document.baseURI).href + '")');
    raiz.style.setProperty("--map-sheet-size", columnas * 100 + "% 400%");
    raiz.style.setProperty("--map-sheet-cols", String(columnas));
    if (!hoja) {
      const contenedor = raiz.querySelector(selectorContenedor) || raiz;
      const sprite = document.createElement("span");
      sprite.className = claseHoja;
      sprite.setAttribute("aria-hidden", "true");
      contenedor.appendChild(sprite);
    }
  }

  function aplicarMapa(player, id) {
    aplicarHoja(player, id);
  }

  function aplicarMapaFollower(follower, id) {
    aplicarHoja(follower, id);
  }

  function aplicarMapaEnemigo(marcador, id) {
    aplicarHoja(marcador, id, {
      clase: "map-enemy-sheet",
      contenedor: ".map-marker-sprite",
    });
  }

  window.Juego = window.Juego || {};
  Juego.Animaciones = {
    hojaMapa: hojaMapa,
    columnasMapa: columnasMapa,
    aplicarMapa: aplicarMapa,
    aplicarMapaFollower: aplicarMapaFollower,
    aplicarMapaEnemigo: aplicarMapaEnemigo,
  };
})();

