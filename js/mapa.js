/* ==========================================================================
   MAZMORRA EXPLORABLE · LOS CINCO MOXES
   Una única mazmorra gigante dividida en cinco regiones, una por color de
   Magic. El equipo recorre salas, pasillos y cámaras selladas hasta
   recuperar los cinco Moxes.
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  let CELDA = 48;
  const VELOCIDAD = 215;
  const RADIO_JUGADOR = 15;
  const RADIO_AVISO = 108;
  const RADIO_INTERACCION = 74;
  const RADIO_PUERTA = 92;
  const RADIO_LUZ_JUGADOR = 305;
  const RADIO_EXPLORADO = 7;
  const RADIO_DETECCION = 300;
  const RADIO_CONTACTO = 46;
  const RADIO_PERDIDA = 560;
  const RADIO_RETORNO = 700;
  const VELOCIDAD_CAZA = 96;
  const DOS_PI = Math.PI * 2;

  // Arte generado de la mazmorra (img/mazmorra). El PNG ya está recortado a su
  // contenido visible; maxW/maxH limitan el tamaño en el mundo sin deformar.
  const ARTE_PROPS = {
    columna: [
      { src: "img/mazmorra/objetos/columna_1.png", maxW: 46, maxH: 96, base: 6 },
      { src: "img/mazmorra/objetos/columna_2.png", maxW: 46, maxH: 96, base: 6 },
      { src: "img/mazmorra/objetos/columna_3.png", maxW: 46, maxH: 96, base: 6 },
    ],
    arbol_1: [
      { src: "img/mazmorra/objetos/arbol_1.png", bbox: [21, 1, 812, 977], maxW: 82, maxH: 110, base: 6, sinSombra: true },
    ],
    arbol_2: [
      { src: "img/mazmorra/objetos/arbol_2.png", bbox: [26, 103, 812, 952], maxW: 82, maxH: 110, base: 6, sinSombra: true },
    ],
    arbol_3: [
      { src: "img/mazmorra/objetos/arbol_3.png", bbox: [24, 47, 816, 1060], maxW: 82, maxH: 110, base: 6, sinSombra: true },
    ],
    estatua: [
      { src: "img/mazmorra/objetos/estatua_1.png", maxW: 48, maxH: 88, base: 6 },
      { src: "img/mazmorra/objetos/estatua_2.png", maxW: 50, maxH: 90, base: 6 },
      { src: "img/mazmorra/objetos/estatua_3.png", maxW: 48, maxH: 90, base: 6 },
    ],
    gargola: [
      { src: "img/mazmorra/objetos/gargola.png", maxW: 46, maxH: 80, base: 5 },
    ],
    brasero: [
      { src: "img/mazmorra/objetos/brasero.png", maxW: 40, maxH: 48, base: 5, fuego: true },
    ],
    candelabro: [
      { src: "img/mazmorra/objetos/candelabro.png", maxW: 34, maxH: 78, base: 5, fuego: true, fuegos: 3 },
    ],
    antorcha: [
      { src: "img/mazmorra/objetos/antorcha.png", maxW: 20, maxH: 76, base: 4, fuego: true },
    ],
    vela: [
      { src: "img/mazmorra/objetos/vela.png", maxW: 18, maxH: 36, base: 3, fuego: true },
    ],
    fuente_agua: [
      { src: "img/mazmorra/objetos/fuente_agua.png", maxW: 100, maxH: 76, base: 7, agua: true },
    ],
    fuente_fuego: [
      { src: "img/mazmorra/objetos/fuente_fuego.png", maxW: 100, maxH: 76, base: 7, fuego: true },
    ],
    estanteria: [
      { src: "img/mazmorra/objetos/estanteria.png", maxW: 92, maxH: 98, base: 6 },
      { src: "img/mazmorra/objetos/estanteria2.png", maxW: 92, maxH: 98, base: 6 },
    ],
    armario: [
      { src: "img/mazmorra/objetos/armario.png", maxW: 78, maxH: 102, base: 6 },
    ],
    mesa_larga: [
      { src: "img/mazmorra/objetos/mesa_larga.png", maxW: 108, maxH: 66, base: 7 },
    ],
    mesa_redonda: [
      { src: "img/mazmorra/objetos/mesa_redonda.png", maxW: 86, maxH: 56, base: 7 },
    ],
    mesa_rota: [
      { src: "img/mazmorra/objetos/mesa_rota.png", maxW: 86, maxH: 62, base: 7 },
    ],
    silla: [
      { src: "img/mazmorra/objetos/silla.png", maxW: 24, maxH: 40, base: 4 },
    ],
    banco: [
      { src: "img/mazmorra/objetos/banco.png", maxW: 62, maxH: 26, base: 4 },
    ],
    barril: [
      { src: "img/mazmorra/objetos/barril.png", maxW: 30, maxH: 40, base: 5 },
    ],
    cajas: [
      { src: "img/mazmorra/objetos/cajas.png", maxW: 38, maxH: 34, base: 4 },
    ],
    caldero: [
      { src: "img/mazmorra/objetos/caldero.png", maxW: 36, maxH: 32, base: 4, fuego: true },
    ],
    yunque: [
      { src: "img/mazmorra/objetos/yunque.png", maxW: 42, maxH: 30, base: 4 },
    ],
    horno: [
      { src: "img/mazmorra/objetos/horno.png", maxW: 64, maxH: 58, base: 5, fuego: true },
    ],
    arcon: [
      { src: "img/mazmorra/objetos/arcon.png", maxW: 62, maxH: 46, base: 5 },
    ],
    cama: [
      { src: "img/mazmorra/objetos/cama.png", maxW: 80, maxH: 46, base: 5 },
    ],
    sarcofago: [
      { src: "img/mazmorra/objetos/sarcofago.png", maxW: 78, maxH: 48, base: 5 },
    ],
    jaula: [
      { src: "img/mazmorra/objetos/jaula.png", maxW: 34, maxH: 52, base: 5 },
    ],
    trono: [
      { src: "img/mazmorra/objetos/trono.png", maxW: 60, maxH: 84, base: 6 },
    ],
    altar: [
      { src: "img/mazmorra/objetos/altar.png", maxW: 52, maxH: 46, base: 5 },
    ],
    altar_moxes: [
      { src: "img/mazmorra/objetos/altar.png", maxW: 142, maxH: 96, base: 10 },
    ],
    pedestal: [
      { src: "img/mazmorra/objetos/pedestal.png", maxW: 34, maxH: 44, base: 4 },
    ],
    espejo: [
      { src: "img/mazmorra/objetos/espejo.png", maxW: 32, maxH: 52, base: 4 },
    ],
    estandarte: [
      { src: "img/mazmorra/objetos/estandarte.png", maxW: 44, maxH: 84, base: 4 },
    ],
    estandarte_verde: [
      { src: "img/mazmorra/objetos/estandarte_verde.png", maxW: 44, maxH: 84, base: 4 },
    ],
    estandarte_blanco: [
      { src: "img/mazmorra/objetos/estandarte_blanco.png", maxW: 44, maxH: 84, base: 4 },
    ],
    estandarte_azul: [
      { src: "img/mazmorra/objetos/estandarte_azul.png", maxW: 44, maxH: 84, base: 4 },
    ],
    estandarte_rojo: [
      { src: "img/mazmorra/objetos/estandarte_rojo.png", maxW: 44, maxH: 84, base: 4 },
    ],
    estandarte_negro: [
      { src: "img/mazmorra/objetos/estandarte_negro.png", maxW: 44, maxH: 84, base: 4 },
    ],
    armas: [
      { src: "img/mazmorra/objetos/armas.png", maxW: 36, maxH: 50, base: 4 },
    ],
    cristal: [
      { src: "img/mazmorra/objetos/cristal.png", maxW: 40, maxH: 46, base: 4 },
    ],
    hongo: [
      { src: "img/mazmorra/objetos/hongo.png", maxW: 32, maxH: 26, base: 3 },
    ],
    planta: [
      { src: "img/mazmorra/objetos/planta.png", maxW: 44, maxH: 34, base: 3 },
    ],
    raiz: [
      { src: "img/mazmorra/objetos/raiz.png", maxW: 48, maxH: 24, base: 2, plano: true },
    ],
    huesos: [
      { src: "img/mazmorra/objetos/huesos.png", maxW: 52, maxH: 26, base: 3, plano: true },
    ],
    escombros: [
      { src: "img/mazmorra/objetos/escombros.png", maxW: 54, maxH: 22, base: 2, plano: true },
    ],
    grieta: [
      { src: "img/mazmorra/objetos/grieta.png", maxW: 56, maxH: 34, base: 2, plano: true },
    ],
    libros: [
      { src: "img/mazmorra/objetos/libros.png", maxW: 34, maxH: 16, base: 2, plano: true },
    ],
  };

  const ARTE_COFRES = {
    madera: {
      cerrado: "img/mazmorra/cofres/cofre_madera.png",
      abierto: "img/mazmorra/cofres/cofre_madera_abierto.png",
      maxW: 62,
      maxH: 50,
      base: 16,
    },
    ornado: {
      cerrado: "img/mazmorra/cofres/cofre_ornado.png",
      abierto: "img/mazmorra/cofres/cofre_ornado_abierto.png",
      maxW: 62,
      maxH: 50,
      base: 16,
    },
    magico: {
      cerrado: "img/mazmorra/cofres/cofre_magico.png",
      abierto: "img/mazmorra/cofres/cofre_magico_abierto.png",
      maxW: 62,
      maxH: 50,
      base: 16,
    },
  };

  const ARTE_ALFOMBRAS = {
    hub: "img/mazmorra/objetos/alfombra_blanco.png",
    verde: "img/mazmorra/objetos/alfombra_verde.png",
    blanco: "img/mazmorra/objetos/alfombra_blanco.png",
    azul: "img/mazmorra/objetos/alfombra_azul.png",
    rojo: "img/mazmorra/objetos/alfombra_rojo.png",
    negro: "img/mazmorra/objetos/alfombra_negro.png?v=20261213-1",
  };

  const REGIONES_TEXTURA = ["hub", "verde", "blanco", "azul", "rojo", "negro"];
const imagenesTextura = { suelo: {}, pared: {} };
const imagenesArte = {};
const imagenesMuro = {};

function imagenMox(src) {
  if (!src) {
    return null;
  }
  if (imagenesArte[src]) {
    return imagenesArte[src];
  }
  const imagen = new Image();
  imagen.decoding = "async";
  imagen.src = src;
  imagenesArte[src] = imagen;
  return imagen;
}
  const cacheParedes = new Map();
  const TIPOS_MURO = [
    "centro",
    "horizontal",
    "horizontal_norte",
    "vertical",
    "vertical_este",
    "esquina_no",
    "esquina_ne",
    "esquina_so",
    "esquina_se",
  ];
  let artePrecargado = false;

  function precargarArteProps() {
    if (artePrecargado) {
      return;
    }
    artePrecargado = true;
    Object.keys(ARTE_PROPS).forEach(function (tipo) {
      ARTE_PROPS[tipo].forEach(function (arte) {
        if (imagenesArte[arte.src]) {
          return;
        }
        const imagen = new Image();
        imagen.decoding = "async";
        imagen.src = arte.src;
        imagenesArte[arte.src] = imagen;
      });
    });
    Object.keys(ARTE_COFRES).forEach(function (tipo) {
      const arte = ARTE_COFRES[tipo];
      [arte.cerrado, arte.abierto].forEach(function (src) {
        if (imagenesArte[src]) {
          return;
        }
        const imagen = new Image();
        imagen.decoding = "async";
        imagen.src = src;
        imagenesArte[src] = imagen;
      });
    });
    Object.keys(ARTE_ALFOMBRAS).forEach(function (region) {
      const src = ARTE_ALFOMBRAS[region];
      if (imagenesArte[src]) {
        return;
      }
      const imagen = new Image();
      imagen.decoding = "async";
      imagen.src = src;
      imagenesArte[src] = imagen;
    });
    if (Juego.Exploracion && typeof Juego.Exploracion.obtenerEstado === "function") {
      const estado = Juego.Exploracion.obtenerEstado();
      (estado.nodos || []).forEach(function (nivel) {
        if (nivel && nivel.mox && nivel.mox.sprite) {
          imagenMox(nivel.mox.sprite);
        }
      });
    }
    REGIONES_TEXTURA.forEach(function (region) {
      const cache = region === "negro" ? "?v=20261213-1" : "";
      ["suelo", "pared"].forEach(function (capa) {
        imagenesTextura[capa][region] = [0, 1].map(function (variante) {
          const imagen = new Image();
          imagen.decoding = "async";
          imagen.src = "img/mazmorra/" + (capa === "suelo" ? "suelo" : "paredes") + "/" + region + "_" + variante + ".png" + cache;
          return imagen;
        });
      });
      TIPOS_MURO.forEach(function (tipo) {
        const clave = region + "|" + tipo;
        if (imagenesMuro[clave]) {
          return;
        }
        const imagen = new Image();
        imagen.decoding = "async";
        imagen.src = "img/mazmorra/paredes/" + region + "_muro_" + tipo + ".png" + cache;
        imagenesMuro[clave] = imagen;
      });
    });
  }

  const refs = {};
  const teclas = new Set();
  let punteroMapa = null;
  let arrastrandoMapa = false;

  let iniciado = false;
  let corriendo = false;
  let datosMapa = null;
  let mundo = null;
  let colisionadoresProps = [];
  let nodosMapa = [];
  let cofres = [];
  let encuentros = [];
  let marcadoresEncuentro = {};
  let marcadorVistos = {};
  let marcadorTurno = 0;
  let marcadorElegidoPorEncuentro = {};
  let puertas = [];
  let descubiertos = new Set();
  let sesionActual = null;
  let ultimaCeldaFog = "";
  let manejadorEncuentro = null;
  let animacion = null;
  let ultimoTiempo = 0;
  let ultimoPaso = 0;
  let ultimoMinimapa = 0;
  let nodoCercanoId = null;
  let promptEstado = "";
  let entrando = false;
  let encuentroActivo = null;
  let objetivo = null;
  let panelObjetoAbierto = false;
  let ignorarCierrePanel = false;
  let camara = { x: 0, y: 0 };
  let senderos = [];
  let seguidores = [];
  let direccionVisual = 1;
  let direccionMirada = "down";
  let llegadaTorbellino = {
    activa: false,
    inicio: 0,
    duracion: 2800,
  };

  const SEPARACION_SEGUIDOR = 58;
  const PASO_SENDERO = 6;
  const MAX_SENDERO = 240;

  let canvas = null;
  let ctx = null;
  let sombra = null;
  let sctx = null;
  let mini = null;
  let mctx = null;
  let primerPlano = null;
  let pctx = null;

  let anchoVista = 1024;
  let altoVista = 560;
  let dpr = 1;

  const jugador = {
    x: 0,
    y: 0,
    moviendo: false,
    pie: 0,
  };

  /* ------------------------------------------------------------------ */
  /* UTILIDADES                                                        */
  /* ------------------------------------------------------------------ */

  function $(id) {
    return document.getElementById(id);
  }

  function esc(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function limitar(valor, minimo, maximo) {
    return Math.max(minimo, Math.min(maximo, valor));
  }

  function distancia(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }

  function sonido(nombre) {
    if (Juego.Audio && typeof Juego.Audio.reproducir === "function") {
      Juego.Audio.reproducir(nombre);
    }
  }

  function aviso(texto, tono) {
    if (Juego.Interfaz && typeof Juego.Interfaz.mostrarToast === "function") {
      Juego.Interfaz.mostrarToast(texto, tono);
    }
  }

  function ayudaAbierta() {
    const ayuda = $("help-modal");
    return Boolean(ayuda && !ayuda.classList.contains("is-hidden"));
  }

  function protagonista() {
    return (Juego.obtenerProtagonista && Juego.obtenerProtagonista()) || {
      nombre: "Líder del equipo",
      sprite: "img/personajes/erhnam-djinn.png",
      color: "#e8c97a",
      glow: "rgba(232, 201, 122, 0.34)",
    };
  }

  function anchoMundo() {
    return mundo ? mundo.mundo.ancho : 1;
  }

  function altoMundo() {
    return mundo ? mundo.mundo.alto : 1;
  }

  function activo(candidato) {
    return Boolean(
      candidato &&
        candidato.x >= -40 &&
        candidato.y >= -40 &&
        candidato.x <= anchoVista + 40 &&
        candidato.y <= altoVista + 40
    );
  }

  function propEnVista(px, py) {
    return px >= -90 && px <= anchoVista + 90 && py >= -190 && py <= altoVista + 90;
  }

  function paletaDe(regionId) {
    const paletas = Juego.Mazmorra.PALETAS;
    return paletas[regionId] || paletas.hub;
  }

  function paletaPorIndice(indice) {
    const claves = ["verde", "blanco", "azul", "rojo", "negro"];
    if (indice === 6) {
      return Juego.Mazmorra.PALETAS.hub;
    }
    return Juego.Mazmorra.PALETAS[claves[indice - 1]] || Juego.Mazmorra.PALETAS.hub;
  }

  function hexRgba(hex, alfa) {
    const valor = String(hex || "#d7ad55").replace("#", "");
    const completo = valor.length === 3
      ? valor[0] + valor[0] + valor[1] + valor[1] + valor[2] + valor[2]
      : valor;
    const numero = parseInt(completo, 16);
    if (Number.isNaN(numero)) {
      return "rgba(215,173,85," + alfa + ")";
    }
    const r = (numero >> 16) & 255;
    const g = (numero >> 8) & 255;
    const b = numero & 255;
    return "rgba(" + r + "," + g + "," + b + "," + alfa + ")";
  }

  function tileEn(x, y) {
    const cx = Math.floor(x / CELDA);
    const cy = Math.floor(y / CELDA);
    return {
      x: cx,
      y: cy,
      clave: cx + "," + cy,
      dentro: Boolean(mundo && cx >= 0 && cy >= 0 && cx < mundo.columnas && cy < mundo.filas),
    };
  }

  function esSuelo(cx, cy) {
    if (!mundo || cx < 0 || cy < 0 || cx >= mundo.columnas || cy >= mundo.filas) {
      return false;
    }
    return Boolean(mundo.suelo[cy * mundo.columnas + cx]);
  }

  function esMuro(cx, cy) {
    if (!mundo || cx < 0 || cy < 0 || cx >= mundo.columnas || cy >= mundo.filas) {
      return false;
    }
    return mundo.paredRegion[cy * mundo.columnas + cx] >= 0;
  }

  function tileDescubierto(cx, cy) {
    return descubiertos.has(cx + "," + cy);
  }

  function claveDePunto(punto) {
    const tile = tileEn(punto.x, punto.y);
    return tile.x + "," + tile.y;
  }

  function regionEn(x, y) {
    if (!mundo) {
      return null;
    }
    return mundo.obtenerRegion(x, y);
  }

  /* ------------------------------------------------------------------ */
  /* CANVAS Y MINIMAPA                                                 */
  /* ------------------------------------------------------------------ */

  function obtenerContexto(elemento) {
    if (!elemento || typeof elemento.getContext !== "function") {
      return null;
    }
    try {
      return elemento.getContext("2d");
    } catch (error) {
      return null;
    }
  }

  function prepararCanvas() {
    if (!canvas) {
      return;
    }
    const caja = refs.viewport.getBoundingClientRect ? refs.viewport.getBoundingClientRect() : null;
    anchoVista = Math.max(320, Math.round((caja && caja.width) || refs.viewport.clientWidth || 1024));
    altoVista = Math.max(240, Math.round((caja && caja.height) || refs.viewport.clientHeight || 560));
    dpr = Math.min(2, window.devicePixelRatio || 1);

    canvas.width = Math.max(1, Math.round(anchoVista * dpr));
    canvas.height = Math.max(1, Math.round(altoVista * dpr));
    canvas.style.width = anchoVista + "px";
    canvas.style.height = altoVista + "px";

    ctx = obtenerContexto(canvas);

    if (primerPlano) {
      primerPlano.width = canvas.width;
      primerPlano.height = canvas.height;
      primerPlano.style.width = anchoVista + "px";
      primerPlano.style.height = altoVista + "px";
      pctx = obtenerContexto(primerPlano);
    }

    if (!sombra) {
      sombra = document.createElement("canvas");
    }
    sombra.width = canvas.width;
    sombra.height = canvas.height;
    sctx = obtenerContexto(sombra);

    prepararMinimapa();
  }

  function prepararMinimapa() {
    if (!refs.minimap) {
      return;
    }
    refs.minimap.innerHTML = '<canvas class="map-minimap-real"></canvas>';
    mini = refs.minimap.querySelector("canvas");
    if (!mini) {
      return;
    }
    const ancho = Math.max(120, Math.round(refs.minimap.clientWidth || 152));
    const alto = Math.max(64, Math.round(refs.minimap.clientHeight || 92));
    mini.width = Math.max(1, Math.round(ancho * dpr));
    mini.height = Math.max(1, Math.round(alto * dpr));
    mini.style.width = "100%";
    mini.style.height = "100%";
    mctx = obtenerContexto(mini);
  }

  function dibujarMinimapa() {
    if (!mctx || !mundo) {
      return;
    }
    const ancho = mini.width / dpr;
    const alto = mini.height / dpr;

    mctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mctx.clearRect(0, 0, ancho, alto);
    mctx.fillStyle = "rgba(3,4,8,0.94)";
    mctx.fillRect(0, 0, ancho, alto);

    const escala = Math.min(ancho / mundo.columnas, alto / mundo.filas);
    const offsetX = (ancho - mundo.columnas * escala) / 2;
    const offsetY = (alto - mundo.filas * escala) / 2;
    const tamano = Math.max(0.8, escala + 0.35);

    descubiertos.forEach(function (clave) {
      const partes = clave.split(",");
      const cx = Number(partes[0]);
      const cy = Number(partes[1]);
      if (cx < 0 || cy < 0 || cx >= mundo.columnas || cy >= mundo.filas) {
        return;
      }
      const indice = mundo.rejillaRegion[cy * mundo.columnas + cx];
      if (!indice) {
        return;
      }
      const paleta = paletaPorIndice(indice);
      mctx.fillStyle = hexRgba(paleta.acento, 0.34);
      mctx.fillRect(
        offsetX + cx * escala,
        offsetY + cy * escala,
        tamano,
        tamano
      );
    });

    nodosMapa.forEach(function (nodo) {
      const tile = tileEn(nodo.punto.x, nodo.punto.y);
      if (!tileDescubierto(tile.x, tile.y)) {
        return;
      }
      mctx.fillStyle = nodo.completado ? hexRgba("#d7ad55", 0.45) : nodo.mox.color;
      mctx.beginPath();
      mctx.arc(offsetX + tile.x * escala, offsetY + tile.y * escala, 2.4, 0, DOS_PI);
      mctx.fill();
    });

    mctx.fillStyle = "#fff3c4";
    mctx.shadowColor = "#ffcf6b";
    mctx.shadowBlur = 6;
    mctx.beginPath();
    mctx.arc(
      offsetX + (jugador.x / CELDA) * escala,
      offsetY + (jugador.y / CELDA) * escala,
      2.6,
      0,
      DOS_PI
    );
    mctx.fill();
    mctx.shadowBlur = 0;
  }

  /* ------------------------------------------------------------------ */
  /* ESCENARIO Y ESTADO                                                */
  /* ------------------------------------------------------------------ */

  function prepararMarcadores() {
    construirNodos();
    construirMarcadores();
    actualizarVisibilidadMarcadores();
  }

  function construirNodos() {
    if (!refs.nodes) {
      return;
    }
    const porNodo = {};
    mundo.jefes.forEach(function (jefe) {
      porNodo[jefe.nodoId] = jefe;
    });

    nodosMapa = datosMapa.nodos.map(function (nodo) {
      const jefe = porNodo[nodo.id];
      return Object.assign({}, nodo, {
        punto: jefe
          ? { x: (jefe.x + 0.5) * CELDA, y: (jefe.y + 0.5) * CELDA }
          : { x: mundo.inicio.x, y: mundo.inicio.y },
        regionId: jefe ? jefe.regionId : null,
        regionNombre: jefe ? jefe.nombre : nodo.piso,
        completado: nodo.estado === "completado",
      });
    });

    refs.nodes.innerHTML = nodosMapa
      .map(function (nodo) {
        const enemigos = (nodo.enemigos || [])
          .slice(-2)
          .map(function (enemigo) {
            return (
              '<img src="' + esc(Juego.arteEnemigo(enemigo.id)) +
              '" alt="" draggable="false">'
            );
          })
          .join("");
        const icono = nodo.completado ? "check" : "skull";
        return (
          '<button type="button" class="map-node is-' + nodo.estado +
          ' is-boss" data-nodo="' + esc(nodo.id) + '" data-celda="' +
          claveDePunto(nodo.punto) + '" style="left:' + nodo.punto.x +
          "px;top:" + nodo.punto.y + "px;--mox-color:" + esc(nodo.mox.color) +
          '" aria-label="' + esc(nodo.nombre + " · " + nodo.estado) + '">' +
          '<span class="node-aura"></span>' +
          '<span class="node-ring"><svg><use href="#icon-' + icono + '"></use></svg></span>' +
          '<span class="node-state"><svg><use href="#icon-' + icono + '"></use></svg></span>' +
          '<span class="node-copy"><b>' + esc(nodo.nombre) + "</b><small>" +
          esc(nodo.piso) + "</small></span>" +
          (nodo.mox.sprite
            ? '<span class="node-mox"><img src="' + esc(nodo.mox.sprite) +
              '" alt="" draggable="false"></span>'
            : '<span class="node-mox"></span>') +
          '<span class="node-enemies">' + enemigos + "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  function reiniciarVariedadMarcadores() {
    marcadorVistos = {};
    marcadorTurno = 0;
    marcadorElegidoPorEncuentro = {};
  }

  function enemigosUnicosDe(encuentro) {
    const ids = [];
    (encuentro.enemigos || []).forEach(function (enemigo) {
      if (enemigo && enemigo.id && ids.indexOf(enemigo.id) === -1) {
        ids.push(enemigo.id);
      }
    });
    return ids;
  }

  function elegirEnemigoMarcador(encuentro) {
    const ids = enemigosUnicosDe(encuentro);
    if (!ids.length) {
      return "";
    }
    const guardado = marcadorElegidoPorEncuentro[encuentro.id];
    if (guardado && ids.indexOf(guardado) !== -1) {
      return guardado;
    }
    const noVistos = ids.filter(function (id) {
      return marcadorVistos[id] === undefined;
    });
    let elegido = noVistos[0];
    if (!elegido) {
      elegido = ids.slice().sort(function (a, b) {
        return (marcadorVistos[a] || 0) - (marcadorVistos[b] || 0);
      })[0];
    }
    if (!elegido) {
      return "";
    }
    marcadorTurno += 1;
    marcadorVistos[elegido] = marcadorTurno;
    marcadorElegidoPorEncuentro[encuentro.id] = elegido;
    return elegido;
  }

  function asignarEnemigosMarcadores(lista) {
    const pendientes = lista.filter(function (encuentro) {
      const guardado = marcadorElegidoPorEncuentro[encuentro.id];
      return !guardado || enemigosUnicosDe(encuentro).indexOf(guardado) === -1;
    });
    if (!pendientes.length) {
      return;
    }
    const dueno = {};
    const porId = {};
    const asignaciones = {};
    lista.forEach(function (encuentro) {
      porId[encuentro.id] = encuentro;
    });
    function intentar(encuentro, visitados) {
      const ids = enemigosUnicosDe(encuentro);
      for (let i = 0; i < ids.length; i += 1) {
        const id = ids[i];
        if (visitados.has(id)) {
          continue;
        }
        visitados.add(id);
        const propietario = dueno[id];
        if (!propietario || intentar(porId[propietario], visitados)) {
          dueno[id] = encuentro.id;
          asignaciones[encuentro.id] = id;
          return true;
        }
      }
      return false;
    }
    lista.forEach(function (encuentro) {
      const id = marcadorElegidoPorEncuentro[encuentro.id];
      if (id && enemigosUnicosDe(encuentro).indexOf(id) !== -1) {
        dueno[id] = encuentro.id;
        asignaciones[encuentro.id] = id;
      }
    });
    pendientes.forEach(function (encuentro) {
      intentar(encuentro, new Set());
    });
    lista.forEach(function (encuentro) {
      const id = asignaciones[encuentro.id];
      if (!id) {
        return;
      }
      marcadorElegidoPorEncuentro[encuentro.id] = id;
      if (marcadorVistos[id] === undefined) {
        marcadorTurno += 1;
        marcadorVistos[id] = marcadorTurno;
      }
    });
  }

  function construirMarcadores() {
    if (refs.encounters) {
      const lista = encuentros.filter(function (encuentro) {
        return !encuentro.resuelto;
      });
      asignarEnemigosMarcadores(lista);
      refs.encounters.innerHTML = lista
        .map(function (encuentro) {
          const primero = encuentro.enemigos[0] || {};
          const idMarcador = elegirEnemigoMarcador(encuentro) || primero.id || "";
          return (
            '<button type="button" class="map-encounter-marker" data-encuentro="' +
            esc(encuentro.id) + '" data-enemigo="' + esc(idMarcador) + '" data-celda="' +
            claveDePunto({ x: (encuentro.x + 0.5) * CELDA, y: (encuentro.y + 0.5) * CELDA }) +
            '" style="left:' + (encuentro.x + 0.5) * CELDA + "px;top:" +
            (encuentro.y + 0.5) * CELDA + "px;--marker-color:" + esc(encuentro.color) +
            '" aria-label="' + esc(encuentro.nombre + " · emboscada") + '">' +
            '<span class="map-marker-pulse"></span>' +
            '<span class="map-marker-sprite"><img src="' + esc(Juego.arteEnemigo(idMarcador)) +
            '" alt="" draggable="false"></span>' +
            '<span class="map-marker-label">EMBOSCADA ' + encuentro.enemigos.length + "</span>" +
            "</button>"
          );
        })
        .join("");

      marcadoresEncuentro = {};
      refs.encounters
        .querySelectorAll(".map-encounter-marker")
        .forEach(function (elemento) {
          marcadoresEncuentro[elemento.dataset.encuentro] = elemento;
          if (Juego.Animaciones && Juego.Animaciones.aplicarMapaEnemigo) {
            Juego.Animaciones.aplicarMapaEnemigo(elemento, elemento.dataset.enemigo);
          }
        });
    }

    if (refs.chests) {
      refs.chests.innerHTML = cofres
        .map(function (cofre) {
          const llave = cofre.tipo === "llave";
          const especial = cofre.tipo === "especial";
          const abierto = Boolean(cofre.abierto);
          const etiqueta = llave
            ? "LLAVE"
            : especial
            ? "RELIQUIA"
            : "TESORO";
          return (
            '<button type="button" class="map-chest-marker is-' + esc(cofre.tipo) +
            (llave ? " is-llave" : "") + (especial ? " is-especial" : "") +
            (abierto ? " is-open" : "") +
            '" data-cofre="' + esc(cofre.id) +
            '" data-celda="' + claveDePunto({ x: (cofre.x + 0.5) * CELDA, y: (cofre.y + 0.5) * CELDA }) +
            '" style="left:' + (cofre.x + 0.5) * CELDA + "px;top:" +
            (cofre.y + 0.5) * CELDA + "px;--chest-color:" + esc(cofre.color) +
            '" aria-label="' + esc(etiqueta + " \u00B7 " + cofre.regionNombre + (abierto ? " \u00B7 abierto" : "")) + '"' +
            (abierto ? ' disabled aria-disabled="true"' : "") + ">" +
            '<span class="map-chest-glow"></span>' +
            '<span class="map-chest-icon" aria-hidden="true"></span>' +
            '<span class="map-marker-label">' + etiqueta + "</span>" +
            "</button>"
          );
        })
        .join("");
    }

    actualizarVisibilidadMarcadores();
  }

  function actualizarVisibilidadMarcadores() {
    const contenedores = [refs.nodes, refs.encounters, refs.chests];
    contenedores.forEach(function (contenedor) {
      if (!contenedor) {
        return;
      }
      contenedor.querySelectorAll("[data-celda]").forEach(function (elemento) {
        elemento.classList.toggle("is-fogged", !descubiertos.has(elemento.dataset.celda));
      });
    });
  }

  /* ------------------------------------------------------------------ */
  /* CAZA DE ENEMIGOS DENTRO DEL ESCENARIO                             */
  /* ------------------------------------------------------------------ */

  function rarezaEncuentro(encuentro) {
    let peso = 0;
    (encuentro.enemigos || []).forEach(function (enemigo) {
      if (enemigo.rareza === "jefe") {
        peso += 3;
      } else if (enemigo.rareza === "raro") {
        peso += 2;
      } else if (enemigo.rareza === "infrecuente") {
        peso += 1;
      }
    });
    return peso;
  }

  function radioDeteccionDe(encuentro) {
    return RADIO_DETECCION + rarezaEncuentro(encuentro) * 18;
  }

  function velocidadCazaDe(encuentro) {
    return VELOCIDAD_CAZA + rarezaEncuentro(encuentro) * 9;
  }

  function centroEncuentro(encuentro) {
    return {
      x: (encuentro.x + 0.5) * CELDA,
      y: (encuentro.y + 0.5) * CELDA,
    };
  }

  function actualizarMarcadorEncuentro(encuentro) {
    const elemento = marcadoresEncuentro[encuentro.id];
    if (!elemento) {
      return;
    }
    const centro = centroEncuentro(encuentro);
    elemento.style.left = centro.x + "px";
    elemento.style.top = centro.y + "px";
    elemento.dataset.celda = claveDePunto(centro);
  }

  function marcarCazador(encuentro, activo) {
    const elemento = marcadoresEncuentro[encuentro.id];
    if (elemento) {
      elemento.classList.toggle("is-hunting", activo);
      if (!activo) {
        elemento.classList.remove("is-moving");
      }
    }
  }

  function orientarCazador(encuentro, dx, dy) {
    const elemento = marcadoresEncuentro[encuentro.id];
    if (!elemento) {
      return;
    }
    let direccion = "down";
    if (Math.abs(dy) > Math.abs(dx)) {
      direccion = dy < 0 ? "up" : "down";
    } else if (Math.abs(dx) > 0.001) {
      direccion = dx < 0 ? "left" : "right";
    }
    elemento.classList.add("is-moving");
    elemento.classList.toggle("is-look-down", direccion === "down");
    elemento.classList.toggle("is-look-up", direccion === "up");
    elemento.classList.toggle("is-look-left", direccion === "left");
    elemento.classList.toggle("is-look-right", direccion === "right");
  }

  function moverCazador(encuentro, dx, dy, paso) {
    const longitud = Math.hypot(dx, dy);
    if (longitud < 0.001) {
      return;
    }
    const avanceX = (dx / longitud) * paso;
    const avanceY = (dy / longitud) * paso;
    const centro = centroEncuentro(encuentro);

    if (avanceX && !colisiona(centro.x + avanceX, centro.y)) {
      encuentro.x = (centro.x + avanceX) / CELDA - 0.5;
    }
    const centroActual = centroEncuentro(encuentro);
    if (avanceY && !colisiona(centroActual.x, centroActual.y + avanceY)) {
      encuentro.y = (centroActual.y + avanceY) / CELDA - 0.5;
    }
    actualizarMarcadorEncuentro(encuentro);
  }

  function personajeMasCercano(centro) {
    let punto = jugador;
    let mejor = distancia(centro, jugador);
    for (let i = 0; i < seguidores.length; i += 1) {
      const candidato = puntoEnSendero(SEPARACION_SEGUIDOR * (i + 1));
      const d = distancia(centro, candidato);
      if (d < mejor) {
        punto = candidato;
        mejor = d;
      }
    }
    return { punto: punto, distancia: mejor };
  }

  function actualizarCazadores(dt) {
    if (!mundo || entrando || !encuentros.length) {
      return;
    }
    for (let i = 0; i < encuentros.length; i += 1) {
      const encuentro = encuentros[i];
      if (encuentro.resuelto) {
        continue;
      }
      const centro = centroEncuentro(encuentro);
      const casa = {
        x: (encuentro.casaX + 0.5) * CELDA,
        y: (encuentro.casaY + 0.5) * CELDA,
      };
      const masCercano = personajeMasCercano(centro);
      const dJugador = masCercano.distancia;
      const dCasa = distancia(centro, casa);

      if (!encuentro.caza) {
        if (dJugador <= encuentro.radioDeteccion && dCasa < RADIO_RETORNO) {
          encuentro.caza = true;
          marcarCazador(encuentro, true);
        }
      } else if (dJugador > RADIO_PERDIDA || dCasa > RADIO_RETORNO) {
        encuentro.caza = false;
        marcarCazador(encuentro, false);
      }

      if (!encuentro.caza) {
        continue;
      }

      if (dJugador <= RADIO_CONTACTO) {
        iniciarEncuentro(encuentro);
        return;
      }

      const dx = masCercano.punto.x - centro.x;
      const dy = masCercano.punto.y - centro.y;
      orientarCazador(encuentro, dx, dy);
      moverCazador(encuentro, dx, dy, encuentro.velocidadCaza * dt);
    }
  }

  function construirEquipo() {
    if (!refs.party) {
      return;
    }
    const equipo = datosMapa.equipo;
    const seleccionados = (datosMapa.equipoSeleccionado || [])
      .map(function (id) {
        return Juego.obtenerPersonaje(id);
      })
      .filter(Boolean);
    refs.party.innerHTML = seleccionados
      .map(function (personaje, indice) {
        const datos = equipo[personaje.id] || {
          hp: personaje.hpMax,
          mp: personaje.mpMax,
          inventario: {},
        };
        const hpMax = Number(datos.hpMax) || personaje.hpMax;
        const mpMax = Number(datos.mpMax) || personaje.mpMax;
        const hpPct = limitar((datos.hp / hpMax) * 100, 0, 100);
        const mpPct = limitar((datos.mp / Math.max(1, mpMax)) * 100, 0, 100);
        const objetos = Object.keys(datos.inventario || {}).reduce(function (suma, id) {
          return suma + (Number(datos.inventario[id]) || 0);
        }, 0);
        return (
          '<button type="button" class="map-hero' + (indice === 0 ? " is-lider" : "") +
          '" data-hero="' + personaje.id + '" style="--hero-color:' +
          personaje.color + ";--hero-glow:" + personaje.glow + '">' +
          '<img src="' + esc(Juego.arte(personaje.id)) + '" alt="' +
          esc(personaje.nombre) + '" draggable="false">' +
          '<span class="map-hero-copy">' +
          "<b>" + esc(personaje.nombre) + "</b>" +
          '<span class="map-hero-bars">' +
          '<i class="is-hp"><em style="width:' + hpPct + '%"></em></i>' +
          '<i class="is-mp"><em style="width:' + mpPct + '%"></em></i>' +
          "</span>" +
          "</span>" +
          '<span class="map-hero-state">OBJ x' + objetos + "</span>" +
          "</button>"
        );
      })
      .join("");
  }

  let fichaPersonajeId = null;
  let fichaObjetoId = null;

  function fichaPersonajeAbierta() {
    return Boolean(refs.characterModal && !refs.characterModal.classList.contains("is-hidden"));
  }

  function personajeDelEquipo(id) {
    return (datosMapa.equipoSeleccionado || [])
      .map(function (aliadoId) {
        return Juego.obtenerPersonaje(aliadoId);
      })
      .filter(Boolean)
      .find(function (personaje) {
        return personaje.id === id;
      }) || null;
  }

  function iconoObjeto(nombre) {
    return '<svg class="character-item-icon"><use href="#icon-' + esc(nombre) + '"></use></svg>';
  }

  function iconoObjetoCatalogo(objeto) {
    if (objeto && objeto.imagen) {
      return '<img class="character-item-image" src="' + esc(objeto.imagen) + '" alt="">';
    }
    return iconoObjeto((objeto && objeto.icono) || "potion");
  }

  function abrirFichaPersonaje(id) {
    if (!refs.characterModal) {
      return;
    }
    fichaPersonajeId = id;
    fichaObjetoId = null;
    objetivo = null;
    teclas.clear();
    jugador.moviendo = false;
    refs.characterModal.classList.remove("is-hidden");
    renderizarFicha();
  }

  function cerrarFichaPersonaje() {
    if (!refs.characterModal) {
      return;
    }
    refs.characterModal.classList.add("is-hidden");
    fichaPersonajeId = null;
    fichaObjetoId = null;
    if (refs.viewport) {
      refs.viewport.focus({ preventScroll: true });
    }
  }

  function refrescarTrasInventario() {
    refrescarEstado();
    construirMarcadores();
    construirEquipo();
    actualizarHUD();
    renderizarFicha();
    if (corriendo) {
      actualizarJugador();
      dibujarEscena(performance.now());
      dibujarMinimapa();
    }
  }

  function renderizarFicha() {
    if (!fichaPersonajeId || !refs.characterModal) {
      return;
    }
    const personaje = personajeDelEquipo(fichaPersonajeId);
    if (!personaje) {
      cerrarFichaPersonaje();
      return;
    }
    const datos = datosMapa.equipo[personaje.id] || {
      hp: personaje.hpMax,
      mp: personaje.mpMax,
      inventario: {},
    };
    const hpMax = Number(datos.hpMax) || personaje.hpMax;
    const mpMax = Number(datos.mpMax) || personaje.mpMax;
    const hpPct = limitar((datos.hp / hpMax) * 100, 0, 100);
    const mpPct = limitar((datos.mp / Math.max(1, mpMax)) * 100, 0, 100);

    refs.characterPortrait.src = Juego.arte(personaje.id);
    refs.characterPortrait.alt = personaje.nombre;
    refs.characterName.textContent = personaje.nombre;
    refs.characterSub.textContent = personaje.clase + " · " + personaje.elemento;
    refs.characterHpBar.style.width = hpPct + "%";
    refs.characterMpBar.style.width = mpPct + "%";
    refs.characterVitals.textContent =
      Math.round(datos.hp) + " / " + hpMax + " PV · " +
      Math.round(datos.mp) + " / " + mpMax + " PM";

    const hechizos = (personaje.habilidades || []).concat(personaje.especial ? [personaje.especial] : []);
    refs.characterSpells.innerHTML = hechizos
      .map(function (idHabilidad) {
        const habilidad = Juego.obtenerHabilidad(idHabilidad);
        if (!habilidad) {
          return "";
        }
        const bloqueada = (habilidad.nivel || 1) > datosMapa.nivelEquipo;
        return (
          '<div class="character-spell' + (bloqueada ? " is-locked" : "") + '">' +
          '<span class="character-spell-icon">' + iconoObjeto(habilidad.icono || "spark") + "</span>" +
          '<span class="character-spell-copy">' +
          "<b>" + esc(habilidad.nombre) + "</b>" +
          "<small>" + esc(habilidad.descripcion || "") + "</small>" +
          "</span>" +
          '<span class="character-spell-meta">' +
          (bloqueada ? "NV " + (habilidad.nivel || 1) : (habilidad.costo || 0) + " PM") +
          "</span>" +
          "</div>"
        );
      })
      .join("");

    const inventario = datos.inventario || {};
    const ids = Object.keys(inventario).filter(function (id) {
      return (Number(inventario[id]) || 0) > 0;
    });
    if (fichaObjetoId && ids.indexOf(fichaObjetoId) === -1) {
      fichaObjetoId = null;
    }
    ids.sort(function (a, b) {
      const oa = (Juego.obtenerObjeto && Juego.obtenerObjeto(a)) || { nombre: a };
      const ob = (Juego.obtenerObjeto && Juego.obtenerObjeto(b)) || { nombre: b };
      return oa.nombre.localeCompare(ob.nombre, "es");
    });

    refs.characterItems.innerHTML = ids.length
      ? ids.map(function (id) {
          const objeto = (Juego.obtenerObjeto && Juego.obtenerObjeto(id)) || {
            id: id,
            nombre: id,
            uso: "",
            color: "#7dd38c",
            icono: "potion",
          };
          const efecto = objeto.efecto || {};
          const puedeCurar = Boolean(efecto.hp || efecto.mp);
          const seleccionado = fichaObjetoId === id;
          return (
            '<div class="character-item' + (seleccionado ? " is-selected" : "") +
            '" style="--item-color:' + esc(objeto.color || "#7dd38c") + '">' +
            '<button type="button" class="character-item-main" data-objeto-id="' + esc(id) + '">' +
            iconoObjetoCatalogo(objeto) +
            '<span class="character-item-copy">' +
            "<b>" + esc(objeto.nombre || id) + "</b>" +
            "<small>" + esc(objeto.uso || objeto.descripcion || "") + "</small>" +
            "</span>" +
            '<span class="character-item-count">x' + (Number(inventario[id]) || 0) + "</span>" +
            "</button>" +
            '<button type="button" class="character-item-use' + (puedeCurar ? "" : " is-locked") +
            '" data-usar-objeto="' + esc(id) + '"' + (puedeCurar ? "" : " disabled") + ">" +
            (puedeCurar ? "USAR" : "COMBATE") +
            "</button>" +
            "</div>"
          );
        }).join("")
      : '<p class="character-empty">Sin objetos. Abre cofres o recibe una transferencia.</p>';

    const otros = (datosMapa.equipoSeleccionado || [])
      .filter(function (id) {
        return id !== fichaPersonajeId;
      })
      .map(function (id) {
        return Juego.obtenerPersonaje(id);
      })
      .filter(Boolean);

    if (fichaObjetoId) {
      const objeto = (Juego.obtenerObjeto && Juego.obtenerObjeto(fichaObjetoId)) || { nombre: fichaObjetoId };
      refs.characterTransferHead.textContent =
        "ENTREGAR " + (objeto.nombre || "OBJETO") + " A";
      refs.characterTransfer.innerHTML = otros
        .map(function (aliado) {
          return (
            '<button type="button" class="character-transfer-button" data-transferir-a="' +
            esc(aliado.id) + '" style="--hero-color:' + esc(aliado.color) + '">' +
            '<img src="' + esc(Juego.arte(aliado.id)) + '" alt="">' +
            "<span>" + esc(aliado.nombre) + "</span>" +
            "</button>"
          );
        })
        .join("");
    } else {
      refs.characterTransferHead.textContent = "ENTREGAR A";
      refs.characterTransfer.innerHTML =
        '<p class="character-empty">Selecciona un objeto para transferirlo.</p>';
    }
  }

  function seleccionarObjetoFicha(id) {
    fichaObjetoId = fichaObjetoId === id ? null : id;
    sonido("click");
    renderizarFicha();
  }

  function usarObjetoFicha(id) {
    if (!fichaPersonajeId) {
      return;
    }
    const personaje = personajeDelEquipo(fichaPersonajeId);
    if (!personaje) {
      return;
    }
    const resultado = Juego.Exploracion.usarObjetoEnMapa(fichaPersonajeId, id);
    if (!resultado.ok) {
      aviso(resultado.motivo, "danger");
      sonido("click");
      return;
    }
    aviso(
      personaje.nombre + " usa " + resultado.nombre + " · " +
      (resultado.hp ? "+" + resultado.hp + " PV " : "") +
      (resultado.mp ? "+" + resultado.mp + " PM" : ""),
      "info"
    );
    sonido("curacion");
    refrescarTrasInventario();
  }

  function transferirObjetoFicha(destinoId) {
    if (!fichaPersonajeId || !fichaObjetoId) {
      return;
    }
    const origen = personajeDelEquipo(fichaPersonajeId);
    const destino = personajeDelEquipo(destinoId);
    const resultado = Juego.Exploracion.moverObjeto(fichaPersonajeId, destinoId, fichaObjetoId, 1);
    if (!resultado.ok) {
      aviso(resultado.motivo, "danger");
      sonido("click");
      return;
    }
    const objeto = (Juego.obtenerObjeto && Juego.obtenerObjeto(fichaObjetoId)) || { nombre: "objeto" };
    aviso(
      (origen ? origen.nombre : "Aliado") + " entrega " + objeto.nombre +
      " a " + (destino ? destino.nombre : "un aliado") + ".",
      "info"
    );
    sonido("click");
    refrescarTrasInventario();
  }

  function actualizarAvatar() {
    const equipo = (datosMapa.equipoSeleccionado || [])
      .map(function (id) {
        return Juego.obtenerPersonaje(id);
      })
      .filter(Boolean);
    const lider = equipo[0] || protagonista();
    refs.avatar.src = lider.sprite;
    refs.avatar.alt = lider.nombre;
    refs.player.style.setProperty("--hero-color", lider.color);
    refs.player.style.setProperty("--hero-glow", "transparent");
    if (Juego.Animaciones) {
      Juego.Animaciones.aplicarMapa(refs.player, lider.id);
    }

    construirSeguidores(equipo);
    reiniciarSenderos();
  }

  function construirSeguidores(equipo) {
    seguidores = [];
    if (!refs.followers) {
      return;
    }
    refs.followers.innerHTML = "";
    equipo.slice(1).forEach(function (personaje) {
      const el = document.createElement("div");
      el.className = "map-follower";
      el.style.setProperty("--hero-color", personaje.color);
      const sombra = document.createElement("span");
      sombra.className = "follower-shadow";
      const img = document.createElement("img");
      img.src = personaje.sprite;
      img.alt = personaje.nombre;
      img.draggable = false;
      el.appendChild(sombra);
      el.appendChild(img);
      if (Juego.Animaciones) {
        Juego.Animaciones.aplicarMapaFollower(el, personaje.id);
      }
      refs.followers.appendChild(el);
      seguidores.push({ el: el, img: img, id: personaje.id });
    });
  }

  function reiniciarSenderos() {
    senderos = [{ x: jugador.x, y: jugador.y }];
    const faltan = Math.ceil((SEPARACION_SEGUIDOR * 3) / PASO_SENDERO) + 4;
    for (let i = 1; i <= faltan; i += 1) {
      senderos.push({
        x: jugador.x - direccionVisual * i * PASO_SENDERO,
        y: jugador.y,
      });
    }
  }

  function registrarSendero() {
    if (!senderos.length) {
      reiniciarSenderos();
      return;
    }
    const frente = senderos[0];
    const dx = jugador.x - frente.x;
    const dy = jugador.y - frente.y;
    if (dx * dx + dy * dy < PASO_SENDERO * PASO_SENDERO * 0.25) {
      return;
    }
    senderos.unshift({ x: jugador.x, y: jugador.y });
    if (senderos.length > MAX_SENDERO) {
      senderos.length = MAX_SENDERO;
    }
  }

  function puntoEnSendero(distancia) {
    if (!senderos.length) {
      return { x: jugador.x, y: jugador.y, dx: 0 };
    }
    let restante = Math.max(0, distancia);
    for (let i = 0; i < senderos.length - 1; i += 1) {
      const a = senderos[i];
      const b = senderos[i + 1];
      const segmento = Math.hypot(a.x - b.x, a.y - b.y);
      if (segmento <= 0.0001) {
        continue;
      }
      if (restante <= segmento) {
        const t = restante / segmento;
        return {
          x: a.x + (b.x - a.x) * t,
          y: a.y + (b.y - a.y) * t,
          dx: a.x - b.x,
        };
      }
      restante -= segmento;
    }
    const ultimo = senderos[senderos.length - 1];
    return { x: ultimo.x, y: ultimo.y, dx: 0 };
  }

  function actualizarMoxes() {
    if (!refs.moxes) {
      return;
    }
    refs.moxes.innerHTML = datosMapa.nodos
      .map(function (nivel) {
        const obtenido = datosMapa.moxes.indexOf(nivel.mox.id) !== -1;
        return (
          '<span class="map-mox' + (obtenido ? " is-obtained" : "") +
          '" style="--mox-color:' + esc(nivel.mox.color) + '" title="' +
          esc(nivel.mox.nombre) + '">' +
          (nivel.mox.sprite
            ? '<img src="' + esc(nivel.mox.sprite) + '" alt="">'
            : "") +
          "</span>"
        );
      })
      .join("");
  }

  function actualizarLlaves() {
    if (!refs.keys || !mundo) {
      return;
    }
    refs.keys.innerHTML = mundo.regiones
      .map(function (region) {
        const tiene = datosMapa.llaves.indexOf(region.llave.id) !== -1;
        return (
          '<span class="map-key' + (tiene ? " is-obtenida" : "") +
          '" style="--key-color:' + esc(region.color) + '" title="' +
          esc(region.llave.nombre + (tiene ? " · conseguida" : " · pendiente")) +
          '"><svg><use href="#icon-key"></use></svg></span>'
        );
      })
      .join("");
  }

  function actualizarHUD() {
    if (!datosMapa) {
      return;
    }
    if (refs.potions) {
      refs.potions.textContent = datosMapa.pociones;
    }
    if (refs.manaPotions) {
      refs.manaPotions.textContent = datosMapa.pocionesMana;
    }
    if (refs.plusPotions) {
      refs.plusPotions.textContent = datosMapa.pocionesPlus || 0;
    }
    if (refs.furiaPotions) {
      refs.furiaPotions.textContent = datosMapa.pocionesFuria || 0;
    }
    if (refs.escudoPotions) {
      refs.escudoPotions.textContent = datosMapa.pocionesEscudo || 0;
    }
    if (refs.eterPotions) {
      refs.eterPotions.textContent = datosMapa.pocionesEter || 0;
    }
    if (refs.gold) {
      refs.gold.textContent = datosMapa.oro || 0;
    }
    if (refs.progress) {
      refs.progress.textContent =
        datosMapa.moxes.length + " / " + datosMapa.totalMoxes + " MOXES";
    }
    if (refs.level) {
      refs.level.textContent = "NV " + datosMapa.nivelEquipo;
    }
    if (refs.xp) {
      refs.xp.textContent = datosMapa.nivelEquipo >= datosMapa.nivelMaximo
        ? "MAX"
        : datosMapa.experienciaEnNivel + "/" + datosMapa.xpPorNivel;
    }
    actualizarMoxes();
    actualizarLlaves();

    const pendientes = datosMapa.nodos.filter(function (nodo) {
      return nodo.estado !== "completado";
    });

    if (!nodoCercanoId) {
      const region = regionEn(jugador.x, jugador.y);
      refs.minimapSector.textContent = region
        ? region.nombre.toUpperCase()
        : pendientes.length
          ? "LA ENCRUCIJADA"
          : "CÁMARA DEL ESCAPE";
    }
  }

  /* ------------------------------------------------------------------ */
  /* COLISIÓN, JUGADOR Y CÁMARA                                        */
  /* ------------------------------------------------------------------ */

  function puertaBloquea(cx, cy) {
    if (!mundo) {
      return false;
    }
    for (let i = 0; i < puertas.length; i += 1) {
      const puerta = puertas[i];
      if (puerta.abierta) {
        continue;
      }
      if (
        cx >= puerta.x &&
        cx < puerta.x + puerta.w &&
        cy >= puerta.y &&
        cy < puerta.y + puerta.h
      ) {
        return true;
      }
    }
    return false;
  }

  function celdaBloqueada(cx, cy) {
    if (!mundo || cx < 0 || cy < 0 || cx >= mundo.columnas || cy >= mundo.filas) {
      return true;
    }
    if (!esSuelo(cx, cy)) {
      return true;
    }
    return puertaBloquea(cx, cy);
  }

  function construirColisionadoresProps() {
    colisionadoresProps = [];
    if (!mundo || !Juego.Mazmorra.HUELLAS_PROPS) {
      return;
    }
    const huellas = Juego.Mazmorra.HUELLAS_PROPS;
    mundo.props.forEach(function (prop) {
      const huella = huellas[prop.tipo];
      if (!huella) {
        return;
      }
      colisionadoresProps.push({
        x: (prop.x + 0.5) * CELDA,
        y: (prop.y + 0.5) * CELDA,
        hw: huella.hw,
        hh: huella.hh,
      });
    });
  }

  function bloqueaProp(x, y) {
    for (let i = 0; i < colisionadoresProps.length; i += 1) {
      const colisionador = colisionadoresProps[i];
      if (
        Math.abs(x - colisionador.x) <= colisionador.hw &&
        Math.abs(y - colisionador.y) <= colisionador.hh
      ) {
        return true;
      }
    }
    return false;
  }

  function colisiona(x, y) {
    if (
      x < RADIO_JUGADOR ||
      x > anchoMundo() - RADIO_JUGADOR ||
      y < RADIO_JUGADOR ||
      y > altoMundo() - RADIO_JUGADOR
    ) {
      return true;
    }
    const muestras = [
      [0, 0],
      [RADIO_JUGADOR, 0],
      [-RADIO_JUGADOR, 0],
      [0, RADIO_JUGADOR],
      [0, -RADIO_JUGADOR],
      [RADIO_JUGADOR * 0.7, RADIO_JUGADOR * 0.7],
      [-RADIO_JUGADOR * 0.7, RADIO_JUGADOR * 0.7],
      [RADIO_JUGADOR * 0.7, -RADIO_JUGADOR * 0.7],
      [-RADIO_JUGADOR * 0.7, -RADIO_JUGADOR * 0.7],
    ];
    for (let i = 0; i < muestras.length; i += 1) {
      const sx = x + muestras[i][0];
      const sy = y + muestras[i][1];
      const tile = tileEn(sx, sy);
      if (celdaBloqueada(tile.x, tile.y)) {
        return true;
      }
      if (bloqueaProp(sx, sy)) {
        return true;
      }
    }
    return false;
  }

  function moverJugador(dx, dy, dt) {
    const longitud = Math.hypot(dx, dy);
    if (!longitud) {
      return false;
    }
    const paso = VELOCIDAD * dt;
    const nx = (dx / longitud) * paso;
    const ny = (dy / longitud) * paso;
    let movido = false;

    const objetivoX = jugador.x + nx;
    if (!colisiona(objetivoX, jugador.y)) {
      jugador.x = objetivoX;
      movido = true;
    }
    const objetivoY = jugador.y + ny;
    if (!colisiona(jugador.x, objetivoY)) {
      jugador.y = objetivoY;
      movido = true;
    }

    if (nx < -0.05) {
      direccionVisual = -1;
    } else if (nx > 0.05) {
      direccionVisual = 1;
    }

    if (Math.abs(ny) > Math.abs(nx)) {
      direccionMirada = ny < 0 ? "up" : "down";
    } else if (nx < -0.05) {
      direccionMirada = "left";
    } else if (nx > 0.05) {
      direccionMirada = "right";
    }
    return movido;
  }

  function actualizarCamara() {
    camara.x = limitar(jugador.x - anchoVista / 2, 0, Math.max(0, anchoMundo() - anchoVista));
    camara.y = limitar(jugador.y - altoVista / 2, 0, Math.max(0, altoMundo() - altoVista));
    if (refs.world) {
      refs.world.style.transform =
        "translate3d(" + (-camara.x) + "px," + (-camara.y) + "px,0)";
    }
  }

  function actualizarSeguidores() {
    if (!seguidores.length) {
      return;
    }
    for (let i = 0; i < seguidores.length; i += 1) {
      const punto = puntoEnSendero(SEPARACION_SEGUIDOR * (i + 1));
      const el = seguidores[i].el;
      el.style.left = punto.x + "px";
      el.style.top = punto.y + "px";
      el.style.zIndex = String(Math.round(punto.y));
      el.classList.toggle("is-left", punto.dx < -0.05);
      el.classList.toggle("is-moving", jugador.moviendo);
      el.classList.toggle("is-look-down", direccionMirada === "down");
      el.classList.toggle("is-look-up", direccionMirada === "up");
      el.classList.toggle("is-look-left", direccionMirada === "left");
      el.classList.toggle("is-look-right", direccionMirada === "right");
    }
  }

  function actualizarJugador() {
    if (!refs.player) {
      return;
    }
    refs.player.style.left = jugador.x + "px";
    refs.player.style.top = jugador.y + "px";
    refs.player.style.zIndex = String(Math.round(jugador.y));
    refs.player.classList.toggle("is-moving", jugador.moviendo);
    refs.player.classList.toggle("is-left", direccionVisual < 0);
    refs.player.classList.toggle("is-look-down", direccionMirada === "down");
    refs.player.classList.toggle("is-look-up", direccionMirada === "up");
    refs.player.classList.toggle("is-look-left", direccionMirada === "left");
    refs.player.classList.toggle("is-look-right", direccionMirada === "right");
    refs.player.classList.toggle("is-near-node", Boolean(nodoCercanoId));
    actualizarSeguidores();
  }

  function descubrirAlrededor() {
    const centro = tileEn(jugador.x, jugador.y);
    const claveCentro = centro.x + "," + centro.y;
    if (claveCentro === ultimaCeldaFog) {
      return;
    }
    ultimaCeldaFog = claveCentro;
    let cambio = false;
    for (let dy = -RADIO_EXPLORADO; dy <= RADIO_EXPLORADO; dy += 1) {
      for (let dx = -RADIO_EXPLORADO; dx <= RADIO_EXPLORADO; dx += 1) {
        if (dx * dx + dy * dy > RADIO_EXPLORADO * RADIO_EXPLORADO + 1) {
          continue;
        }
        const x = centro.x + dx;
        const y = centro.y + dy;
        if (!esSuelo(x, y)) {
          continue;
        }
        const clave = x + "," + y;
        if (!descubiertos.has(clave)) {
          descubiertos.add(clave);
          cambio = true;
        }
      }
    }
    if (cambio) {
      actualizarVisibilidadMarcadores();
      ultimoMinimapa = 0;
    }
  }

  /* ------------------------------------------------------------------ */
  /* PROMPT Y ACCIONES                                                 */
  /* ------------------------------------------------------------------ */

  function centroPuerta(puerta) {
    return {
      x: (puerta.x + puerta.w / 2) * CELDA,
      y: (puerta.y + puerta.h / 2) * CELDA,
    };
  }

  function centroProp(prop) {
    return { x: (prop.x + 0.5) * CELDA, y: (prop.y + 0.5) * CELDA };
  }

  function moxesSantuario() {
    if (!datosMapa || !Array.isArray(datosMapa.nodos)) {
      return [];
    }
    return datosMapa.nodos
      .map(function (nodo) {
        return nodo.mox;
      })
      .filter(Boolean);
  }

  function moxesAltarColocados() {
    return datosMapa && Array.isArray(datosMapa.moxesAltar)
      ? datosMapa.moxesAltar
      : [];
  }

  function moxesPendientesSantuario() {
    const obtenidos = datosMapa && Array.isArray(datosMapa.moxes) ? datosMapa.moxes : [];
    const colocados = moxesAltarColocados();
    return moxesSantuario().filter(function (mox) {
      return obtenidos.indexOf(mox.id) !== -1 && colocados.indexOf(mox.id) === -1;
    });
  }

  function hashTexto(texto) {
    let hash = 2166136261;
    const cadena = String(texto || "");
    for (let i = 0; i < cadena.length; i += 1) {
      hash ^= cadena.charCodeAt(i);
      hash = Math.imul(hash, 16777619);
    }
    return hash >>> 0;
  }

  const PROPS_LUZ = ["brasero", "candelabro", "antorcha", "vela"];
  const PROPS_BOTIN = [
    "barril", "cajas", "estanteria", "armario", "arcon", "sarcofago", "caldero",
    "jaula", "cama", "mesa_larga", "mesa_redonda", "mesa_rota", "libros",
    "huesos", "armas", "hongo", "planta", "raiz", "cristal", "altar", "fuente_agua",
  ];
  const PROPS_ESPECIALES = ["altar", "cristal", "fuente_agua", "arcon", "sarcofago"];
  const PROPS_LORE = [
    "columna", "arbol_1", "arbol_2", "arbol_3", "estatua", "gargola", "fuente_fuego", "espejo", "estandarte",
    "trono", "horno", "yunque", "silla", "banco", "escombros", "grieta", "pedestal",
  ];
  const NOMBRES_PROPS = {
    brasero: "Brasero",
    candelabro: "Candelabro",
    antorcha: "Antorcha de pared",
    vela: "Vela votiva",
    barril: "Barril sellado",
    cajas: "Cajas apiladas",
    estanteria: "Estantería",
    armario: "Armario",
    arcon: "Arcón",
    sarcofago: "Sarcófago",
    caldero: "Caldero",
    jaula: "Jaula",
    cama: "Lecho abandonado",
    mesa_larga: "Mesa larga",
    mesa_redonda: "Mesa redonda",
    mesa_rota: "Mesa rota",
    libros: "Libros polvorientos",
    huesos: "Restos óseos",
    armas: "Arsenal antiguo",
    hongo: "Hongos luminosos",
    planta: "Planta de sombra",
    raiz: "Raíz retorcida",
    cristal: "Cristal de maná",
    altar: "Altar de bendición",
    pedestal: "Pedestal antiguo",
    fuente_agua: "Fuente de agua",
    columna: "Columna antigua",
    arbol_1: "Árbol anciano",
    arbol_2: "Árbol retorcido",
    arbol_3: "Árbol de musgo",
    estatua: "Estatua velada",
    gargola: "Gárgola",
    fuente_fuego: "Fuente de fuego",
    espejo: "Espejo oscuro",
    estandarte: "Estandarte descolorido",
    estandarte_verde: "Estandarte verde",
    estandarte_blanco: "Estandarte blanco",
    estandarte_azul: "Estandarte azul",
    estandarte_rojo: "Estandarte rojo",
    estandarte_negro: "Estandarte azabache",
    trono: "Trono del guardián",
    horno: "Horno de forja",
    yunque: "Yunque",
    silla: "Silla coja",
    banco: "Banco gastado",
    escombros: "Escombros",
    grieta: "Grieta profunda",
  };
  const KICKER_PROPS = {
    brasero: "FUENTE DE LUZ",
    candelabro: "FUENTE DE LUZ",
    antorcha: "FUENTE DE LUZ",
    vela: "FUENTE DE LUZ",
    barril: "CONTENEDOR",
    cajas: "CONTENEDOR",
    estanteria: "ESTANTERÍA",
    armario: "ARMARIO",
    arcon: "ARCÓN",
    sarcofago: "SARCÓFAGO",
    caldero: "CALDERO",
    jaula: "JAULA",
    cama: "LECHO ABANDONADO",
    mesa_larga: "MESA",
    mesa_redonda: "MESA",
    mesa_rota: "MESA ROTA",
    libros: "BIBLIOTECA",
    huesos: "RESTOS",
    armas: "ARSENAL",
    hongo: "VEGETACIÓN",
    planta: "VEGETACIÓN",
    raiz: "RAÍZ",
    cristal: "CRISTAL",
    altar: "ALTAR DE BENDICIÓN",
    pedestal: "RELIQUIA ANTIGUA",
    fuente_agua: "FUENTE",
    columna: "ARQUITECTURA",
    estatua: "RELIQUIA ANTIGUA",
    gargola: "RELIQUIA ANTIGUA",
    fuente_fuego: "RELIQUIA ANTIGUA",
    espejo: "RELIQUIA ANTIGUA",
    estandarte: "RELIQUIA ANTIGUA",
    trono: "RELIQUIA ANTIGUA",
    horno: "FORJA ANTIGUA",
    yunque: "FORJA ANTIGUA",
    silla: "MOBILIARIO",
    banco: "MOBILIARIO",
    escombros: "DERRUMBE",
    grieta: "DERRUMBE",
  };
  const LORE_PROPS = {
    columna: "Una columna de piedra antigua sostiene el techo. Sus runas están gastadas por los siglos.",
    estatua: "Una estatua guarda el pasillo en silencio. Su mirada parece seguirte.",
    gargola: "Una gárgola acecha desde su pedestal. La piedra está fría, pero sus ojos brillan.",
    fuente_fuego: "Una fuente de fuego eterno. El calor no consume la piedra que la sostiene.",
    espejo: "El espejo devuelve un reflejo más cansado. Nada se mueve tras el cristal.",
    estandarte: "Un estandarte descolorido ondea sin viento. El emblema ya no se reconoce.",
    estandarte_verde: "Un estandarte verde marca el paso hacia el Foso Esmeralda.",
    estandarte_blanco: "Un estandarte blanco marca el paso hacia la Cámara de Perla.",
    estandarte_azul: "Un estandarte azul marca el paso hacia la Cripta Zafiro.",
    estandarte_rojo: "Un estandarte rojo marca el paso hacia la Forja Rubí.",
    estandarte_negro: "Un estandarte de azabache marca el paso hacia el Abismo de Azabache.",
    trono: "El trono del guardián caído. El polvo cubre su reposabrazos.",
    pedestal: "Un pedestal de piedra espera una ofrenda que nadie recuerda.",
    horno: "El horno aún respira. Las brasas no se han apagado en siglos.",
    yunque: "Un yunque marcado por incontables golpes. La forja fue abandonada hace mucho.",
    silla: "Una silla coja, cubierta de polvo.",
    banco: "Un banco de madera gastado por generaciones de viajeros.",
    escombros: "Escombros de una pared derrumbada. Nada útil entre las piedras.",
    grieta: "Una grieta profunda cruza el suelo. Un aire frío sube desde la oscuridad.",
  };

  function varianteProp(prop) {
    return prop.variante && ARTE_PROPS[prop.tipo + "_" + prop.variante]
      ? prop.tipo + "_" + prop.variante
      : null;
  }

  function nombreRegionMapa(regionId) {
    if (!regionId || regionId === "hub") {
      return Juego.Mazmorra.PALETAS.hub.nombre;
    }
    const region = (Juego.Mazmorra.REGIONES || []).find(function (candidata) {
      return candidata.id === regionId;
    });
    return region ? region.nombre : "La Mazmorra";
  }

  function tierRegion(regionId) {
    if (!regionId || regionId === "hub") {
      return 2;
    }
    const region = (Juego.Mazmorra.REGIONES || []).find(function (candidata) {
      return candidata.id === regionId;
    });
    return region ? region.tier || 1 : 1;
  }

  function recompensaDeProp(prop) {
    const semilla = hashTexto(prop.id || prop.tipo + ":" + prop.x + ":" + prop.y);
    const tier = tierRegion(prop.regionId);
    const especial = PROPS_ESPECIALES.indexOf(prop.tipo) !== -1;
    let experiencia = especial ? 2 + tier + (semilla % 2) : 1;
    let objetoId = null;
    let oro = 0;

    if (semilla % 7 === 0) {
      oro = 1 + tier + (semilla % 4);
    }
    if (prop.tipo === "altar") {
      if (semilla % 3 === 0) {
        objetoId = semilla % 2 === 0 ? "pocion-vida-plus" : "pocion-eter";
      }
    } else if (prop.tipo === "cristal") {
      if (semilla % 4 === 0) {
        objetoId = semilla % 3 === 0 ? "pocion-eter" : "pocion-mana";
      }
    } else if (prop.tipo === "fuente_agua") {
      if (semilla % 3 === 0) {
        objetoId = "pocion-vida";
      }
    } else if (prop.tipo === "arcon" || prop.tipo === "sarcofago") {
      if (semilla % 3 === 0) {
        objetoId = semilla % 4 === 0
          ? "pocion-vida-plus"
          : (semilla % 2 === 0 ? "pocion-vida" : "pocion-mana");
      }
      experiencia += 1;
    } else if (semilla % 8 === 0) {
      objetoId = semilla % 2 === 0 ? "pocion-vida" : "pocion-mana";
    }

    return {
      experiencia: experiencia,
      oro: oro,
      items: objetoId ? [{ id: objetoId, cantidad: 1 }] : [],
    };
  }

  function descripcionBotin(prop, yaRegistrado) {
    if (yaRegistrado) {
      return "Ya has registrado este lugar. No queda nada que llevarse.";
    }
    if (prop.tipo === "altar") {
      return "El altar aún conserva una bendición. Si lo tocas, una dádiva antigua se manifestará.";
    }
    if (prop.tipo === "hongo" || prop.tipo === "planta" || prop.tipo === "raiz") {
      return "Entre la vegetación palpitante encuentras algo que aún conserva poder.";
    }
    if (prop.tipo === "cristal") {
      return "El cristal zumba con maná atrapado. Puedes extraer una parte de su esencia.";
    }
    if (prop.tipo === "fuente_agua") {
      return "El agua está limpia y fría. Un trago devuelve el aliento.";
    }
    if (prop.tipo === "huesos" || prop.tipo === "sarcofago") {
      return "Entre los restos hay un objeto que los siglos no han consumido.";
    }
    if (prop.tipo === "armas") {
      return "Un arma vieja sigue guardando una gota de poder marcial.";
    }
    return "Rebuscas con cuidado entre el polvo y los restos acumulados.";
  }

  function infoInteraccionProp(prop) {
    if (!prop) {
      return null;
    }
    if (prop.tipo === "altar_moxes") {
      const total = moxesSantuario().length;
      const colocados = moxesAltarColocados();
      const pendientes = moxesPendientesSantuario();
      const completo = total > 0 && colocados.length >= total;
      const descripcion = completo
        ? "Los cinco Moxes ocupan sus huecos. El altar late con una luz antigua."
        : pendientes.length
          ? "El altar muestra cinco huecos. Hay " + pendientes.length +
            (pendientes.length === 1 ? " Mox listo" : " Moxes listos") +
            " para colocar."
          : colocados.length
            ? "Los huecos restantes esperan a los Moxes que a\u00FAn no has recuperado."
            : "Cinco huecos vac\u00EDos esperan los Moxes. Derrota a los guardianes y vuelve aqu\u00ED.";
      return {
        tipo: "altar_moxes",
        kicker: "ALTAR DE LOS MOXES",
        nombre: "Santuario de la Encrucijada",
        descripcion: descripcion,
        boton: completo
          ? "ALTAR COMPLETO"
          : pendientes.length
            ? "COLOCAR " + pendientes[0].nombre.replace(/^Mox\s+/i, "MOX ").toUpperCase()
            : "FALTAN MOXES",
        disabled: !pendientes.length,
        clave: "altar_moxes:" + colocados.length + ":" + pendientes.length,
      };
    }
    const yaRegistrado = Boolean(prop.buscado);
    if (PROPS_LUZ.indexOf(prop.tipo) !== -1) {
      const encendido = prop.encendido !== false;
      return {
        tipo: "luz",
        kicker: KICKER_PROPS[prop.tipo] || "FUENTE DE LUZ",
        nombre: NOMBRES_PROPS[prop.tipo] || "Luz antigua",
        descripcion: encendido
          ? "La llama ilumina la estancia. Puedes apagarla con un gesto."
          : "La mecha está apagada. Puedes volver a encenderla.",
        boton: encendido ? "APAGAR" : "ENCENDER",
        clave: "luz:" + (encendido ? "1" : "0"),
      };
    }
    if (PROPS_BOTIN.indexOf(prop.tipo) !== -1) {
      return {
        tipo: "botin",
        kicker: KICKER_PROPS[prop.tipo] || "CONTENEDOR",
        nombre: NOMBRES_PROPS[prop.tipo] || "Objeto antiguo",
        descripcion: descripcionBotin(prop, yaRegistrado),
        boton: yaRegistrado ? "EXAMINAR" : (prop.tipo === "altar" ? "RECIBIR BENDICIÓN" : "REGISTRAR"),
        yaRegistrado: yaRegistrado,
        recompensa: recompensaDeProp(prop),
        clave: "botin:" + (yaRegistrado ? "1" : "0"),
      };
    }
    if (PROPS_LORE.indexOf(prop.tipo) !== -1) {
      const variante = varianteProp(prop);
      return {
        tipo: "lore",
        kicker: KICKER_PROPS[prop.tipo] || "RELIQUIA ANTIGUA",
        nombre: (variante && NOMBRES_PROPS[variante]) || NOMBRES_PROPS[prop.tipo] || "Reliquia",
        descripcion: (variante && LORE_PROPS[variante]) || LORE_PROPS[prop.tipo] || "Un objeto antiguo, cubierto de polvo y silencio.",
        boton: "EXAMINAR",
        clave: "lore:0",
      };
    }
    return null;
  }

  function lootDeResumen(resumen) {
    const loot = [];
    if (Number(resumen.experienciaGanada) > 0) {
      loot.push({ texto: "+" + resumen.experienciaGanada + " XP", xp: true });
    }
    if (Number(resumen.oroGanado) > 0) {
      loot.push({ texto: "+" + resumen.oroGanado + " ORO", xp: false });
    }
    if (resumen.objetosGanados && resumen.objetosGanados.length) {
      resumen.objetosGanados.forEach(function (entrada) {
        const objeto = typeof Juego.obtenerObjeto === "function" ? Juego.obtenerObjeto(entrada.id) : null;
        loot.push({
          texto: "+" + (entrada.cantidad || 1) + " " + (objeto ? objeto.nombre : entrada.id),
          xp: false,
        });
      });
    } else {
      if (resumen.pocionesGanadas) {
        loot.push({ texto: "+" + resumen.pocionesGanadas + " Pócima Vida", xp: false });
      }
      if (resumen.pocionesManaGanadas) {
        loot.push({ texto: "+" + resumen.pocionesManaGanadas + " Poción Maná", xp: false });
      }
    }
    if (resumen.subioNivel) {
      loot.push({ texto: "NIVEL " + resumen.nivelEquipo, xp: true });
    }
    if (!loot.length) {
      loot.push({ texto: "SIN BOTÍN", xp: false });
    }
    return loot;
  }

  function abrirPanelObjeto(datos) {
    if (!refs.objectPanel) {
      return;
    }
    panelObjetoAbierto = true;
    ignorarCierrePanel = true;
    teclas.clear();
    objetivo = null;
    jugador.moviendo = false;
    refs.objectKicker.textContent = datos.kicker || "RELIQUIA";
    refs.objectTitle.textContent = datos.nombre || "Objeto antiguo";
    refs.objectText.textContent = datos.descripcion || "";
    refs.objectLoot.innerHTML = (datos.loot || []).map(function (entrada) {
      return '<span class="map-object-chip' + (entrada.xp ? " is-xp" : "") + '">' + esc(entrada.texto) + "</span>";
    }).join("");
    refs.objectPanel.classList.remove("is-hidden");
    if (refs.prompt) {
      refs.prompt.classList.add("is-hidden");
    }
  }

  function cerrarPanelObjeto() {
    panelObjetoAbierto = false;
    ignorarCierrePanel = false;
    if (refs.objectPanel) {
      refs.objectPanel.classList.add("is-hidden");
    }
    promptEstado = "";
    if (refs.viewport) {
      refs.viewport.focus({ preventScroll: true });
    }
  }

  function interactuarAltarMoxes(prop) {
    const info = infoInteraccionProp(prop);
    const pendientes = moxesPendientesSantuario();
    if (!pendientes.length) {
      sonido("click");
      abrirPanelObjeto({
        kicker: info ? info.kicker : "ALTAR DE LOS MOXES",
        nombre: info ? info.nombre : "Santuario de la Encrucijada",
        descripcion: info ? info.descripcion : "El altar espera los cinco Moxes.",
        loot: [],
      });
      return;
    }

    const resultado = Juego.Exploracion.colocarMoxEnAltar(pendientes[0].id);
    if (!resultado.ok) {
      aviso(resultado.motivo, "danger");
      sonido("click");
      return;
    }

    refrescarEstado();
    promptEstado = "";
    construirEquipo();
    actualizarHUD();
    actualizarJugador();
    actualizarPrompt();
    dibujarEscena(performance.now());
    dibujarMinimapa();

    const total = resultado.total;
    const colocados = resultado.colocados.length;
    const completo = colocados >= total;
    sonido(completo ? "victoria" : "arcano");
    abrirPanelObjeto({
      kicker: "ALTAR DE LOS MOXES",
      nombre: resultado.mox.nombre,
      descripcion: completo
        ? "El \u00FAltimo Mox encaja en su hueco. Los cinco colores despiertan a la vez y el altar queda completo."
        : "Colocas el " + resultado.mox.nombre + " en su hueco. La luz del altar se intensifica.",
      loot: [
        { texto: "MOX COLOCADO", xp: false },
        { texto: colocados + " / " + total + " HUECOS", xp: true },
      ],
    });
  }

  function interactuarProp(prop) {
    if (prop && prop.tipo === "altar_moxes") {
      interactuarAltarMoxes(prop);
      return;
    }
    const info = infoInteraccionProp(prop);
    if (!info) {
      return;
    }
    if (info.tipo === "luz") {
      const encendido = prop.encendido === false;
      prop.encendido = encendido;
      if (prop.luz) {
        prop.luz.fuerza = encendido ? (prop.luz.fuerzaBase || 0.5) : 0;
      }
      sonido(encendido ? "click" : "puerta");
      const nuevo = infoInteraccionProp(prop);
      abrirPanelObjeto({
        kicker: nuevo.kicker,
        nombre: nuevo.nombre,
        descripcion: encendido
          ? "La llama prende de nuevo y la luz danza sobre la piedra."
          : "Soplas la llama. La estancia queda un poco más a oscuras.",
        loot: [],
      });
      dibujarEscena(performance.now());
      return;
    }

    if (info.tipo === "botin" && !prop.buscado) {
      prop.buscado = true;
      Juego.Exploracion.registrarProp(prop.id);
      const resumen = Juego.Exploracion.otorgarRecompensa(info.recompensa);
      sonido("tesoro");
      abrirPanelObjeto({
        kicker: info.kicker,
        nombre: info.nombre,
        descripcion: "Registras el hallazgo en tu diario de exploración.",
        loot: lootDeResumen(resumen),
      });
      refrescarEstado();
      construirEquipo();
      actualizarHUD();
      actualizarJugador();
      dibujarEscena(performance.now());
      dibujarMinimapa();
      return;
    }

    sonido("click");
    abrirPanelObjeto({
      kicker: info.kicker,
      nombre: info.nombre,
      descripcion: info.descripcion,
      loot: [],
    });
  }


  function interactuableCercano() {
    if (!mundo) {
      return null;
    }
    const candidatos = [];
    nodosMapa.forEach(function (nodo) {
      candidatos.push({ tipo: "nodo", item: nodo, punto: nodo.punto, radio: RADIO_AVISO });
    });
    encuentros.forEach(function (encuentro) {
      if (!encuentro.resuelto) {
        candidatos.push({
          tipo: "encuentro",
          item: encuentro,
          punto: { x: (encuentro.x + 0.5) * CELDA, y: (encuentro.y + 0.5) * CELDA },
          radio: RADIO_INTERACCION,
        });
      }
    });
    mundo.props.forEach(function (prop) {
      const centro = centroProp(prop);
      if (distancia(jugador, centro) > RADIO_AVISO) {
        return;
      }
      const info = infoInteraccionProp(prop);
      if (!info) {
        return;
      }
      candidatos.push({
        tipo: "prop",
        item: prop,
        info: info,
        punto: centro,
        radio: info.tipo === "luz" ? 68 : RADIO_INTERACCION,
      });
    });
    cofres.forEach(function (cofre) {
      if (!cofre.abierto) {
        candidatos.push({
          tipo: "cofre",
          item: cofre,
          punto: { x: (cofre.x + 0.5) * CELDA, y: (cofre.y + 0.5) * CELDA },
          radio: RADIO_INTERACCION,
        });
      }
    });
    puertas.forEach(function (puerta) {
      if (!puerta.abierta) {
        candidatos.push({
          tipo: "puerta",
          item: puerta,
          punto: centroPuerta(puerta),
          radio: RADIO_PUERTA,
        });
      }
    });

    let cercano = null;
    candidatos.forEach(function (candidato) {
      const d = distancia(jugador, candidato.punto);
      if (d <= candidato.radio && (!cercano || d < cercano.distancia)) {
        cercano = Object.assign({}, candidato, { distancia: d });
      }
    });
    return cercano;
  }

  function actualizarPrompt() {
    if (!corriendo || entrando) {
      return;
    }
    if (llegadaTorbellino.activa) {
      if (promptEstado !== "llegada") {
        promptEstado = "llegada";
        nodoCercanoId = null;
        refs.prompt.classList.add("is-hidden");
      }
      return;
    }
    if (panelObjetoAbierto) {
      if (promptEstado !== "panel") {
        promptEstado = "panel";
        refs.prompt.classList.add("is-hidden");
      }
      return;
    }
    const cercano = interactuableCercano();
    if (!cercano || cercano.tipo === "prop" || cercano.tipo === "encuentro") {
      if (promptEstado !== "lejos") {
        promptEstado = "lejos";
        nodoCercanoId = null;
        refs.prompt.classList.add("is-hidden");
        const region = regionEn(jugador.x, jugador.y);
        if (region) {
          refs.minimapSector.textContent = region.nombre.toUpperCase();
        }
      }
      return;
    }

    const item = cercano.item;
    const clave =
      cercano.tipo + ":" + item.id + ":" +
      (cercano.tipo === "nodo"
        ? item.estado
        : cercano.tipo === "cofre"
          ? item.tipo
          : cercano.tipo === "puerta"
            ? (item.abierta ? "abierta" : item.locked ? "sellada" : "cerrada")
            : cercano.tipo === "prop"
              ? (cercano.info ? cercano.info.clave : "prop")
              : "activo");

    nodoCercanoId = item.id;
    const region = regionEn(jugador.x, jugador.y);
    refs.minimapSector.textContent =
      cercano.tipo === "nodo"
        ? item.regionNombre.toUpperCase()
        : cercano.tipo === "cofre"
          ? item.regionNombre.toUpperCase()
            : cercano.tipo === "puerta"
              ? (region ? region.nombre.toUpperCase() : "PUERTA ANTIGUA")
              : (region ? region.nombre.toUpperCase() : "MAZMORRA");

    if (promptEstado === clave) {
      return;
    }
    promptEstado = clave;
    refs.prompt.classList.remove("is-hidden");

    if (cercano.tipo === "nodo") {
      refs.promptKicker.textContent = item.completado
        ? "MOX RECLAMADO"
        : "GUARDIÁN DEL MOX";
      refs.promptTitle.textContent = item.nombre;
      refs.promptSub.textContent = item.completado
        ? "El Mox de esta región ya te pertenece."
        : "JEFE: " + item.jefeNombre.toUpperCase() + " · " +
          item.enemigos.length + " CRIATURAS";
      if (item.completado) {
        refs.promptEnter.textContent = "MOX OBTENIDO";
        refs.promptEnter.disabled = true;
        refs.promptEnter.classList.remove("is-gold");
        refs.promptEnter.classList.add("is-quiet");
      } else {
        refs.promptEnter.textContent = "DESAFIAR · E";
        refs.promptEnter.disabled = false;
        refs.promptEnter.classList.remove("is-quiet");
        refs.promptEnter.classList.add("is-gold");
      }
      return;
    }

    if (cercano.tipo === "prop") {
      const info = cercano.info || infoInteraccionProp(item);
      if (!info) {
        return;
      }
      refs.promptKicker.textContent = info.kicker;
      refs.promptTitle.textContent = info.nombre;
      refs.promptSub.textContent = info.descripcion;
      refs.promptEnter.textContent = info.boton + " · E";
      refs.promptEnter.disabled = Boolean(info.disabled);
      if (info.disabled) {
        refs.promptEnter.textContent = info.boton;
        refs.promptEnter.classList.add("is-quiet");
        refs.promptEnter.classList.remove("is-gold");
      } else {
        refs.promptEnter.classList.remove("is-quiet");
        refs.promptEnter.classList.add("is-gold");
      }
      return;
    }

    if (cercano.tipo === "cofre") {
      if (item.tipo === "llave") {
        refs.promptKicker.textContent = "RELIQUIA DE REGIÓN";
        refs.promptTitle.textContent = item.nombre;
        refs.promptSub.textContent =
          "Abre el sello del jefe de " + item.regionNombre + ".";
      } else if (item.tipo === "especial") {
        refs.promptKicker.textContent = "C\u00C1MARA SECRETA";
        refs.promptTitle.textContent = "Reliquia oculta";
        refs.promptSub.textContent =
          "Un objeto especial y una poci\u00F3n aguardan en este cofre.";
      } else {
        refs.promptKicker.textContent = "COFRE ANTIGUO";
        refs.promptTitle.textContent = "Cofre sellado";
        refs.promptSub.textContent =
          "Una recompensa espera entre runas polvorientas.";
      }
      refs.promptEnter.textContent = item.tipo === "llave" ? "RECOGER LLAVE · E" : "ABRIR · E";
      refs.promptEnter.disabled = false;
      refs.promptEnter.classList.remove("is-quiet");
      refs.promptEnter.classList.add("is-gold");
      return;
    }

    if (cercano.tipo === "puerta") {
      if (item.condicion) {
        const estadoCondicion = Juego.Exploracion.cumpleCondicion(item.condicion);
        refs.promptKicker.textContent = "SELLO DE PRUEBA";
        refs.promptTitle.textContent = "Cámara secreta";
        refs.promptSub.textContent = estadoCondicion.ok
          ? "El sello se ha debilitado. Puedes abrirlo."
          : descripcionCondicionPuerta(item);
        if (!estadoCondicion.ok) {
          refs.promptEnter.textContent = "BLOQUEADO";
          refs.promptEnter.disabled = true;
          refs.promptEnter.classList.remove("is-gold");
          refs.promptEnter.classList.add("is-quiet");
        } else {
          refs.promptEnter.textContent = "ABRIR · E";
          refs.promptEnter.disabled = false;
          refs.promptEnter.classList.remove("is-quiet");
          refs.promptEnter.classList.add("is-gold");
        }
        return;
      }
      const llave = Juego.Mazmorra.llaveDeRegion(item.regionId);
      const tiene = Boolean(llave && Juego.Exploracion.tieneLlave(llave.id));
      refs.promptKicker.textContent = item.locked ? "SELLO DE REGIÓN" : "PUERTA ANTIGUA";
      refs.promptTitle.textContent = item.locked
        ? "Sello del guardián"
        : "Puerta de la mazmorra";
      refs.promptSub.textContent = item.locked
        ? (llave
            ? (tiene
                ? "La " + llave.nombre + " encaja en el sello."
                : "Requiere la " + llave.nombre + ".")
            : "Una cerradura antigua bloquea el paso.")
        : "Madera reforzada con hierro. Se abre con un empujón.";
      if (item.locked && !tiene) {
        refs.promptEnter.textContent = "SELLADO";
        refs.promptEnter.disabled = true;
        refs.promptEnter.classList.remove("is-gold");
        refs.promptEnter.classList.add("is-quiet");
      } else {
        refs.promptEnter.textContent = item.locked ? "ABRIR CON LLAVE · E" : "ABRIR · E";
        refs.promptEnter.disabled = false;
        refs.promptEnter.classList.remove("is-quiet");
        refs.promptEnter.classList.add("is-gold");
      }
      return;
    }
  }

  function refrescarEstado() {
    datosMapa = Juego.Exploracion.obtenerEstado();
    mundo = Juego.Mazmorra.construir(datosMapa);
    CELDA = mundo.celda;
    construirColisionadoresProps();
    cofres = mundo.cofres;
    encuentros = mundo.encuentros;
    encuentros.forEach(function (encuentro) {
      encuentro.casaX = encuentro.x;
      encuentro.casaY = encuentro.y;
      encuentro.caza = false;
      encuentro.radioDeteccion = radioDeteccionDe(encuentro);
      encuentro.velocidadCaza = velocidadCazaDe(encuentro);
    });
    puertas = mundo.puertas;

    refs.world.style.width = anchoMundo() + "px";
    refs.world.style.height = altoMundo() + "px";
    refs.world.style.setProperty("--mox-color", "#d7ad55");
  }

  function intentarEntrar(nodo) {
    if (!nodo || entrando) {
      return;
    }
    if (nodo.completado) {
      aviso("El Mox de esta región ya te pertenece.", "danger");
      sonido("click");
      return;
    }

    const salida = Juego.Exploracion.entrarNodo(nodo.id);
    if (!salida.ok) {
      aviso(salida.motivo, "danger");
      sonido("click");
      return;
    }

    encuentroActivo = null;
    entrando = true;
    objetivo = null;
    teclas.clear();
    jugador.moviendo = false;
    refs.transitionTitle.textContent = "GUARDIÁN DEL MOX";
    refs.transitionText.textContent =
      nodo.nombre + " · " + nodo.jefeNombre + " · " +
      (nodo.enemigos.length || 0) + " criaturas";
    refs.transition.classList.remove("is-hidden");
    sonido("encuentro");

    window.setTimeout(function () {
      if (typeof manejadorEncuentro === "function") {
        manejadorEncuentro(salida);
      }
    }, 780);
  }

  function textoRecompensa(resumen) {
    const partes = [];
    if (Number(resumen.experienciaGanada) > 0) {
      partes.push("+" + resumen.experienciaGanada + " XP");
    }
    if (Number(resumen.oroGanado) > 0) {
      partes.push("+" + resumen.oroGanado + " ORO");
    }
    if (resumen.objetosGanados && resumen.objetosGanados.length) {
      (resumen.objetosGanados || []).forEach(function (entrada) {
        const objeto = typeof Juego.obtenerObjeto === "function" ? Juego.obtenerObjeto(entrada.id) : null;
        const nombre = objeto ? objeto.nombre : entrada.id;
        partes.push("+" + (entrada.cantidad || 1) + " " + nombre);
      });
    } else {
      if (resumen.pocionesGanadas) {
        partes.push("+" + resumen.pocionesGanadas + " PÓCIMA");
      }
      if (resumen.pocionesManaGanadas) {
        partes.push("+" + resumen.pocionesManaGanadas + " MANÁ");
      }
    }
    return partes.join(" · ");
  }

  function animarAperturaCofre(cofre) {
    if (!refs.chests || !cofre) {
      return;
    }
    const boton = refs.chests.querySelector('[data-cofre="' + cofre.id + '"]');
    if (!boton) {
      return;
    }
    boton.classList.add("is-opening");
    const aura = document.createElement("span");
    aura.className = "chest-burst";
    boton.appendChild(aura);
    window.setTimeout(function () {
      boton.classList.add("is-open");
      if (aura.parentNode) {
        aura.parentNode.removeChild(aura);
      }
    }, 360);
  }

  function abrirCofre(cofre) {
    if (!cofre || cofre.abierto || entrando) {
      return;
    }
    cofre.abierto = true;
    objetivo = null;
    promptEstado = "";
    Juego.Exploracion.registrarCofre(cofre.id);
    animarAperturaCofre(cofre);

    if (cofre.tipo === "llave") {
      Juego.Exploracion.registrarLlave(cofre.llaveId);
      const recompensa = Object.assign({}, cofre.recompensa || {}, { experiencia: 0, items: cofre.items || [] });
      const resumen = Juego.Exploracion.otorgarRecompensa(recompensa);
      aviso(
        "LLAVE CONSEGUIDA: " + cofre.nombre + " · " + textoRecompensa(resumen) +
        ". El sello de " + cofre.regionNombre + " puede abrirse.",
        "magic"
      );
      sonido("tesoro");
    } else {
      const recompensa = Object.assign({}, cofre.recompensa || {}, { experiencia: 0, items: cofre.items || [] });
      const resumen = Juego.Exploracion.otorgarRecompensa(recompensa);
      const etiqueta = cofre.tipo === "especial" ? "OBJETO ESPECIAL" : "TESORO";
      aviso(etiqueta + ": " + textoRecompensa(resumen), "info");
      if (resumen.subioNivel) {
        aviso("El equipo alcanza el nivel " + resumen.nivelEquipo + ".", "info");
      }
      sonido("tesoro");
    }

    refrescarEstado();
    window.setTimeout(function () {
      construirMarcadores();
      actualizarJugador();
      actualizarPrompt();
      dibujarEscena(performance.now());
      dibujarMinimapa();
    }, 560);
    construirEquipo();
    actualizarHUD();
    actualizarJugador();
    actualizarPrompt();
  }

  function descripcionCondicionPuerta(puerta) {
    const condicion = puerta.condicion;
    if (!condicion) {
      return "El sello no cede.";
    }
    const estado = Juego.Exploracion.cumpleCondicion(condicion);
    if (condicion.tipo === "encuentros") {
      return (
        "El sello exige limpiar la sala: " +
        Math.min(estado.actual, estado.requerido) + " / " + estado.requerido +
        " emboscadas derrotadas."
      );
    }
    if (condicion.tipo === "moxes") {
      return "El sello exige " + estado.requerido + " Moxes.";
    }
    return "El sello no cede.";
  }

  function abrirPuerta(puerta) {
    if (!puerta || puerta.abierta || entrando) {
      return;
    }
    if (puerta.locked) {
      if (puerta.condicion) {
        const estadoCondicion = Juego.Exploracion.cumpleCondicion(puerta.condicion);
        if (!estadoCondicion.ok) {
          aviso(descripcionCondicionPuerta(puerta), "danger");
          sonido("click");
          return;
        }
        aviso("El sello reconoce tu victoria y se desvanece.", "magic");
      } else {
        const llave = Juego.Mazmorra.llaveDeRegion(puerta.regionId);
        if (!llave || !Juego.Exploracion.tieneLlave(llave.id)) {
          aviso(
            llave
              ? "El sello exige la " + llave.nombre + ". Búscala en esta región."
              : "El sello no cede.",
            "danger"
          );
          sonido("click");
          return;
        }
        aviso("La " + llave.nombre + " gira en el sello. La cámara del jefe se abre.", "magic");
      }
    } else {
      aviso("La puerta se abre con un chirrido de goznes viejos.", "info");
    }
    puerta.abierta = true;
    objetivo = null;
    promptEstado = "";
    Juego.Exploracion.registrarPuerta(puerta.id);
    sonido("puerta");
    actualizarPrompt();
    dibujarEscena(performance.now());
  }

  function iniciarEncuentro(encuentro) {
    if (!encuentro || encuentro.resuelto || entrando) {
      return;
    }
    const config = Juego.Exploracion.configuracionCombate();
    const salida = {
      ok: true,
      tipo: "aleatorio",
      nodo: {
        id: encuentro.id,
        nombre: encuentro.nombre,
        piso: "EMBOSCADA",
        jefeNombre: encuentro.nombre,
        enemigos: encuentro.enemigos,
        regionId: encuentro.regionId || null,
      },
      idsHeroes: Juego.Exploracion.idsEquipo(),
      enemigos: encuentro.enemigos,
      config: config,
      encuentroId: encuentro.id,
      fase: encuentro.fase || 0,
      recompensa: encuentro.recompensa,
      encuentro: encuentro,
      regionId: encuentro.regionId || null,
    };

    encuentroActivo = encuentro;
    entrando = true;
    objetivo = null;
    teclas.clear();
    jugador.moviendo = false;
    refs.transitionTitle.textContent = "EMBOSCADA";
    refs.transitionText.textContent =
      encuentro.nombre + " · " + encuentro.enemigos.length + " criaturas";
    refs.transition.classList.remove("is-hidden");
    sonido("encuentro");

    window.setTimeout(function () {
      if (typeof manejadorEncuentro === "function") {
        manejadorEncuentro(salida);
      }
    }, 780);
  }

  function interactuarCercano() {
    if (llegadaTorbellino.activa) {
      return;
    }
    const cercano = interactuableCercano();
    if (!cercano) {
      aviso("No hay nada lo bastante cerca.", "danger");
      return;
    }
    if (cercano.tipo === "nodo") {
      intentarEntrar(cercano.item);
    } else if (cercano.tipo === "cofre") {
      abrirCofre(cercano.item);
    } else if (cercano.tipo === "prop") {
      interactuarProp(cercano.item);
    } else if (cercano.tipo === "puerta") {
      abrirPuerta(cercano.item);
    } else {
      iniciarEncuentro(cercano.item);
    }
  }

  function propBajoPunto(prop, mx, my) {
    const centro = centroProp(prop);
    const arte = arteDeProp(prop);
    const ancho = arte ? arte.maxW : 40;
    const alto = arte ? arte.maxH : 44;
    const mitad = Math.max(18, ancho * 0.58);
    return (
      Math.abs(mx - centro.x) <= mitad &&
      my >= centro.y - alto - 10 &&
      my <= centro.y + 20
    );
  }

  function interactuarEnPunto(mx, my) {
    if (!mundo) {
      return false;
    }
    let mejor = null;
    mundo.props.forEach(function (prop) {
      if (!propBajoPunto(prop, mx, my)) {
        return;
      }
      const info = infoInteraccionProp(prop);
      if (!info) {
        return;
      }
      const centro = centroProp(prop);
      const d = Math.hypot(mx - centro.x, my - centro.y);
      if (!mejor || d < mejor.distancia) {
        mejor = { tipo: "prop", item: prop, info: info, distancia: d };
      }
    });
    cofres.forEach(function (cofre) {
      if (cofre.abierto) {
        return;
      }
      const centro = { x: (cofre.x + 0.5) * CELDA, y: (cofre.y + 0.5) * CELDA };
      const d = Math.hypot(mx - centro.x, my - centro.y);
      if (d <= 30 && (!mejor || d < mejor.distancia)) {
        mejor = { tipo: "cofre", item: cofre, distancia: d };
      }
    });
    puertas.forEach(function (puerta) {
      if (puerta.abierta) {
        return;
      }
      const x0 = puerta.x * CELDA - 10;
      const y0 = puerta.y * CELDA - 10;
      const x1 = (puerta.x + puerta.w) * CELDA + 10;
      const y1 = (puerta.y + puerta.h) * CELDA + 10;
      if (mx < x0 || mx > x1 || my < y0 || my > y1) {
        return;
      }
      const centro = centroPuerta(puerta);
      const d = Math.hypot(mx - centro.x, my - centro.y);
      if (!mejor || d < mejor.distancia) {
        mejor = { tipo: "puerta", item: puerta, distancia: d };
      }
    });

    if (!mejor) {
      return false;
    }
    if (mejor.tipo === "prop") {
      const prop = mejor.item;
      const centro = centroProp(prop);
      const radio = mejor.info.tipo === "luz" ? 68 : RADIO_INTERACCION;
      if (distancia(jugador, centro) <= radio) {
        interactuarProp(prop);
      } else {
        objetivo = {
          x: centro.x,
          y: centro.y,
          tipo: "prop",
          id: prop.id,
          entrar: true,
        };
        sonido("click");
      }
      return true;
    }
    if (mejor.tipo === "cofre") {
      const cofre = mejor.item;
      const centro = { x: (cofre.x + 0.5) * CELDA, y: (cofre.y + 0.5) * CELDA };
      if (distancia(jugador, centro) <= RADIO_INTERACCION) {
        abrirCofre(cofre);
      } else {
        caminarHaciaInteractuable("cofre", cofre);
      }
      return true;
    }
    if (mejor.tipo === "puerta") {
      const puerta = mejor.item;
      const centro = centroPuerta(puerta);
      if (distancia(jugador, centro) <= RADIO_PUERTA) {
        abrirPuerta(puerta);
      } else {
        objetivo = {
          x: centro.x,
          y: centro.y,
          tipo: "puerta",
          id: puerta.id,
          entrar: true,
        };
        sonido("click");
      }
      return true;
    }
    return false;
  }

  function caminarHaciaInteractuable(tipo, item) {
    if (llegadaTorbellino.activa) {
      return;
    }
    const punto = tipo === "nodo"
      ? item.punto
      : { x: (item.x + 0.5) * CELDA, y: (item.y + 0.5) * CELDA };
    objetivo = {
      x: punto.x,
      y: punto.y,
      tipo: tipo,
      id: item.id,
      entrar: tipo === "nodo" ? !item.completado : true,
    };
    sonido("click");
  }

  function caminarHacia(x, y) {
    if (llegadaTorbellino.activa) {
      return;
    }
    objetivo = {
      x: limitar(x, 60, anchoMundo() - 60),
      y: limitar(y, 60, altoMundo() - 60),
      tipo: null,
      id: null,
      entrar: false,
    };
  }

  /* ------------------------------------------------------------------ */
  /* DIBUJO DEL ESCENARIO                                              */
  /* ------------------------------------------------------------------ */

  function texturaDe(capa, regionId, variante) {
    const lista = imagenesTextura[capa] && imagenesTextura[capa][regionId || "hub"];
    const imagen = lista && lista[variante];
    if (imagen && imagen.complete && imagen.naturalWidth > 0) {
      return imagen;
    }
    return null;
  }

  function dibujarSuelo(sx, sy, cx, cy, paleta) {
    const regionId = (paleta && paleta.id) || "hub";
    const semilla = (cx * 92821 + cy * 68917) >>> 0;
    const textura = texturaDe("suelo", regionId, semilla % 2);
    if (textura) {
      ctx.drawImage(textura, sx, sy, CELDA, CELDA);
      ctx.fillStyle = hexRgba(paleta.acento, semilla % 5 === 0 ? 0.055 : 0.025);
      ctx.fillRect(sx, sy, CELDA, CELDA);
    } else {
      ctx.fillStyle = (cx + cy) % 2 === 0 ? paleta.suelo : paleta.sueloAlt;
      ctx.fillRect(sx, sy, CELDA, CELDA);
      ctx.strokeStyle = paleta.junta;
      ctx.lineWidth = 1;
      ctx.strokeRect(sx + 0.5, sy + 0.5, CELDA - 1, CELDA - 1);
      ctx.fillStyle = paleta.mota;
      ctx.globalAlpha = 0.42;
      for (let i = 0; i <= semilla % 3; i += 1) {
        const ox = ((semilla >> (i * 3)) % (CELDA - 8)) + 4;
        const oy = ((semilla >> (i * 5 + 2)) % (CELDA - 8)) + 4;
        ctx.fillRect(sx + ox, sy + oy, 2, 2);
      }
      ctx.globalAlpha = 1;
    }

    if (!esSuelo(cx, cy - 1)) {
      const gradiente = ctx.createLinearGradient(sx, sy, sx, sy + 16);
      gradiente.addColorStop(0, "rgba(0,0,0,0.46)");
      gradiente.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradiente;
      ctx.fillRect(sx, sy, CELDA, 16);
    }
    if (!esSuelo(cx - 1, cy)) {
      const gradiente = ctx.createLinearGradient(sx, sy, sx + 12, sy);
      gradiente.addColorStop(0, "rgba(0,0,0,0.3)");
      gradiente.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradiente;
      ctx.fillRect(sx, sy, 12, CELDA);
    }
    if (!esSuelo(cx, cy + 1)) {
      const gradiente = ctx.createLinearGradient(sx, sy + CELDA, sx, sy + CELDA - 9);
      gradiente.addColorStop(0, "rgba(0,0,0,0.3)");
      gradiente.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = gradiente;
      ctx.fillRect(sx, sy + CELDA - 9, CELDA, 9);
    }
  }

  function mascaraPared(cx, cy) {
    let mascara = 0;
    if (esSuelo(cx, cy - 1)) {
      mascara |= 1;
    }
    if (esSuelo(cx + 1, cy)) {
      mascara |= 2;
    }
    if (esSuelo(cx, cy + 1)) {
      mascara |= 4;
    }
    if (esSuelo(cx - 1, cy)) {
      mascara |= 8;
    }
    if (esSuelo(cx - 1, cy - 1)) {
      mascara |= 16;
    }
    if (esSuelo(cx + 1, cy - 1)) {
      mascara |= 32;
    }
    if (esSuelo(cx + 1, cy + 1)) {
      mascara |= 64;
    }
    if (esSuelo(cx - 1, cy + 1)) {
      mascara |= 128;
    }
    return mascara;
  }

  function pintarBaseMuro(g, paleta, textura) {
    g.fillStyle = paleta.pared;
    g.fillRect(0, 0, CELDA, CELDA);
    if (textura) {
      g.globalAlpha = 0.95;
      g.drawImage(textura, 0, 0, CELDA, CELDA);
      g.globalAlpha = 1;
    } else {
      g.strokeStyle = "rgba(0,0,0,0.26)";
      g.lineWidth = 1;
      for (let i = 1; i < 3; i += 1) {
        const y = (CELDA / 3) * i;
        g.beginPath();
        g.moveTo(0, y + 0.5);
        g.lineTo(CELDA, y + 0.5);
        g.stroke();
      }
    }
  }

  function pintarMuroEnTile(g, paleta, mascara, textura) {
    pintarBaseMuro(g, paleta, textura);
    g.fillStyle = "rgba(3, 5, 10, 0.11)";
    g.fillRect(0, 0, CELDA, CELDA);

    const norte = Boolean(mascara & 1);
    const este = Boolean(mascara & 2);
    const sur = Boolean(mascara & 4);
    const oeste = Boolean(mascara & 8);
    const vertical = oeste || este;
    const horizontal = norte || sur;
    const medio = CELDA / 2;

    if (vertical && !horizontal) {
      g.fillStyle = "rgba(255, 255, 255, 0.055)";
      g.fillRect(medio - 7, 0, 14, CELDA);
      g.strokeStyle = "rgba(0, 0, 0, 0.23)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(medio - 7.5, 0);
      g.lineTo(medio - 7.5, CELDA);
      g.moveTo(medio + 6.5, 0);
      g.lineTo(medio + 6.5, CELDA);
      g.stroke();
      g.strokeStyle = "rgba(0, 0, 0, 0.12)";
      g.beginPath();
      for (let y = 12; y < CELDA; y += 12) {
        g.moveTo(medio - 7, y + 0.5);
        g.lineTo(medio + 7, y + 0.5);
      }
      g.stroke();
    } else if (horizontal && !vertical) {
      g.fillStyle = "rgba(255, 255, 255, 0.045)";
      g.fillRect(0, medio - 7, CELDA, 14);
      g.strokeStyle = "rgba(0, 0, 0, 0.22)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, medio - 7.5);
      g.lineTo(CELDA, medio - 7.5);
      g.moveTo(0, medio + 6.5);
      g.lineTo(CELDA, medio + 6.5);
      g.stroke();
      g.strokeStyle = "rgba(0, 0, 0, 0.12)";
      g.beginPath();
      for (let x = 12; x < CELDA; x += 12) {
        g.moveTo(x + 0.5, medio - 7);
        g.lineTo(x + 0.5, medio + 7);
      }
      g.stroke();
    }

    if (norte) {
      const luz = g.createLinearGradient(0, 0, 0, 10);
      luz.addColorStop(0, hexRgba(paleta.paredLuz, 0.92));
      luz.addColorStop(0.55, hexRgba(paleta.paredLuz, 0.3));
      luz.addColorStop(1, "rgba(255, 255, 255, 0)");
      g.fillStyle = luz;
      g.fillRect(0, 0, CELDA, 10);
      g.fillStyle = "rgba(0, 0, 0, 0.3)";
      g.fillRect(0, 9, CELDA, 1);
    }

    if (sur) {
      const sombra = g.createLinearGradient(0, 33, 0, CELDA);
      sombra.addColorStop(0, "rgba(0, 0, 0, 0.04)");
      sombra.addColorStop(0.35, "rgba(0, 0, 0, 0.42)");
      sombra.addColorStop(1, hexRgba(paleta.paredSombra, 0.95));
      g.fillStyle = sombra;
      g.fillRect(0, 33, CELDA, CELDA - 33);
      g.fillStyle = "rgba(255, 255, 255, 0.07)";
      g.fillRect(0, 32, CELDA, 1);
      g.strokeStyle = "rgba(0, 0, 0, 0.24)";
      g.lineWidth = 1;
      g.beginPath();
      g.moveTo(0, 39.5);
      g.lineTo(CELDA, 39.5);
      g.moveTo(0, 45.5);
      g.lineTo(CELDA, 45.5);
      g.moveTo(16.5, 39.5);
      g.lineTo(16.5, 45.5);
      g.moveTo(32.5, 45.5);
      g.lineTo(32.5, CELDA);
      g.stroke();
    }

    if (oeste) {
      const luz = g.createLinearGradient(0, 0, 12, 0);
      luz.addColorStop(0, "rgba(255, 255, 255, 0.19)");
      luz.addColorStop(1, "rgba(255, 255, 255, 0)");
      g.fillStyle = luz;
      g.fillRect(0, 0, 12, CELDA);
      g.fillStyle = "rgba(0, 0, 0, 0.16)";
      g.fillRect(11, 0, 1, CELDA);
    }
    if (este) {
      const borde = g.createLinearGradient(CELDA - 12, 0, CELDA, 0);
      borde.addColorStop(0, "rgba(0, 0, 0, 0)");
      borde.addColorStop(1, "rgba(0, 0, 0, 0.5)");
      g.fillStyle = borde;
      g.fillRect(CELDA - 12, 0, 12, CELDA);
      g.fillStyle = "rgba(0, 0, 0, 0.55)";
      g.fillRect(CELDA - 2, 0, 2, CELDA);
      g.fillStyle = "rgba(255, 255, 255, 0.055)";
      g.fillRect(CELDA - 13, 0, 1, CELDA);
    }

    const esquina = 14;
    function capaEsquina(puntos, alfa) {
      g.beginPath();
      g.moveTo(puntos[0], puntos[1]);
      g.lineTo(puntos[2], puntos[3]);
      g.lineTo(puntos[4], puntos[5]);
      g.closePath();
      g.fillStyle = "rgba(255, 255, 255, " + alfa + ")";
      g.fill();
      g.strokeStyle = "rgba(0, 0, 0, 0.42)";
      g.lineWidth = 1;
      g.stroke();
    }

    if (norte && oeste) {
      capaEsquina([0, 0, esquina, 0, 0, esquina], 0.14);
    }
    if (norte && este) {
      capaEsquina([CELDA, 0, CELDA - esquina, 0, CELDA, esquina], 0.07);
    }
    if (sur && oeste) {
      capaEsquina([0, CELDA, 0, CELDA - esquina, esquina, CELDA], 0.09);
    }
    if (sur && este) {
      capaEsquina([CELDA, CELDA, CELDA, CELDA - esquina, CELDA - esquina, CELDA], 0.05);
    }

    const diagonal = 15;
    function capaDiagonal(puntos) {
      g.beginPath();
      g.moveTo(puntos[0], puntos[1]);
      g.lineTo(puntos[2], puntos[3]);
      g.lineTo(puntos[4], puntos[5]);
      g.closePath();
      g.fillStyle = "rgba(0, 0, 0, 0.3)";
      g.fill();
      g.strokeStyle = "rgba(255, 255, 255, 0.12)";
      g.lineWidth = 1;
      g.stroke();
    }

    if (mascara & 16) {
      capaDiagonal([0, 0, diagonal, 0, 0, diagonal]);
    }
    if (mascara & 32) {
      capaDiagonal([CELDA, 0, CELDA - diagonal, 0, CELDA, diagonal]);
    }
    if (mascara & 64) {
      capaDiagonal([CELDA, CELDA, CELDA - diagonal, CELDA, CELDA, CELDA - diagonal]);
    }
    if (mascara & 128) {
      capaDiagonal([0, CELDA, 0, CELDA - diagonal, diagonal, CELDA]);
    }

    g.strokeStyle = "rgba(0, 0, 0, 0.36)";
    g.lineWidth = 1;
    g.beginPath();
    if (norte) {
      g.moveTo(0, 0.5);
      g.lineTo(CELDA, 0.5);
    }
    if (sur) {
      g.moveTo(0, CELDA - 0.5);
      g.lineTo(CELDA, CELDA - 0.5);
    }
    if (oeste) {
      g.moveTo(0.5, 0);
      g.lineTo(0.5, CELDA);
    }
    if (este) {
      g.moveTo(CELDA - 0.5, 0);
      g.lineTo(CELDA - 0.5, CELDA);
    }
    g.stroke();
  }

  function crearTilePared(regionId, mascara, variante, textura) {
    if (typeof document === "undefined") {
      return null;
    }
    const escala = 2;
    const lienzo = document.createElement("canvas");
    lienzo.width = CELDA * escala;
    lienzo.height = CELDA * escala;
    const g = lienzo.getContext("2d");
    if (!g) {
      return null;
    }
    g.scale(escala, escala);
    pintarMuroEnTile(g, paletaDe(regionId), mascara, textura);
    return lienzo;
  }

  function tilePared(regionId, mascara, variante, textura) {
    const clave = regionId + "|" + mascara + "|" + variante + "|" + (textura ? 1 : 0);
    const guardado = cacheParedes.get(clave);
    if (guardado) {
      return guardado;
    }
    const tile = crearTilePared(regionId, mascara, variante, textura);
    if (tile) {
      cacheParedes.set(clave, tile);
    }
    return tile;
  }

  function imagenMuroDe(regionId, categoria) {
    const imagen = imagenesMuro[regionId + "|" + categoria];
    if (imagen && imagen.complete && imagen.naturalWidth > 0) {
      return imagen;
    }
    return null;
  }

  function categoriaMuro(mascara) {
    const norte = Boolean(mascara & 1);
    const este = Boolean(mascara & 2);
    const sur = Boolean(mascara & 4);
    const oeste = Boolean(mascara & 8);
    if (norte && oeste) {
      return "esquina_no";
    }
    if (norte && este) {
      return "esquina_ne";
    }
    if (sur && oeste) {
      return "esquina_so";
    }
    if (sur && este) {
      return "esquina_se";
    }
    if (norte) {
      return "horizontal_norte";
    }
    if (sur) {
      return "horizontal";
    }
    if (oeste) {
      return "vertical";
    }
    if (este) {
      return "vertical_este";
    }
    if (mascara & 16) {
      return "esquina_no";
    }
    if (mascara & 32) {
      return "esquina_ne";
    }
    if (mascara & 64) {
      return "esquina_se";
    }
    if (mascara & 128) {
      return "esquina_so";
    }
    return "centro";
  }

  function dibujarPared(sx, sy, cx, cy, indice) {
    const paleta = paletaPorIndice(indice);
    const regionId = (paleta && paleta.id) || "hub";
    const semilla = (cx * 37477 + cy * 66821) >>> 0;
    const variante = semilla % 2;
    const mascara = mascaraPared(cx, cy);
    const imagen = imagenMuroDe(regionId, categoriaMuro(mascara));
    if (imagen) {
      ctx.drawImage(imagen, sx, sy, CELDA, CELDA);
      return;
    }
    const textura = texturaDe("pared", regionId, variante);
    const tile = tilePared(regionId, mascara, variante, textura);
    if (tile) {
      ctx.drawImage(tile, sx, sy, CELDA, CELDA);
      return;
    }
    ctx.fillStyle = paleta.pared;
    ctx.fillRect(sx, sy, CELDA, CELDA);
  }

  function imagenAlfombra(alfombra) {
    const src = ARTE_ALFOMBRAS[alfombra.regionId] || ARTE_ALFOMBRAS.blanco;
    const imagen = imagenesArte[src];
    if (imagen && imagen.complete && imagen.naturalWidth > 0) {
      return imagen;
    }
    return null;
  }

  function dibujarAlfombraEscalada(imagen, dx, dy, dw, dh) {
    const sw = imagen.naturalWidth;
    const sh = imagen.naturalHeight;
    const fuente = Math.min(64, Math.floor(Math.min(sw, sh) * 0.2));
    const destino = Math.min(22, Math.floor(Math.min(dw, dh) * 0.1));
    const anchoCentro = sw - fuente * 2;
    const altoCentro = sh - fuente * 2;
    const anchoDestino = dw - destino * 2;
    const altoDestino = dh - destino * 2;
    ctx.drawImage(imagen, fuente, fuente, anchoCentro, altoCentro, dx + destino, dy + destino, anchoDestino, altoDestino);
    ctx.drawImage(imagen, fuente, 0, anchoCentro, fuente, dx + destino, dy, anchoDestino, destino);
    ctx.drawImage(imagen, fuente, sh - fuente, anchoCentro, fuente, dx + destino, dy + dh - destino, anchoDestino, destino);
    ctx.drawImage(imagen, 0, fuente, fuente, altoCentro, dx, dy + destino, destino, altoDestino);
    ctx.drawImage(imagen, sw - fuente, fuente, fuente, altoCentro, dx + dw - destino, dy + destino, destino, altoDestino);
    ctx.drawImage(imagen, 0, 0, fuente, fuente, dx, dy, destino, destino);
    ctx.drawImage(imagen, sw - fuente, 0, fuente, fuente, dx + dw - destino, dy, destino, destino);
    ctx.drawImage(imagen, 0, sh - fuente, fuente, fuente, dx, dy + dh - destino, destino, destino);
    ctx.drawImage(imagen, sw - fuente, sh - fuente, fuente, fuente, dx + dw - destino, dy + dh - destino, destino, destino);
  }

  function dibujarAlfombra(alfombra) {
    const x = alfombra.x * CELDA - camara.x;
    const y = alfombra.y * CELDA - camara.y;
    const w = alfombra.w * CELDA;
    const h = alfombra.h * CELDA;
    if (w < 30 || h < 30) {
      return;
    }
    if (x + w < -20 || y + h < -20 || x > anchoVista + 20 || y > altoVista + 20) {
      return;
    }
    const imagen = imagenAlfombra(alfombra);
    if (imagen) {
      dibujarAlfombraEscalada(imagen, x + 8, y + 8, w - 16, h - 16);
      return;
    }
    ctx.save();
    const gradiente = ctx.createLinearGradient(x, y, x + w, y + h);
    gradiente.addColorStop(0, hexRgba(alfombra.color, 0.2));
    gradiente.addColorStop(0.5, hexRgba(alfombra.color, 0.08));
    gradiente.addColorStop(1, hexRgba(alfombra.color, 0.2));
    ctx.fillStyle = gradiente;
    ctx.fillRect(x + 8, y + 8, w - 16, h - 16);

    ctx.strokeStyle = hexRgba(alfombra.color, 0.55);
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 10.5, y + 10.5, w - 21, h - 21);

    ctx.strokeStyle = hexRgba(alfombra.color, 0.28);
    ctx.setLineDash([10, 8]);
    ctx.strokeRect(x + 22, y + 22, Math.max(1, w - 44), Math.max(1, h - 44));
    ctx.setLineDash([]);

    ctx.restore();
  }

  function dibujarSombra(px, py, rx, ry) {
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(px, py, rx, ry, 0, 0, DOS_PI);
    ctx.fill();
  }

  function llama(px, py, escala, tiempo, contexto) {
    const c = contexto || ctx;
    const oscilacion = Math.sin(tiempo * 0.012 + px * 0.13) * 2.4;
    c.save();
    c.translate(px + oscilacion, py);
    c.fillStyle = "#ffb347";
    c.beginPath();
    c.moveTo(0, -13 * escala);
    c.quadraticCurveTo(7 * escala, -3 * escala, 0, 7 * escala);
    c.quadraticCurveTo(-7 * escala, -3 * escala, 0, -13 * escala);
    c.fill();
    c.fillStyle = "#fff0b8";
    c.beginPath();
    c.moveTo(0, -7 * escala);
    c.quadraticCurveTo(3.5 * escala, -2 * escala, 0, 4 * escala);
    c.quadraticCurveTo(-3.5 * escala, -2 * escala, 0, -7 * escala);
    c.fill();
    c.restore();
  }

  function arteDeProp(prop) {
    const variante = varianteProp(prop);
    const artes = ARTE_PROPS[variante || prop.tipo];
    if (!artes || !artes.length) {
      return null;
    }
    if (artes.length === 1) {
      return artes[0];
    }
    const semilla = Math.abs(
      Math.round(
        prop.x * 37 + prop.y * 61 + (prop.regionId ? prop.regionId.length * 17 : 0)
      )
    );
    return artes[semilla % artes.length];
  }

  function medidasArte(arte, imagen) {
    const bbox = arte.bbox;
    const anchoFuente = bbox ? bbox[2] : imagen.naturalWidth;
    const altoFuente = bbox ? bbox[3] : imagen.naturalHeight;
    const escala = Math.min(arte.maxW / anchoFuente, arte.maxH / altoFuente);
    return {
      bbox: bbox,
      anchoFuente: anchoFuente,
      altoFuente: altoFuente,
      ancho: anchoFuente * escala,
      alto: altoFuente * escala,
      escala: escala,
    };
  }

  function dibujarArteProp(prop, sx, sy, tiempo, contexto, opciones) {
    const c = contexto || ctx;
    const arte = arteDeProp(prop);
    if (!arte) {
      return false;
    }
    const imagen = imagenesArte[arte.src];
    if (!imagen || !imagen.complete || !imagen.naturalWidth) {
      return false;
    }
    const medidas = medidasArte(arte, imagen);
    const baseY = sy + (arte.base || 0);
    const dx = sx - medidas.ancho / 2;
    const dy = baseY - medidas.alto;
    const apagado = prop.encendido === false;

    const huella = (Juego.Mazmorra.HUELLAS_PROPS || {})[prop.tipo];
    if (huella && !arte.plano && !arte.sinSombra && !prop.muro && !(opciones && opciones.sinSombra)) {
      c.save();
      c.fillStyle = "rgba(0,0,0,0.32)";
      c.beginPath();
      c.ellipse(
        sx,
        baseY - 2,
        huella.hw * 1.08,
        Math.max(4, huella.hh * 0.62),
        0,
        0,
        DOS_PI
      );
      c.fill();
      c.restore();
    }

    if ((arte.fuego || arte.agua) && !apagado) {
      const focoY = baseY - medidas.alto * (arte.fuego ? 0.62 : 0.56);
      const pulso = 0.72 + Math.sin(tiempo * 0.004 + prop.x * 0.7 + prop.y * 0.3) * 0.28;
      const radio = Math.max(medidas.ancho, medidas.alto) * 0.85;
      const gradiente = c.createRadialGradient(sx, focoY, 1, sx, focoY, radio);
      if (arte.fuego) {
        gradiente.addColorStop(0, "rgba(255,176,92," + 0.26 * pulso + ")");
        gradiente.addColorStop(0.55, "rgba(255,120,40," + 0.12 * pulso + ")");
        gradiente.addColorStop(1, "rgba(255,90,20,0)");
      } else {
        gradiente.addColorStop(0, "rgba(150,224,255," + 0.22 * pulso + ")");
        gradiente.addColorStop(0.6, "rgba(90,170,220," + 0.1 * pulso + ")");
        gradiente.addColorStop(1, "rgba(60,130,180,0)");
      }
      c.save();
      c.globalCompositeOperation = "lighter";
      c.fillStyle = gradiente;
      c.beginPath();
      c.arc(sx, focoY, radio, 0, DOS_PI);
      c.fill();
      c.restore();
    }

    if (medidas.bbox) {
      c.drawImage(
        imagen,
        medidas.bbox[0],
        medidas.bbox[1],
        medidas.anchoFuente,
        medidas.altoFuente,
        dx,
        dy,
        medidas.ancho,
        medidas.alto
      );
    } else {
      c.drawImage(imagen, dx, dy, medidas.ancho, medidas.alto);
    }

    if (arte.fuego && !apagado) {
      let focoY = baseY - medidas.alto * 0.72;
      let escala = limitar(medidas.alto / 58, 0.55, 1.35);
      if (prop.tipo === "horno") {
        focoY = baseY - medidas.alto * 0.3;
        escala *= 0.6;
      } else if (prop.tipo === "caldero") {
        focoY = baseY - medidas.alto * 0.42;
        escala *= 0.6;
      } else if (prop.tipo === "fuente_fuego") {
        focoY = baseY - medidas.alto * 0.56;
        escala *= 1.15;
      } else if (prop.tipo === "antorcha") {
        focoY = baseY - medidas.alto * 0.84;
      } else if (prop.tipo === "vela") {
        focoY = baseY - medidas.alto * 0.8;
      }
      if (arte.fuegos && arte.fuegos > 1) {
        const separacion = medidas.ancho * 0.26;
        for (let i = 0; i < arte.fuegos; i += 1) {
          const offset = (i - (arte.fuegos - 1) / 2) * separacion;
          llama(sx + offset, baseY - medidas.alto * 0.86, escala * 0.72, tiempo + i * 180, c);
        }
      } else {
        llama(sx, focoY, escala, tiempo, c);
      }
    }

    if (arte.agua && !apagado) {
      c.save();
      c.globalCompositeOperation = "lighter";
      for (let i = 0; i < 4; i += 1) {
        const fase = tiempo * 0.0016 + i * 1.7 + prop.x * 0.4;
        const ox = Math.sin(fase) * medidas.ancho * 0.24;
        const oy = Math.cos(fase * 1.4) * 5;
        c.fillStyle = "rgba(170,235,255," + (0.22 + 0.18 * Math.sin(fase * 2)) + ")";
        c.beginPath();
        c.arc(sx + ox, baseY - medidas.alto * 0.42 + oy, 1.6, 0, DOS_PI);
        c.fill();
      }
      c.restore();
    }

    return true;
  }

  function dibujarAltarMoxes(prop, sx, sy, tiempo) {
    const moxes = moxesSantuario();
    const colocados = moxesAltarColocados();
    const total = Math.max(1, moxes.length || 5);
    const completo = colocados.length >= total;
    const pulso = 0.5 + 0.5 * Math.sin(tiempo * 0.0022);
    const centroY = sy - 9;
    const offsets = [-48, -24, 0, 24, 48];
    const arcos = [-3, -8, -10, -8, -3];
    const coloresReserva = ["#6dcf78", "#d6d2c4", "#5aa7e8", "#e05b55", "#3b3b46"];

    dibujarSombra(sx, sy + 22, 74, 20);

    ctx.save();
    ctx.fillStyle = "#2a2620";
    ctx.beginPath();
    ctx.ellipse(sx, sy + 13, 68, 24, 0, 0, DOS_PI);
    ctx.fill();
    ctx.fillStyle = "#4a4032";
    ctx.beginPath();
    ctx.ellipse(sx, sy + 9, 64, 21, 0, 0, DOS_PI);
    ctx.fill();
    ctx.fillStyle = "#62523b";
    ctx.beginPath();
    ctx.ellipse(sx, sy + 5, 58, 18, 0, 0, DOS_PI);
    ctx.fill();

    const losa = ctx.createRadialGradient(sx, sy - 6, 4, sx, sy - 4, 70);
    losa.addColorStop(0, "#7a684c");
    losa.addColorStop(0.55, "#5b4b36");
    losa.addColorStop(1, "#302a22");
    ctx.fillStyle = losa;
    ctx.beginPath();
    ctx.ellipse(sx, sy - 4, 54, 20, 0, 0, DOS_PI);
    ctx.fill();

    ctx.strokeStyle = "rgba(226,192,122,0.55)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.ellipse(sx, sy - 4, 47, 16, 0, 0, DOS_PI);
    ctx.stroke();
    ctx.strokeStyle = "rgba(28,22,16,0.7)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(sx, sy - 4, 38, 12, 0, 0, DOS_PI);
    ctx.stroke();

    const brillo = ctx.createRadialGradient(sx, centroY, 2, sx, centroY, 76);
    brillo.addColorStop(0, "rgba(244,214,144," + (completo ? 0.24 : 0.08 + pulso * 0.08) + ")");
    brillo.addColorStop(1, "rgba(244,214,144,0)");
    ctx.fillStyle = brillo;
    ctx.beginPath();
    ctx.arc(sx, centroY, 76, 0, DOS_PI);
    ctx.fill();

    ctx.strokeStyle = "rgba(226,192,122," + (0.22 + pulso * 0.12) + ")";
    ctx.lineWidth = 1.2;
    for (let i = 0; i < total; i += 1) {
      const px = sx + offsets[i];
      const py = centroY + arcos[i];
      ctx.beginPath();
      ctx.moveTo(sx, centroY);
      ctx.lineTo(px, py);
      ctx.stroke();
    }

    ctx.fillStyle = "rgba(226,192,122," + (0.26 + pulso * 0.16) + ")";
    ctx.beginPath();
    ctx.arc(sx, centroY, 3.4, 0, DOS_PI);
    ctx.fill();
    ctx.strokeStyle = "rgba(28,22,16,0.9)";
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.arc(sx, centroY, 8.5, 0, DOS_PI);
    ctx.stroke();

    for (let i = 0; i < total; i += 1) {
      const mox = moxes[i] || null;
      const color = (mox && mox.color) || coloresReserva[i % coloresReserva.length];
      const colocado = mox && colocados.indexOf(mox.id) !== -1;
      const px = sx + offsets[i];
      const py = centroY + arcos[i];
      const imagen = mox && mox.sprite ? imagenMox(mox.sprite) : null;
      const listo = imagen && imagen.complete && imagen.naturalWidth > 0;
      const anchoMox = 24;
      const altoMox = 20;

      ctx.beginPath();
      ctx.ellipse(px, py, 10, 7.4, 0, 0, DOS_PI);
      ctx.fillStyle = "#211d18";
      ctx.fill();
      ctx.strokeStyle = colocado ? hexRgba(color, 0.9) : "rgba(226,192,122,0.34)";
      ctx.lineWidth = colocado ? 1.8 : 1.1;
      ctx.stroke();

      if (!colocado) {
        ctx.fillStyle = "rgba(0,0,0,0.42)";
        ctx.beginPath();
        ctx.ellipse(px, py - 0.8, 7.5, 5, 0, 0, DOS_PI);
        ctx.fill();
        if (listo) {
          ctx.save();
          ctx.globalAlpha = 0.24 + pulso * 0.06;
          ctx.filter = "grayscale(1) brightness(0.35)";
          ctx.drawImage(imagen, px - anchoMox / 2, py - altoMox - 2, anchoMox, altoMox);
          ctx.restore();
        }
        if (mox) {
          ctx.fillStyle = hexRgba(color, 0.16 + pulso * 0.08);
          ctx.beginPath();
          ctx.arc(px, py - 1, 2.2, 0, DOS_PI);
          ctx.fill();
        }
        continue;
      }

      const aura = ctx.createRadialGradient(px, py - 6, 1, px, py - 6, 26);
      aura.addColorStop(0, hexRgba(color, 0.58));
      aura.addColorStop(0.45, hexRgba(color, 0.22));
      aura.addColorStop(1, hexRgba(color, 0));
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(px, py - 6, 26, 0, DOS_PI);
      ctx.fill();
      ctx.restore();

      ctx.fillStyle = "#17130f";
      ctx.beginPath();
      ctx.ellipse(px, py + 1.5, 8, 3, 0, 0, DOS_PI);
      ctx.fill();

      if (listo) {
        ctx.save();
        ctx.shadowColor = hexRgba(color, 0.7);
        ctx.shadowBlur = 8;
        ctx.drawImage(imagen, px - anchoMox / 2, py - altoMox - 2, anchoMox, altoMox);
        ctx.restore();
        continue;
      }

      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(px, py - 17);
      ctx.lineTo(px + 7, py - 7);
      ctx.lineTo(px + 4, py + 2);
      ctx.lineTo(px - 4, py + 2);
      ctx.lineTo(px - 7, py - 7);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.42)";
      ctx.beginPath();
      ctx.moveTo(px, py - 17);
      ctx.lineTo(px + 4, py - 8);
      ctx.lineTo(px - 1, py - 5);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.lineWidth = 0.8;
      ctx.stroke();
    }

    if (completo) {
      ctx.save();
      ctx.globalCompositeOperation = "lighter";
      ctx.strokeStyle = "rgba(255,230,166," + (0.42 + pulso * 0.24) + ")";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(sx, sy - 4, 47 + pulso * 2, 16 + pulso, 0, 0, DOS_PI);
      ctx.stroke();
      ctx.restore();
    }

    ctx.fillStyle = "rgba(226,192,122,0.48)";
    ctx.fillRect(sx - 26, sy + 15, 52, 2);
    ctx.restore();
  }

  function dibujarProp(prop, tiempo) {
    const px = (prop.x + 0.5) * CELDA;
    const py = (prop.y + 0.5) * CELDA;
    const sx = px - camara.x;
    const sy = py - camara.y;
    const paleta = paletaDe(prop.regionId);
    const acento = paleta.acento;

    if (!propEnVista(sx, sy)) {
      return;
    }

    if (prop.tipo === "altar_moxes") {
      dibujarAltarMoxes(prop, sx, sy, tiempo);
      return;
    }

    if (ARTE_PROPS[varianteProp(prop) || prop.tipo]) {
      if (dibujarArteProp(prop, sx, sy, tiempo)) {
        return;
      }
    }

    switch (prop.tipo) {
      case "columna": {
        dibujarSombra(sx, sy + 16, 18, 7);
        ctx.fillStyle = paleta.paredLuz;
        ctx.fillRect(sx - 13, sy - 34, 26, 48);
        ctx.fillStyle = paleta.pared;
        ctx.fillRect(sx - 9, sy - 30, 18, 40);
        ctx.fillStyle = paleta.paredLuz;
        ctx.fillRect(sx - 17, sy - 42, 34, 9);
        ctx.fillRect(sx - 17, sy + 10, 34, 8);
        ctx.strokeStyle = hexRgba(acento, 0.28);
        ctx.lineWidth = 1;
        ctx.strokeRect(sx - 9.5, sy - 20.5, 19, 20);
        break;
      }
      case "estatua": {
        dibujarSombra(sx, sy + 14, 17, 6);
        ctx.fillStyle = paleta.paredLuz;
        ctx.fillRect(sx - 16, sy + 4, 32, 12);
        ctx.fillStyle = paleta.pared;
        ctx.fillRect(sx - 11, sy + 6, 22, 8);
        ctx.fillStyle = paleta.paredLuz;
        ctx.beginPath();
        ctx.moveTo(sx - 8, sy + 2);
        ctx.lineTo(sx, sy - 34);
        ctx.lineTo(sx + 8, sy + 2);
        ctx.closePath();
        ctx.fill();
        ctx.beginPath();
        ctx.arc(sx, sy - 38, 6, 0, DOS_PI);
        ctx.fill();
        ctx.fillStyle = hexRgba(acento, 0.5);
        ctx.beginPath();
        ctx.arc(sx, sy - 38, 2, 0, DOS_PI);
        ctx.fill();
        break;
      }
      case "brasero": {
        dibujarSombra(sx, sy + 12, 18, 6);
        ctx.fillStyle = paleta.pared;
        ctx.fillRect(sx - 3, sy + 2, 6, 18);
        ctx.fillStyle = paleta.paredLuz;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 17, 9, 0, 0, DOS_PI);
        ctx.fill();
        ctx.fillStyle = "#2a1408";
        ctx.beginPath();
        ctx.ellipse(sx, sy - 2, 12, 6, 0, 0, DOS_PI);
        ctx.fill();
        llama(sx, sy - 8, 1.1, tiempo);
        break;
      }
      case "antorcha": {
        ctx.fillStyle = "#1b120c";
        ctx.fillRect(sx - 2, sy - 2, 4, 18);
        ctx.strokeStyle = "#6d5430";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 6, sy + 14);
        ctx.lineTo(sx + 6, sy + 14);
        ctx.stroke();
        llama(sx, sy - 4, 0.85, tiempo);
        break;
      }
      case "fuente": {
        dibujarSombra(sx, sy + 20, 58, 20);
        ctx.fillStyle = paleta.paredLuz;
        ctx.beginPath();
        ctx.ellipse(sx, sy, 58, 34, 0, 0, DOS_PI);
        ctx.fill();
        ctx.fillStyle = paleta.paredSombra;
        ctx.beginPath();
        ctx.ellipse(sx, sy - 2, 50, 28, 0, 0, DOS_PI);
        ctx.fill();
        const agua = ctx.createRadialGradient(sx, sy, 4, sx, sy, 48);
        agua.addColorStop(0, hexRgba("#9fe8ff", 0.8));
        agua.addColorStop(0.6, hexRgba("#3a8fb5", 0.5));
        agua.addColorStop(1, hexRgba("#12364a", 0.6));
        ctx.fillStyle = agua;
        ctx.beginPath();
        ctx.ellipse(sx, sy - 2, 46, 25, 0, 0, DOS_PI);
        ctx.fill();
        ctx.strokeStyle = "rgba(210,245,255,0.4)";
        ctx.lineWidth = 1.4;
        for (let i = 0; i < 3; i += 1) {
          const radio = 12 + ((tiempo * 0.02 + i * 16) % 34);
          ctx.globalAlpha = 1 - radio / 48;
          ctx.beginPath();
          ctx.ellipse(sx, sy - 2, radio, radio * 0.52, 0, 0, DOS_PI);
          ctx.stroke();
        }
        ctx.globalAlpha = 1;
        ctx.fillStyle = paleta.paredLuz;
        ctx.fillRect(sx - 6, sy - 54, 12, 54);
        ctx.beginPath();
        ctx.arc(sx, sy - 58, 7, 0, DOS_PI);
        ctx.fill();
        break;
      }
      case "trono": {
        dibujarSombra(sx, sy + 24, 36, 10);
        ctx.fillStyle = paleta.pared;
        ctx.fillRect(sx - 28, sy - 46, 56, 64);
        ctx.fillStyle = paleta.paredLuz;
        ctx.fillRect(sx - 32, sy - 52, 64, 14);
        ctx.fillRect(sx - 32, sy + 10, 64, 10);
        ctx.fillStyle = hexRgba(acento, 0.5);
        ctx.fillRect(sx - 22, sy - 36, 44, 8);
        ctx.fillStyle = paleta.paredSombra;
        ctx.fillRect(sx - 18, sy - 16, 36, 28);
        ctx.strokeStyle = hexRgba(acento, 0.65);
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 19, sy - 17, 38, 30);
        break;
      }
      case "mesa": {
        dibujarSombra(sx, sy + 10, 38, 8);
        ctx.fillStyle = "#3b2818";
        ctx.fillRect(sx - 36, sy - 8, 72, 24);
        ctx.fillStyle = "#5a3c24";
        ctx.fillRect(sx - 36, sy - 10, 72, 8);
        ctx.strokeStyle = "#2a1a10";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - 24, sy - 8);
        ctx.lineTo(sx - 24, sy + 16);
        ctx.moveTo(sx + 24, sy - 8);
        ctx.lineTo(sx + 24, sy + 16);
        ctx.stroke();
        break;
      }
      case "silla": {
        dibujarSombra(sx, sy + 8, 12, 5);
        ctx.fillStyle = "#3b2818";
        ctx.fillRect(sx - 9, sy - 6, 18, 16);
        ctx.fillStyle = "#54371f";
        ctx.fillRect(sx - 9, sy - 20, 18, 14);
        break;
      }
      case "estanteria": {
        dibujarSombra(sx, sy + 8, 40, 6);
        ctx.fillStyle = "#2c1d12";
        ctx.fillRect(sx - 42, sy - 22, 84, 30);
        ctx.fillStyle = "#4a2f1b";
        ctx.fillRect(sx - 40, sy - 20, 80, 26);
        ctx.fillStyle = "#24160c";
        ctx.fillRect(sx - 38, sy - 12, 76, 3);
        ctx.fillRect(sx - 38, sy - 3, 76, 3);
        const colores = ["#8c3b3b", "#3b5c8c", "#6f8c3b", "#8c6f3b", "#5c3b8c"];
        for (let i = 0; i < 8; i += 1) {
          const semilla = Math.abs(Math.round(prop.x * 13 + prop.y * 7 + i * 31));
          ctx.fillStyle = colores[(semilla + i) % colores.length];
          const bx = sx - 36 + i * 9;
          ctx.fillRect(bx, sy - 18 + (i % 2) * 0, 6, 6);
          ctx.fillRect(bx, sy - 9 + (i % 2) * 0, 6, 6);
        }
        break;
      }
      case "yunque": {
        dibujarSombra(sx, sy + 10, 20, 6);
        ctx.fillStyle = "#2b2b32";
        ctx.fillRect(sx - 8, sy + 2, 16, 12);
        ctx.fillStyle = "#3c3c46";
        ctx.beginPath();
        ctx.moveTo(sx - 22, sy - 4);
        ctx.lineTo(sx + 20, sy - 4);
        ctx.lineTo(sx + 28, sy + 2);
        ctx.lineTo(sx + 8, sy + 6);
        ctx.lineTo(sx - 14, sy + 6);
        ctx.lineTo(sx - 22, sy - 4);
        ctx.fill();
        ctx.fillStyle = hexRgba(acento, 0.5);
        ctx.fillRect(sx - 8, sy - 4, 16, 2);
        break;
      }
      case "grieta": {
        ctx.save();
        const brillo = ctx.createRadialGradient(sx, sy, 2, sx, sy, 34);
        brillo.addColorStop(0, hexRgba(acento, 0.5));
        brillo.addColorStop(1, hexRgba(acento, 0));
        ctx.fillStyle = brillo;
        ctx.beginPath();
        ctx.arc(sx, sy, 34, 0, DOS_PI);
        ctx.fill();
        ctx.strokeStyle = "#160b08";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx - 26, sy - 10);
        ctx.lineTo(sx - 8, sy - 2);
        ctx.lineTo(sx - 14, sy + 10);
        ctx.lineTo(sx + 4, sy + 4);
        ctx.lineTo(sx + 12, sy + 16);
        ctx.lineTo(sx + 26, sy + 2);
        ctx.stroke();
        ctx.strokeStyle = hexRgba(acento, 0.6);
        ctx.lineWidth = 1.2;
        ctx.stroke();
        ctx.restore();
        break;
      }
      case "huesos": {
        ctx.strokeStyle = "#c8bd9c";
        ctx.lineWidth = 2.4;
        ctx.globalAlpha = 0.7;
        ctx.beginPath();
        ctx.moveTo(sx - 14, sy + 4);
        ctx.lineTo(sx + 6, sy - 8);
        ctx.moveTo(sx - 10, sy - 6);
        ctx.lineTo(sx + 10, sy + 8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(sx + 16, sy + 6, 5, 0, DOS_PI);
        ctx.stroke();
        ctx.globalAlpha = 1;
        break;
      }
      case "hongo": {
        dibujarSombra(sx, sy + 6, 10, 4);
        ctx.fillStyle = "#d8d2b0";
        ctx.fillRect(sx - 2, sy - 10, 4, 14);
        ctx.fillStyle = hexRgba(acento, 0.8);
        ctx.beginPath();
        ctx.ellipse(sx, sy - 12, 10, 6, 0, Math.PI, DOS_PI);
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.arc(sx - 4, sy - 13, 1.4, 0, DOS_PI);
        ctx.arc(sx + 4, sy - 12, 1.2, 0, DOS_PI);
        ctx.fill();
        break;
      }
      case "cristal": {
        const brillo = ctx.createRadialGradient(sx, sy - 10, 2, sx, sy - 10, 28);
        brillo.addColorStop(0, hexRgba(acento, 0.4));
        brillo.addColorStop(1, hexRgba(acento, 0));
        ctx.fillStyle = brillo;
        ctx.beginPath();
        ctx.arc(sx, sy - 10, 28, 0, DOS_PI);
        ctx.fill();
        ctx.fillStyle = hexRgba(acento, 0.72);
        ctx.beginPath();
        ctx.moveTo(sx, sy - 30);
        ctx.lineTo(sx + 8, sy - 8);
        ctx.lineTo(sx + 2, sy + 4);
        ctx.lineTo(sx - 6, sy - 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.moveTo(sx, sy - 28);
        ctx.lineTo(sx + 3, sy - 12);
        ctx.lineTo(sx - 1, sy - 8);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "vela": {
        ctx.fillStyle = "#e5dcc0";
        ctx.fillRect(sx - 2, sy - 12, 4, 14);
        llama(sx, sy - 14, 0.42, tiempo);
        break;
      }
      case "candelabro": {
        ctx.fillStyle = "#5c4a2c";
        ctx.fillRect(sx - 2, sy - 6, 4, 20);
        ctx.fillRect(sx - 14, sy - 6, 28, 3);
        ctx.fillRect(sx - 14, sy - 14, 3, 8);
        ctx.fillRect(sx + 11, sy - 14, 3, 8);
        llama(sx - 12.5, sy - 16, 0.5, tiempo);
        llama(sx, sy - 8, 0.5, tiempo);
        llama(sx + 12.5, sy - 16, 0.5, tiempo);
        break;
      }
      case "escombros": {
        ctx.fillStyle = paleta.paredSombra;
        ctx.beginPath();
        ctx.moveTo(sx - 16, sy + 6);
        ctx.lineTo(sx - 8, sy - 6);
        ctx.lineTo(sx + 2, sy - 2);
        ctx.lineTo(sx + 6, sy + 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = paleta.pared;
        ctx.beginPath();
        ctx.moveTo(sx + 4, sy + 8);
        ctx.lineTo(sx + 12, sy - 4);
        ctx.lineTo(sx + 20, sy + 8);
        ctx.closePath();
        ctx.fill();
        break;
      }
      case "raiz": {
        ctx.strokeStyle = "#3e2a16";
        ctx.lineWidth = 4;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx - 20, sy + 12);
        ctx.quadraticCurveTo(sx - 10, sy - 4, sx, sy - 2);
        ctx.quadraticCurveTo(sx + 12, sy, sx + 20, sy - 12);
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 4, sy);
        ctx.lineTo(sx - 12, sy - 14);
        ctx.moveTo(sx + 8, sy);
        ctx.lineTo(sx + 4, sy + 12);
        ctx.stroke();
        ctx.lineCap = "butt";
        break;
      }
      case "estandarte": {
        const colorBandera = prop.color || acento;
        ctx.fillStyle = "#2b2114";
        ctx.fillRect(sx - 14, sy - 30, 3, 44);
        ctx.fillRect(sx + 11, sy - 30, 3, 44);
        ctx.fillStyle = hexRgba(colorBandera, 0.62);
        ctx.beginPath();
        ctx.moveTo(sx - 13, sy - 28);
        ctx.lineTo(sx + 13, sy - 28);
        ctx.lineTo(sx + 13, sy + 4);
        ctx.lineTo(sx, sy + 14);
        ctx.lineTo(sx - 13, sy + 4);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = hexRgba(colorBandera, 0.95);
        ctx.lineWidth = 1.5;
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,244,214,0.55)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(sx, sy - 12, 5, 0, DOS_PI);
        ctx.stroke();
        break;
      }
      case "barril": {
        dibujarSombra(sx, sy + 12, 16, 6);
        const cuerpo = ctx.createLinearGradient(sx - 15, 0, sx + 15, 0);
        cuerpo.addColorStop(0, "#231509");
        cuerpo.addColorStop(0.45, "#6b4526");
        cuerpo.addColorStop(1, "#231509");
        ctx.fillStyle = cuerpo;
        ctx.beginPath();
        ctx.moveTo(sx - 12, sy - 13);
        ctx.bezierCurveTo(sx - 18, sy - 6, sx - 18, sy + 8, sx - 12, sy + 15);
        ctx.lineTo(sx + 12, sy + 15);
        ctx.bezierCurveTo(sx + 18, sy + 8, sx + 18, sy - 6, sx + 12, sy - 13);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#7a522c";
        ctx.beginPath();
        ctx.ellipse(sx, sy - 13, 12, 4, 0, 0, DOS_PI);
        ctx.fill();
        ctx.strokeStyle = "#2a2622";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx - 16, sy - 5);
        ctx.lineTo(sx + 16, sy - 5);
        ctx.moveTo(sx - 16, sy + 8);
        ctx.lineTo(sx + 16, sy + 8);
        ctx.stroke();
        ctx.strokeStyle = "rgba(255,220,160,0.16)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - 6, sy - 10);
        ctx.lineTo(sx - 8, sy + 12);
        ctx.stroke();
        break;
      }
      case "cajas": {
        dibujarSombra(sx, sy + 12, 24, 7);
        ctx.fillStyle = "#4a2f1b";
        ctx.fillRect(sx - 16, sy - 8, 26, 22);
        ctx.fillStyle = "#6a4526";
        ctx.fillRect(sx - 16, sy - 10, 26, 4);
        ctx.strokeStyle = "#2a1a10";
        ctx.lineWidth = 2;
        ctx.strokeRect(sx - 14.5, sy - 7.5, 23, 19);
        ctx.beginPath();
        ctx.moveTo(sx - 14, sy - 7);
        ctx.lineTo(sx + 8, sy + 12);
        ctx.moveTo(sx + 8, sy - 7);
        ctx.lineTo(sx - 14, sy + 12);
        ctx.stroke();
        ctx.fillStyle = "#54371f";
        ctx.fillRect(sx + 2, sy - 19, 18, 14);
        ctx.fillStyle = "#7a522c";
        ctx.fillRect(sx + 2, sy - 21, 18, 3);
        ctx.strokeStyle = "#2a1a10";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx + 3.5, sy - 18.5, 15, 12);
        break;
      }
      case "banco": {
        dibujarSombra(sx, sy + 10, 30, 6);
        ctx.fillStyle = "#3b2818";
        ctx.fillRect(sx - 28, sy - 2, 56, 12);
        ctx.fillStyle = "#5a3c24";
        ctx.fillRect(sx - 28, sy - 6, 56, 5);
        ctx.fillStyle = "#3b2818";
        ctx.fillRect(sx - 26, sy - 18, 52, 5);
        ctx.fillStyle = "#54371f";
        for (let i = 0; i < 5; i += 1) {
          ctx.fillRect(sx - 24 + i * 11, sy - 14, 6, 9);
        }
        ctx.fillStyle = "#2a1a10";
        ctx.fillRect(sx - 24, sy + 10, 4, 6);
        ctx.fillRect(sx + 20, sy + 10, 4, 6);
        break;
      }
      case "armario": {
        dibujarSombra(sx, sy + 18, 20, 7);
        ctx.fillStyle = "#2c1d12";
        ctx.fillRect(sx - 19, sy - 42, 38, 60);
        ctx.fillStyle = "#4a2f1b";
        ctx.fillRect(sx - 17, sy - 40, 34, 56);
        ctx.fillStyle = "#6a4526";
        ctx.fillRect(sx - 21, sy - 46, 42, 7);
        ctx.fillStyle = "#3a2516";
        ctx.fillRect(sx - 16, sy - 36, 15, 48);
        ctx.fillRect(sx + 1, sy - 36, 15, 48);
        ctx.strokeStyle = "#2a1a10";
        ctx.lineWidth = 1;
        ctx.strokeRect(sx - 14.5, sy - 33.5, 12, 43);
        ctx.strokeRect(sx + 2.5, sy - 33.5, 12, 43);
        ctx.fillStyle = "#c9a35a";
        ctx.fillRect(sx - 3, sy - 14, 2, 6);
        ctx.fillRect(sx + 1, sy - 14, 2, 6);
        break;
      }
      case "cama": {
        dibujarSombra(sx, sy + 24, 28, 9);
        ctx.fillStyle = "#3b2818";
        ctx.fillRect(sx - 23, sy - 30, 46, 58);
        ctx.fillStyle = "#6a4526";
        ctx.fillRect(sx - 21, sy - 32, 42, 6);
        ctx.fillStyle = "#d8cdb2";
        ctx.fillRect(sx - 19, sy - 25, 38, 49);
        ctx.fillStyle = "#e8e0ca";
        ctx.fillRect(sx - 17, sy - 23, 14, 10);
        ctx.fillStyle = hexRgba(acento, 0.45);
        ctx.fillRect(sx - 17, sy - 10, 34, 32);
        ctx.strokeStyle = hexRgba(acento, 0.7);
        ctx.lineWidth = 1;
        ctx.strokeRect(sx - 16.5, sy - 9.5, 33, 31);
        break;
      }
      case "caldero": {
        dibujarSombra(sx, sy + 14, 20, 7);
        ctx.strokeStyle = "#2a2622";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(sx - 10, sy + 8);
        ctx.lineTo(sx - 13, sy + 18);
        ctx.moveTo(sx + 10, sy + 8);
        ctx.lineTo(sx + 13, sy + 18);
        ctx.stroke();
        ctx.fillStyle = "#2b2b32";
        ctx.beginPath();
        ctx.ellipse(sx, sy + 2, 16, 12, 0, 0, DOS_PI);
        ctx.fill();
        ctx.fillStyle = "#3c3c46";
        ctx.beginPath();
        ctx.ellipse(sx, sy - 1, 16, 11, 0, 0, DOS_PI);
        ctx.fill();
        const brebaje = ctx.createRadialGradient(sx, sy - 3, 2, sx, sy - 3, 15);
        brebaje.addColorStop(0, hexRgba(acento, 0.85));
        brebaje.addColorStop(1, hexRgba(acento, 0.15));
        ctx.fillStyle = brebaje;
        ctx.beginPath();
        ctx.ellipse(sx, sy - 3, 13, 8, 0, 0, DOS_PI);
        ctx.fill();
        for (let i = 0; i < 3; i += 1) {
          const subida = ((tiempo * 0.03 + i * 17) % 22);
          ctx.fillStyle = hexRgba(acento, 0.5 - subida / 60);
          ctx.beginPath();
          ctx.arc(sx - 7 + i * 7, sy - 5 - subida, 1.5 + (i % 2), 0, DOS_PI);
          ctx.fill();
        }
        ctx.strokeStyle = "#6c6354";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sx, sy - 3, 15, 9, 0, 0, DOS_PI);
        ctx.stroke();
        break;
      }
      case "horno": {
        dibujarSombra(sx, sy + 16, 28, 9);
        ctx.fillStyle = paleta.paredSombra;
        ctx.fillRect(sx - 25, sy - 32, 50, 48);
        ctx.fillStyle = paleta.pared;
        ctx.fillRect(sx - 22, sy - 30, 44, 42);
        ctx.fillStyle = paleta.paredLuz;
        ctx.fillRect(sx - 25, sy - 34, 50, 7);
        ctx.fillStyle = "#0b0705";
        ctx.beginPath();
        ctx.moveTo(sx - 13, sy + 10);
        ctx.lineTo(sx - 13, sy - 10);
        ctx.quadraticCurveTo(sx, sy - 24, sx + 13, sy - 10);
        ctx.lineTo(sx + 13, sy + 10);
        ctx.closePath();
        ctx.fill();
        const fuego = ctx.createRadialGradient(sx, sy + 2, 2, sx, sy + 2, 16);
        fuego.addColorStop(0, "rgba(255,190,90,0.9)");
        fuego.addColorStop(1, "rgba(255,80,20,0)");
        ctx.fillStyle = fuego;
        ctx.beginPath();
        ctx.arc(sx, sy + 2, 16, 0, DOS_PI);
        ctx.fill();
        llama(sx - 5, sy + 2, 0.55, tiempo);
        llama(sx + 4, sy + 1, 0.5, tiempo + 400);
        ctx.strokeStyle = "rgba(0,0,0,0.35)";
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(sx - 20, sy - 18);
        ctx.lineTo(sx - 13, sy - 18);
        ctx.moveTo(sx + 13, sy - 18);
        ctx.lineTo(sx + 20, sy - 18);
        ctx.stroke();
        break;
      }
      case "sarcofago": {
        dibujarSombra(sx, sy + 18, 24, 8);
        ctx.fillStyle = paleta.paredSombra;
        ctx.beginPath();
        ctx.moveTo(sx - 13, sy - 30);
        ctx.lineTo(sx + 13, sy - 30);
        ctx.lineTo(sx + 18, sy + 22);
        ctx.lineTo(sx - 18, sy + 22);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = paleta.paredLuz;
        ctx.beginPath();
        ctx.moveTo(sx - 10, sy - 26);
        ctx.lineTo(sx + 10, sy - 26);
        ctx.lineTo(sx + 15, sy + 18);
        ctx.lineTo(sx - 15, sy + 18);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = hexRgba(acento, 0.45);
        ctx.lineWidth = 1.4;
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(sx, sy - 20);
        ctx.lineTo(sx, sy + 12);
        ctx.moveTo(sx - 6, sy - 12);
        ctx.lineTo(sx + 6, sy - 12);
        ctx.stroke();
        ctx.fillStyle = hexRgba(acento, 0.6);
        ctx.beginPath();
        ctx.arc(sx, sy - 14, 2.2, 0, DOS_PI);
        ctx.fill();
        break;
      }
      case "arcon": {
        dibujarSombra(sx, sy + 10, 24, 7);
        ctx.fillStyle = "#3b2818";
        ctx.fillRect(sx - 20, sy - 6, 40, 20);
        ctx.fillStyle = "#54371f";
        ctx.beginPath();
        ctx.moveTo(sx - 20, sy - 6);
        ctx.quadraticCurveTo(sx, sy - 22, sx + 20, sy - 6);
        ctx.closePath();
        ctx.fill();
        ctx.strokeStyle = "#2a1a10";
        ctx.lineWidth = 1.5;
        ctx.strokeRect(sx - 18.5, sy - 4.5, 37, 17);
        ctx.fillStyle = "#2a2622";
        ctx.fillRect(sx - 16, sy - 9, 4, 22);
        ctx.fillRect(sx + 12, sy - 9, 4, 22);
        ctx.fillStyle = "#c9a35a";
        ctx.fillRect(sx - 3, sy - 2, 6, 7);
        ctx.fillStyle = "#0a0806";
        ctx.beginPath();
        ctx.arc(sx, sy, 1.3, 0, DOS_PI);
        ctx.fill();
        break;
      }
      case "libros": {
        dibujarSombra(sx, sy + 6, 18, 5);
        const colores = ["#8c3b3b", "#3b5c8c", "#6f8c3b", "#8c6f3b", "#5c3b8c", "#3b8c7a"];
        for (let i = 0; i < 5; i += 1) {
          const by = sy + 5 - i * 5;
          const bx = sx - 10 + (i % 3) * 2;
          ctx.fillStyle = colores[(i + Math.abs(Math.round(prop.x + prop.y))) % colores.length];
          ctx.fillRect(bx, by, 20, 4);
          ctx.fillStyle = "rgba(255,255,255,0.22)";
          ctx.fillRect(bx, by, 20, 1);
        }
        break;
      }
      case "planta": {
        dibujarSombra(sx, sy + 8, 14, 5);
        ctx.fillStyle = "#5a3c24";
        ctx.beginPath();
        ctx.moveTo(sx - 8, sy + 2);
        ctx.lineTo(sx + 8, sy + 2);
        ctx.lineTo(sx + 6, sy + 14);
        ctx.lineTo(sx - 6, sy + 14);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = "#2f4b35";
        ctx.beginPath();
        ctx.ellipse(sx, sy + 1, 9, 4, 0, 0, DOS_PI);
        ctx.fill();
        ctx.strokeStyle = "#476b4e";
        ctx.lineWidth = 2;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx - 14, sy - 10, sx - 10, sy - 22);
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx + 12, sy - 8, sx + 9, sy - 20);
        ctx.moveTo(sx, sy);
        ctx.quadraticCurveTo(sx - 2, sy - 14, sx + 2, sy - 26);
        ctx.stroke();
        ctx.lineCap = "butt";
        break;
      }
      case "jaula": {
        dibujarSombra(sx, sy + 12, 18, 6);
        ctx.strokeStyle = "#3c3c46";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.ellipse(sx, sy + 10, 13, 5, 0, 0, DOS_PI);
        ctx.stroke();
        ctx.beginPath();
        ctx.ellipse(sx, sy - 16, 13, 5, 0, 0, DOS_PI);
        ctx.stroke();
        for (let i = -4; i <= 4; i += 1) {
          ctx.beginPath();
          ctx.moveTo(sx + i * 3, sy - 16);
          ctx.lineTo(sx + i * 3, sy + 10);
          ctx.stroke();
        }
        ctx.fillStyle = "#c8bd9c";
        ctx.beginPath();
        ctx.arc(sx, sy + 2, 5, 0, DOS_PI);
        ctx.fill();
        ctx.fillStyle = "#1a140e";
        ctx.beginPath();
        ctx.arc(sx - 2, sy + 1, 1, 0, DOS_PI);
        ctx.arc(sx + 2, sy + 1, 1, 0, DOS_PI);
        ctx.fill();
        break;
      }
      case "espejo": {
        dibujarSombra(sx, sy + 20, 14, 6);
        ctx.fillStyle = "#3b2818";
        ctx.fillRect(sx - 2, sy + 4, 4, 14);
        ctx.fillStyle = "#5a3c24";
        ctx.beginPath();
        ctx.ellipse(sx, sy - 12, 14, 22, 0, 0, DOS_PI);
        ctx.fill();
        const reflejo = ctx.createLinearGradient(sx - 10, sy - 30, sx + 10, sy + 6);
        reflejo.addColorStop(0, "rgba(230,245,255,0.75)");
        reflejo.addColorStop(0.5, "rgba(120,170,190,0.4)");
        reflejo.addColorStop(1, "rgba(20,40,55,0.6)");
        ctx.fillStyle = reflejo;
        ctx.beginPath();
        ctx.ellipse(sx, sy - 12, 10, 18, 0, 0, DOS_PI);
        ctx.fill();
        ctx.strokeStyle = "rgba(255,255,255,0.55)";
        ctx.lineWidth = 1.4;
        ctx.beginPath();
        ctx.moveTo(sx - 5, sy - 22);
        ctx.lineTo(sx + 3, sy - 4);
        ctx.stroke();
        break;
      }
      case "armas": {
        dibujarSombra(sx, sy + 12, 24, 6);
        ctx.fillStyle = "#3b2818";
        ctx.fillRect(sx - 22, sy - 4, 44, 6);
        ctx.fillStyle = "#2a1a10";
        ctx.fillRect(sx - 20, sy + 2, 4, 10);
        ctx.fillRect(sx + 16, sy + 2, 4, 10);
        for (let i = 0; i < 3; i += 1) {
          const bx = sx - 14 + i * 12;
          ctx.strokeStyle = "#9aa0a8";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(bx, sy + 3);
          ctx.lineTo(bx + 6, sy - 24);
          ctx.stroke();
          ctx.fillStyle = "#6a4526";
          ctx.fillRect(bx - 4, sy + 1, 10, 3);
        }
        ctx.strokeStyle = "#8b6b3d";
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx + 18, sy + 2);
        ctx.lineTo(sx + 14, sy - 28);
        ctx.stroke();
        ctx.fillStyle = "#b9bec6";
        ctx.beginPath();
        ctx.moveTo(sx + 14, sy - 28);
        ctx.lineTo(sx + 17, sy - 22);
        ctx.lineTo(sx + 11, sy - 22);
        ctx.closePath();
        ctx.fill();
        break;
      }
      default: {
        ctx.fillStyle = paleta.pared;
        ctx.fillRect(sx - 6, sy - 4, 12, 8);
        break;
      }
    }
  }

  function dibujarCofre(cofre, tiempo) {
    const sx = (cofre.x + 0.5) * CELDA - camara.x;
    const sy = (cofre.y + 0.5) * CELDA - camara.y;
    if (!activo({ x: sx, y: sy })) {
      return;
    }

    const abierto = Boolean(cofre.abierto);
    const llave = cofre.tipo === "llave";
    const acento = llave ? (cofre.color || "#8ee06e") : "#f0c96e";
    const pulso = 0.5 + 0.5 * Math.sin(tiempo * 0.0024 + cofre.x * 1.3 + cofre.y * 0.7);
    const brillo = abierto ? 0.22 : 0.58 + pulso * 0.42;

    const halo = ctx.createRadialGradient(sx, sy + 4, 4, sx, sy + 4, 58);
    halo.addColorStop(0, hexRgba(acento, 0.08 + brillo * 0.2));
    halo.addColorStop(0.55, hexRgba(acento, brillo * 0.08));
    halo.addColorStop(1, hexRgba(acento, 0));
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.ellipse(sx, sy + 4, 58, 40, 0, 0, DOS_PI);
    ctx.fill();

    const tipoArte = llave ? "ornado" : cofre.tipo === "especial" ? "magico" : "madera";
    const arteCofre = ARTE_COFRES[tipoArte];
    const imagenCofre = arteCofre ? imagenesArte[abierto ? arteCofre.abierto : arteCofre.cerrado] : null;
    if (imagenCofre && imagenCofre.complete && imagenCofre.naturalWidth) {
      dibujarSombra(sx, sy + 16, 30, 10);
      const escala = Math.min(
        arteCofre.maxW / imagenCofre.naturalWidth,
        arteCofre.maxH / imagenCofre.naturalHeight
      );
      const ancho = imagenCofre.naturalWidth * escala;
      const alto = imagenCofre.naturalHeight * escala;
      const baseY = sy + arteCofre.base;
      ctx.drawImage(imagenCofre, sx - ancho / 2, baseY - alto, ancho, alto);
      if (!abierto) {
        for (let i = 0; i < 3; i += 1) {
          const fase = tiempo * 0.0018 + i * 2.1 + cofre.x * 0.13;
          const pulsoAlto = 0.5 + 0.5 * Math.sin(fase);
          ctx.globalAlpha = 0.16 + pulsoAlto * 0.44;
          ctx.fillStyle = acento;
          ctx.beginPath();
          ctx.arc(
            sx + Math.cos(fase * 1.4 + i) * (ancho * 0.34 + i * 4),
            baseY - alto - 6 - pulsoAlto * 18,
            1.1 + (i % 2) * 0.7,
            0,
            DOS_PI
          );
          ctx.fill();
        }
        ctx.globalAlpha = 1;
      }
      return;
    }

    dibujarSombra(sx, sy + 18, 30, 10);

    ctx.fillStyle = "#150c07";
    ctx.fillRect(sx - 20, sy + 16, 6, 7);
    ctx.fillRect(sx + 14, sy + 16, 6, 7);

    const cuerpo = ctx.createLinearGradient(sx - 24, sy - 4, sx + 24, sy + 20);
    cuerpo.addColorStop(0, "#241208");
    cuerpo.addColorStop(0.28, "#6b3c1d");
    cuerpo.addColorStop(0.52, "#8a552b");
    cuerpo.addColorStop(0.76, "#5a3118");
    cuerpo.addColorStop(1, "#2a150b");
    ctx.fillStyle = cuerpo;
    ctx.beginPath();
    ctx.moveTo(sx - 23, sy - 1);
    ctx.lineTo(sx + 23, sy - 1);
    ctx.lineTo(sx + 20, sy + 20);
    ctx.lineTo(sx - 20, sy + 20);
    ctx.closePath();
    ctx.fill();

    const panel = ctx.createLinearGradient(0, sy + 2, 0, sy + 19);
    panel.addColorStop(0, "#3b2110");
    panel.addColorStop(0.45, "#754522");
    panel.addColorStop(1, "#2d170c");
    ctx.fillStyle = panel;
    ctx.fillRect(sx - 19, sy + 3, 38, 16);
    ctx.strokeStyle = "rgba(20, 10, 5, 0.85)";
    ctx.lineWidth = 1;
    ctx.strokeRect(sx - 19.5, sy + 2.5, 39, 17);

    if (abierto) {
      ctx.fillStyle = "#090604";
      ctx.beginPath();
      ctx.moveTo(sx - 19, sy + 2);
      ctx.quadraticCurveTo(sx, sy - 7, sx + 19, sy + 2);
      ctx.lineTo(sx + 17, sy + 7);
      ctx.quadraticCurveTo(sx, sy - 1, sx - 17, sy + 7);
      ctx.closePath();
      ctx.fill();

      const interior = ctx.createRadialGradient(sx, sy + 2, 1, sx, sy + 2, 17);
      interior.addColorStop(0, hexRgba(acento, abierto ? 0.3 : 0.8));
      interior.addColorStop(1, hexRgba(acento, 0));
      ctx.fillStyle = interior;
      ctx.beginPath();
      ctx.ellipse(sx, sy + 2, 17, 7, 0, 0, DOS_PI);
      ctx.fill();

      ctx.save();
      ctx.translate(sx - 2, sy - 2);
      ctx.rotate(-0.54);
      const tapaAbierta = ctx.createLinearGradient(0, -26, 0, 2);
      tapaAbierta.addColorStop(0, "#8a552b");
      tapaAbierta.addColorStop(0.5, "#5a3118");
      tapaAbierta.addColorStop(1, "#2a150b");
      ctx.fillStyle = tapaAbierta;
      ctx.beginPath();
      ctx.moveTo(-22, 1);
      ctx.bezierCurveTo(-22, -17, -13, -24, 0, -24);
      ctx.bezierCurveTo(13, -24, 22, -17, 22, 1);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(12, 6, 3, 0.8)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.strokeStyle = hexRgba(acento, 0.5);
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-18, -2);
      ctx.bezierCurveTo(-17, -14, -9, -20, 0, -20);
      ctx.bezierCurveTo(9, -20, 17, -14, 18, -2);
      ctx.stroke();
      ctx.restore();
    } else {
      const tapa = ctx.createLinearGradient(0, sy - 26, 0, sy + 3);
      tapa.addColorStop(0, "#9b6333");
      tapa.addColorStop(0.35, "#70411f");
      tapa.addColorStop(0.72, "#4d2a14");
      tapa.addColorStop(1, "#28140a");
      ctx.fillStyle = tapa;
      ctx.beginPath();
      ctx.moveTo(sx - 23, sy + 2);
      ctx.bezierCurveTo(sx - 23, sy - 17, sx - 13, sy - 25, sx, sy - 25);
      ctx.bezierCurveTo(sx + 13, sy - 25, sx + 23, sy - 17, sx + 23, sy + 2);
      ctx.closePath();
      ctx.fill();

      ctx.strokeStyle = "rgba(255, 220, 160, 0.22)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.moveTo(sx - 19, sy - 2);
      ctx.bezierCurveTo(sx - 18, sy - 16, sx - 10, sy - 22, sx, sy - 22);
      ctx.bezierCurveTo(sx + 10, sy - 22, sx + 18, sy - 16, sx + 19, sy - 2);
      ctx.stroke();

      ctx.strokeStyle = "rgba(18, 9, 5, 0.78)";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(sx - 22.5, sy + 2);
      ctx.bezierCurveTo(sx - 22.5, sy - 16.5, sx - 13, sy - 24.5, sx, sy - 24.5);
      ctx.bezierCurveTo(sx + 13, sy - 24.5, sx + 22.5, sy - 16.5, sx + 22.5, sy + 2);
      ctx.stroke();
    }

    const hierro = ctx.createLinearGradient(sx - 18, 0, sx + 18, 0);
    hierro.addColorStop(0, "#251c17");
    hierro.addColorStop(0.5, "#7b6b59");
    hierro.addColorStop(1, "#211812");
    ctx.fillStyle = hierro;
    ctx.fillRect(sx - 16, sy - 3, 4, 22);
    ctx.fillRect(sx + 12, sy - 3, 4, 22);
    ctx.fillStyle = "rgba(0, 0, 0, 0.58)";
    ctx.fillRect(sx - 16, sy + 3, 32, 3);
    ctx.fillRect(sx - 16, sy + 13, 32, 3);

    ctx.fillStyle = "rgba(255, 226, 170, 0.42)";
    [-14, 14].forEach(function (dx) {
      [1, 8, 15].forEach(function (dy) {
        ctx.beginPath();
        ctx.arc(sx + dx, sy + dy, 0.9, 0, DOS_PI);
        ctx.fill();
      });
    });

    const cerradura = ctx.createLinearGradient(sx - 6, sy + 5, sx + 6, sy + 15);
    cerradura.addColorStop(0, "#ffe9a8");
    cerradura.addColorStop(0.45, "#c89a45");
    cerradura.addColorStop(1, "#6c4a1e");
    ctx.fillStyle = cerradura;
    ctx.beginPath();
    ctx.moveTo(sx - 6, sy + 5);
    ctx.lineTo(sx + 6, sy + 5);
    ctx.lineTo(sx + 5, sy + 15);
    ctx.quadraticCurveTo(sx, sy + 18, sx - 5, sy + 15);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(44, 24, 8, 0.8)";
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = "#160d08";
    ctx.beginPath();
    ctx.arc(sx, sy + 10, 1.9, 0, DOS_PI);
    ctx.fill();
    ctx.fillRect(sx - 0.8, sy + 10, 1.6, 4);

    if (llave) {
      const gema = ctx.createRadialGradient(sx - 2, sy - 12, 1, sx, sy - 12, 7);
      gema.addColorStop(0, "#ffffff");
      gema.addColorStop(0.3, hexRgba(acento, 0.95));
      gema.addColorStop(1, hexRgba(acento, 0.18));
      ctx.fillStyle = gema;
      ctx.beginPath();
      ctx.moveTo(sx, sy - 19);
      ctx.lineTo(sx + 6, sy - 12);
      ctx.lineTo(sx, sy - 5);
      ctx.lineTo(sx - 6, sy - 12);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = hexRgba(acento, 0.8);
      ctx.lineWidth = 1;
      ctx.stroke();
    } else {
      ctx.fillStyle = "rgba(255, 232, 170, 0.82)";
      ctx.beginPath();
      ctx.arc(sx, sy - 12, 2.4, 0, DOS_PI);
      ctx.fill();
      ctx.strokeStyle = "rgba(215, 173, 85, 0.75)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(sx, sy - 12, 5, 0, DOS_PI);
      ctx.stroke();
    }

    if (!abierto) {
      for (let i = 0; i < 3; i += 1) {
        const fase = tiempo * 0.0018 + i * 2.1 + cofre.x * 0.13;
        const alto = 0.5 + 0.5 * Math.sin(fase);
        const destelloX = sx + Math.cos(fase * 1.4 + i) * (18 + i * 5);
        const destelloY = sy - 10 - alto * 24;
        ctx.globalAlpha = 0.18 + alto * 0.48;
        ctx.fillStyle = acento;
        ctx.beginPath();
        ctx.arc(destelloX, destelloY, 1.2 + (i % 2) * 0.7, 0, DOS_PI);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    }
  }

  function dibujarCofreEn(capa, cofre, tiempo) {
    if (!capa) {
      return;
    }
    const anterior = ctx;
    ctx = capa;
    try {
      dibujarCofre(cofre, tiempo);
    } finally {
      ctx = anterior;
    }
  }

  function dibujarHojaPuerta(x, y, ancho, alto, lado, estilo) {
    const altoSeguro = Math.max(8, alto);
    const grad = ctx.createLinearGradient(0, y, 0, y + altoSeguro);
    grad.addColorStop(0, estilo.maderaLuz);
    grad.addColorStop(0.45, estilo.madera);
    grad.addColorStop(1, estilo.maderaSombra);
    ctx.fillStyle = grad;
    ctx.fillRect(x, y, ancho, altoSeguro);

    ctx.strokeStyle = "rgba(0,0,0,0.35)";
    ctx.lineWidth = 1;
    for (let i = 1; i < 4; i += 1) {
      const gy = y + (altoSeguro / 4) * i;
      ctx.beginPath();
      ctx.moveTo(x + 1, gy);
      ctx.lineTo(x + ancho - 1, gy);
      ctx.stroke();
    }
    ctx.fillStyle = "rgba(255,220,160,0.12)";
    ctx.fillRect(x, y, ancho, 1);

    [0.22, 0.78].forEach(function (p) {
      const bx = x + ancho * p - 2;
      ctx.fillStyle = estilo.hierro;
      ctx.fillRect(bx, y - 1, 5, altoSeguro + 2);
      ctx.fillStyle = estilo.hierroLuz;
      ctx.fillRect(bx, y, 1, altoSeguro);
      ctx.beginPath();
      ctx.arc(bx + 2.5, y + 4, 1.2, 0, DOS_PI);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(bx + 2.5, y + altoSeguro - 4, 1.2, 0, DOS_PI);
      ctx.fill();
    });

    const hx = lado < 0 ? x : x + ancho - 6;
    ctx.fillStyle = estilo.hierro;
    ctx.fillRect(hx, y + 3, 6, 7);
    ctx.fillRect(hx, y + altoSeguro - 10, 6, 7);
    ctx.fillStyle = estilo.hierroLuz;
    ctx.fillRect(hx + 1, y + 4, 1, 5);
    ctx.fillRect(hx + 1, y + altoSeguro - 9, 1, 5);

    const hxC = lado < 0 ? x + ancho - 2 : x + 2;
    ctx.strokeStyle = estilo.hierroLuz;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(hxC, y + altoSeguro / 2, 2.6, 0, DOS_PI);
    ctx.stroke();

    if (lado > 0 && estilo.cerradura) {
      ctx.fillStyle = estilo.hierro;
      ctx.fillRect(x + 2, y + altoSeguro / 2 - 6, 6, 12);
      ctx.fillStyle = "#0a0806";
      ctx.beginPath();
      ctx.arc(x + 5, y + altoSeguro / 2 - 2, 1.2, 0, DOS_PI);
      ctx.fill();
      ctx.fillRect(x + 4.5, y + altoSeguro / 2 - 1, 1, 3);
    }
  }

  function dibujarPuerta(puerta, tiempo) {
    const x = puerta.x * CELDA;
    const y = puerta.y * CELDA;
    const w = puerta.w * CELDA;
    const h = puerta.h * CELDA;
    const sx = x - camara.x;
    const sy = y - camara.y;
    if (!activo({ x: sx, y: sy })) {
      return;
    }

    const vertical = puerta.h > puerta.w;
    const paleta = paletaDe(puerta.regionId);
    const acento = puerta.locked ? puerta.color : paleta.acento;
    const estilo = {
      madera: puerta.locked ? "#2a1d1b" : "#4a2f1b",
      maderaLuz: puerta.locked ? "#43302b" : "#6f4a28",
      maderaSombra: puerta.locked ? "#150e0d" : "#2a1a0e",
      hierro: "#27231f",
      hierroLuz: "#6c6354",
      cerradura: puerta.locked,
    };
    const marcoX = vertical ? 8 : 10;
    const marcoY = vertical ? 10 : 8;
    const cx = sx + w / 2;
    const cy = sy + h / 2;

    ctx.save();
    ctx.fillStyle = "rgba(0,0,0,0.5)";
    ctx.fillRect(sx + 2, sy + 4, w - 4, h - 4);
    ctx.fillStyle = paleta.paredSombra;
    ctx.fillRect(sx, sy, w, h);

    if (vertical) {
      for (let i = 0; i < h; i += 24) {
        const altoBloque = Math.min(24, h - i);
        ctx.fillStyle = Math.floor(i / 24) % 2 === 0 ? paleta.pared : paleta.paredLuz;
        ctx.fillRect(sx, sy + i, marcoX, altoBloque);
        ctx.fillStyle = Math.floor(i / 24) % 2 === 0 ? paleta.paredLuz : paleta.pared;
        ctx.fillRect(sx + w - marcoX, sy + i, marcoX, altoBloque);
        ctx.strokeStyle = "rgba(0,0,0,0.28)";
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + 0.5, sy + i + 0.5, marcoX - 1, altoBloque - 1);
        ctx.strokeRect(sx + w - marcoX + 0.5, sy + i + 0.5, marcoX - 1, altoBloque - 1);
      }
      ctx.fillStyle = paleta.paredLuz;
      ctx.fillRect(sx, sy, w, marcoY);
      ctx.fillRect(sx, sy + h - marcoY, w, marcoY);
    } else {
      for (let i = 0; i < w; i += 24) {
        const anchoBloque = Math.min(24, w - i);
        ctx.fillStyle = Math.floor(i / 24) % 2 === 0 ? paleta.pared : paleta.paredLuz;
        ctx.fillRect(sx + i, sy, anchoBloque, marcoY);
        ctx.fillStyle = Math.floor(i / 24) % 2 === 0 ? paleta.paredLuz : paleta.pared;
        ctx.fillRect(sx + i, sy + h - marcoY, anchoBloque, marcoY);
        ctx.strokeStyle = "rgba(0,0,0,0.28)";
        ctx.lineWidth = 1;
        ctx.strokeRect(sx + i + 0.5, sy + 0.5, anchoBloque - 1, marcoY - 1);
        ctx.strokeRect(sx + i + 0.5, sy + h - marcoY + 0.5, anchoBloque - 1, marcoY - 1);
      }
      ctx.fillStyle = paleta.paredLuz;
      ctx.fillRect(sx, sy, marcoX, h);
      ctx.fillRect(sx + w - marcoX, sy, marcoX, h);
    }

    ctx.fillStyle = puerta.abierta ? "#17120d" : "#070504";
    ctx.fillRect(sx + marcoX, sy + marcoY, w - 2 * marcoX, h - 2 * marcoY);

    if (puerta.locked && !puerta.abierta) {
      const pulso = 0.42 + Math.sin(tiempo * 0.004 + puerta.x) * 0.16;
      ctx.save();
      ctx.beginPath();
      ctx.rect(sx, sy, w, h);
      ctx.clip();
      const brillo = ctx.createRadialGradient(cx, cy, 2, cx, cy, Math.max(w, h) * 0.55);
      brillo.addColorStop(0, hexRgba(acento, pulso * 0.55));
      brillo.addColorStop(1, hexRgba(acento, 0));
      ctx.fillStyle = brillo;
      ctx.fillRect(sx, sy, w, h);
      ctx.restore();

      ctx.fillStyle = hexRgba(acento, 0.8);
      [[sx + 5, sy + 5], [sx + w - 5, sy + 5], [sx + 5, sy + h - 5], [sx + w - 5, sy + h - 5]]
        .forEach(function (punto) {
          ctx.beginPath();
          ctx.arc(punto[0], punto[1], 2, 0, DOS_PI);
          ctx.fill();
        });
    }

    if (puerta.abierta) {
      const gradienteUmbral = ctx.createLinearGradient(
        vertical ? sx + marcoX : sx,
        vertical ? sy : sy + marcoY,
        vertical ? sx + w - marcoX : sx + w,
        vertical ? sy : sy + h - marcoY
      );
      gradienteUmbral.addColorStop(0, "rgba(20,16,12,0.9)");
      gradienteUmbral.addColorStop(0.5, hexRgba(acento, 0.12));
      gradienteUmbral.addColorStop(1, "rgba(20,16,12,0.9)");
      ctx.fillStyle = gradienteUmbral;
      ctx.fillRect(sx + marcoX, sy + marcoY, w - 2 * marcoX, h - 2 * marcoY);

      ctx.strokeStyle = hexRgba(acento, 0.22);
      ctx.lineWidth = 1;
      for (let i = 1; i < 4; i += 1) {
        ctx.beginPath();
        if (vertical) {
          const gy = sy + marcoY + ((h - 2 * marcoY) / 4) * i;
          ctx.moveTo(sx + marcoX, gy);
          ctx.lineTo(sx + w - marcoX, gy);
        } else {
          const gx = sx + marcoX + ((w - 2 * marcoX) / 4) * i;
          ctx.moveTo(gx, sy + marcoY);
          ctx.lineTo(gx, sy + h - marcoY);
        }
        ctx.stroke();
      }

      if (vertical) {
        const anchoHoja = w - 2 * marcoX - 4;
        dibujarHojaPuerta(sx + marcoX + 2, sy + marcoY + 2, anchoHoja, 9, -1, estilo);
        dibujarHojaPuerta(sx + marcoX + 2, sy + h - marcoY - 11, anchoHoja, 9, 1, estilo);
      } else {
        const largoHoja = h - 2 * marcoY - 4;
        ctx.save();
        ctx.translate(sx + marcoX + 7, sy + h / 2);
        ctx.rotate(Math.PI / 2);
        dibujarHojaPuerta(-largoHoja / 2, -5, largoHoja, 10, -1, estilo);
        ctx.restore();
        ctx.save();
        ctx.translate(sx + w - marcoX - 7, sy + h / 2);
        ctx.rotate(Math.PI / 2);
        dibujarHojaPuerta(-largoHoja / 2, -5, largoHoja, 10, 1, estilo);
        ctx.restore();
      }

      ctx.restore();
      return;
    }

    const largoAbertura = (vertical ? h : w) - 2 * marcoY;
    const grosor = (vertical ? w : h) - 2 * marcoX;
    const medio = largoAbertura / 2;
    const hueco = 1.5;

    ctx.save();
    ctx.translate(cx, cy);
    if (vertical) {
      ctx.rotate(Math.PI / 2);
    }
    dibujarHojaPuerta(-medio, -grosor / 2, medio - hueco, grosor, -1, estilo);
    dibujarHojaPuerta(hueco, -grosor / 2, medio - hueco, grosor, 1, estilo);
    ctx.fillStyle = "rgba(0,0,0,0.55)";
    ctx.fillRect(-hueco, -grosor / 2, hueco * 2, grosor);

    if (puerta.locked) {
      const pulso = 0.55 + Math.sin(tiempo * 0.004 + puerta.x) * 0.2;
      const enlaces = 7;
      ctx.strokeStyle = "#6d6455";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(-medio * 0.82, -grosor / 2 + 2);
      ctx.lineTo(medio * 0.82, grosor / 2 - 2);
      ctx.moveTo(-medio * 0.82, grosor / 2 - 2);
      ctx.lineTo(medio * 0.82, -grosor / 2 + 2);
      ctx.stroke();
      for (let i = 0; i < enlaces; i += 1) {
        const t = (i + 0.5) / enlaces;
        const lx = -medio * 0.82 + t * medio * 1.64;
        const ly = -grosor / 2 + 2 + t * (grosor - 4);
        ctx.fillStyle = i % 2 === 0 ? "#8a8271" : "#3a352d";
        ctx.beginPath();
        ctx.arc(lx, ly, 1.8, 0, DOS_PI);
        ctx.fill();
        ctx.beginPath();
        ctx.arc(lx, -ly, 1.8, 0, DOS_PI);
        ctx.fill();
      }

      ctx.fillStyle = "#2a2622";
      ctx.fillRect(-6, -4, 12, 12);
      ctx.strokeStyle = "#8a8271";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, -4, 5, Math.PI, 0);
      ctx.stroke();
      ctx.fillStyle = "#0a0806";
      ctx.beginPath();
      ctx.arc(0, 1, 1.5, 0, DOS_PI);
      ctx.fill();
      ctx.fillRect(-0.5, 1, 1, 3);

      ctx.strokeStyle = hexRgba(acento, 0.7);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, 15 + pulso * 3, 0, DOS_PI);
      ctx.stroke();
      for (let i = 0; i < 4; i += 1) {
        const angulo = tiempo * 0.0007 + (i * Math.PI) / 2;
        ctx.fillStyle = hexRgba(acento, 0.85);
        ctx.beginPath();
        ctx.arc(Math.cos(angulo) * 18, Math.sin(angulo) * 18, 1.8, 0, DOS_PI);
        ctx.fill();
      }
    }
    ctx.restore();
    ctx.restore();
  }

  function dibujarPedestal(pedestal, tiempo, contexto) {
    const capa = contexto || ctx;
    if (!capa) {
      return;
    }
    const px = (pedestal.x + 0.5) * CELDA;
    const py = (pedestal.y + 0.5) * CELDA;
    const sx = px - camara.x;
    const sy = py - camara.y;
    if (!activo({ x: sx, y: sy })) {
      return;
    }
    const paleta = paletaDe(pedestal.regionId);
    if (!contexto) {
      dibujarSombra(sx, sy + 16, 24, 8);
    }
    capa.fillStyle = paleta.paredLuz;
    capa.fillRect(sx - 20, sy, 40, 16);
    capa.fillStyle = paleta.pared;
    capa.fillRect(sx - 15, sy - 24, 30, 26);
    capa.fillStyle = paleta.paredLuz;
    capa.fillRect(sx - 22, sy - 30, 44, 8);

    if (pedestal.completado) {
      const flotar = Math.sin(tiempo * 0.002 + pedestal.x) * 3;
      const brillo = capa.createRadialGradient(sx, sy - 50 + flotar, 3, sx, sy - 50 + flotar, 50);
      brillo.addColorStop(0, hexRgba(pedestal.color, 0.65));
      brillo.addColorStop(1, hexRgba(pedestal.color, 0));
      capa.fillStyle = brillo;
      capa.beginPath();
      capa.arc(sx, sy - 50 + flotar, 50, 0, DOS_PI);
      capa.fill();
      capa.fillStyle = pedestal.color;
      capa.beginPath();
      capa.moveTo(sx, sy - 70 + flotar);
      capa.lineTo(sx + 13, sy - 50 + flotar);
      capa.lineTo(sx, sy - 30 + flotar);
      capa.lineTo(sx - 13, sy - 50 + flotar);
      capa.closePath();
      capa.fill();
      capa.fillStyle = "rgba(255,255,255,0.7)";
      capa.beginPath();
      capa.moveTo(sx, sy - 66 + flotar);
      capa.lineTo(sx + 5, sy - 50 + flotar);
      capa.lineTo(sx, sy - 44 + flotar);
      capa.closePath();
      capa.fill();
    } else {
      capa.strokeStyle = hexRgba(pedestal.color, 0.4);
      capa.lineWidth = 2;
      capa.beginPath();
      capa.arc(sx, sy - 44, 12, 0, DOS_PI);
      capa.stroke();
      capa.setLineDash([4, 4]);
      capa.beginPath();
      capa.arc(sx, sy - 44, 20, tiempo * 0.001, tiempo * 0.001 + Math.PI * 1.6);
      capa.stroke();
      capa.setLineDash([]);
    }
  }

  function dibujarLetreros() {
    if (!ctx || !mundo) {
      return;
    }
    ctx.save();
    ctx.textAlign = "center";
    mundo.letreros.forEach(function (letrero) {
      const px = (letrero.x + 0.5) * CELDA;
      const py = (letrero.y + 0.5) * CELDA;
      const tile = tileEn(px, py);
      if (!tileDescubierto(tile.x, tile.y)) {
        return;
      }
      const sx = px - camara.x;
      const sy = py - camara.y;
      if (!activo({ x: sx, y: sy })) {
        return;
      }
      ctx.font = "600 14px Georgia, 'Times New Roman', serif";
      ctx.fillStyle = hexRgba(letrero.color, 0.78);
      ctx.shadowColor = "rgba(0,0,0,0.9)";
      ctx.shadowBlur = 6;
      ctx.fillText(letrero.texto, sx, sy);
      ctx.font = "500 10px Georgia, 'Times New Roman', serif";
      ctx.fillStyle = "rgba(235,225,200,0.42)";
      ctx.fillText(letrero.sub, sx, sy + 14);
    });
    ctx.restore();
  }

  function borrarLuz(contexto, x, y, radio, fuerza) {
    const gradiente = contexto.createRadialGradient(x, y, 0, x, y, radio);
    gradiente.addColorStop(0, "rgba(0,0,0," + fuerza + ")");
    gradiente.addColorStop(0.5, "rgba(0,0,0," + fuerza * 0.72 + ")");
    gradiente.addColorStop(1, "rgba(0,0,0,0)");
    contexto.fillStyle = gradiente;
    contexto.beginPath();
    contexto.arc(x, y, radio, 0, DOS_PI);
    contexto.fill();
  }

  function dibujarOscuridad(tiempo) {
    if (!sctx || !ctx) {
      return;
    }
    sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    sctx.clearRect(0, 0, anchoVista, altoVista);
    sctx.fillStyle = "rgba(3,4,9,0.8)";
    sctx.fillRect(0, 0, anchoVista, altoVista);
    sctx.globalCompositeOperation = "destination-out";

    const jugadorX = jugador.x - camara.x;
    const jugadorY = jugador.y - camara.y;
    const pulso = 1 + Math.sin(tiempo * 0.003) * 0.04;
    borrarLuz(sctx, jugadorX, jugadorY, RADIO_LUZ_JUGADOR * pulso, 1);

    mundo.luces.forEach(function (luz) {
      const sx = luz.x - camara.x;
      const sy = luz.y - camara.y;
      if (!activo({ x: sx, y: sy })) {
        return;
      }
      const parpadeo = 0.9 + Math.sin(tiempo * 0.008 + luz.x * 0.05) * 0.1;
      borrarLuz(sctx, sx, sy, luz.radio * parpadeo, luz.fuerza);
    });

    sctx.globalCompositeOperation = "source-over";
    ctx.drawImage(sombra, 0, 0, sombra.width, sombra.height, 0, 0, anchoVista, altoVista);
  }

  function dibujarBrillo(tiempo) {
    if (!ctx || !mundo) {
      return;
    }
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    const jugadorX = jugador.x - camara.x;
    const jugadorY = jugador.y - camara.y;
    const calor = ctx.createRadialGradient(jugadorX, jugadorY, 0, jugadorX, jugadorY, 240);
    calor.addColorStop(0, "rgba(255,208,140,0.16)");
    calor.addColorStop(1, "rgba(255,208,140,0)");
    ctx.fillStyle = calor;
    ctx.beginPath();
    ctx.arc(jugadorX, jugadorY, 240, 0, DOS_PI);
    ctx.fill();

    mundo.luces.forEach(function (luz) {
      if (!luz || !luz.fuerza) {
        return;
      }
      const sx = luz.x - camara.x;
      const sy = luz.y - camara.y;
      if (!activo({ x: sx, y: sy })) {
        return;
      }
      const parpadeo = 0.82 + Math.sin(tiempo * 0.007 + luz.x * 0.07) * 0.18;
      const gradiente = ctx.createRadialGradient(sx, sy, 0, sx, sy, luz.radio * 0.9);
      gradiente.addColorStop(0, hexRgba(luz.color, 0.1 * parpadeo));
      gradiente.addColorStop(1, hexRgba(luz.color, 0));
      ctx.fillStyle = gradiente;
      ctx.beginPath();
      ctx.arc(sx, sy, luz.radio * 0.9, 0, DOS_PI);
      ctx.fill();
    });

    ctx.restore();
  }

  function dibujarParticulas(tiempo) {
    if (!ctx || !mundo) {
      return;
    }
    const region = mundo.obtenerRegion(jugador.x, jugador.y);
    const paleta = region ? paletaDe(region.id) : paletaDe("hub");
    ctx.save();
    ctx.globalCompositeOperation = "lighter";
    for (let i = 0; i < 34; i += 1) {
      const fase = tiempo * 0.00024 * (0.6 + (i % 5) * 0.16) + i * 1.37;
      const x = ((i * 137.3 + fase * 42) % (anchoVista + 120)) - 60;
      const y = ((i * 83.7 + Math.sin(fase) * 28 + tiempo * 0.006 * (1 + (i % 3))) % (altoVista + 120)) - 60;
      const alfa = 0.05 + 0.11 * (0.5 + 0.5 * Math.sin(fase * 2.2));
      ctx.fillStyle = hexRgba(paleta.acento, alfa);
      ctx.beginPath();
      ctx.arc(x, y, 0.9 + (i % 3) * 0.5, 0, DOS_PI);
      ctx.fill();
    }
    let brasas = 0;
    for (let i = 0; i < mundo.luces.length && brasas < 10; i += 1) {
      const luz = mundo.luces[(i * 7 + Math.floor(tiempo * 0.0005)) % mundo.luces.length];
      if (!luz || !luz.fuerza) {
        continue;
      }
      const sx = luz.x - camara.x;
      const sy = luz.y - camara.y;
      if (!activo({ x: sx, y: sy })) {
        continue;
      }
      brasas += 1;
      for (let k = 0; k < 2; k += 1) {
        const fase = tiempo * 0.0011 + brasas * 0.9 + k * 2.3;
        const ox = Math.sin(fase * 1.7) * 10;
        const oy = -((fase * 16) % 34);
        ctx.fillStyle = hexRgba(luz.color || "#ffb15e", 0.22 + 0.18 * Math.sin(fase * 3));
        ctx.beginPath();
        ctx.arc(sx + ox, sy + oy, 1.2, 0, DOS_PI);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function dibujarTorbellino(tiempo) {
    if (!pctx || !llegadaTorbellino.activa) {
      return;
    }
    const transcurrido = tiempo - llegadaTorbellino.inicio;
    const avance = limitar(transcurrido / llegadaTorbellino.duracion, 0, 1);
    const entrada = limitar(avance / 0.16, 0, 1);
    const salida = limitar((1 - avance) / 0.22, 0, 1);
    const alfa = Math.min(entrada, salida);
    if (alfa <= 0) {
      return;
    }
    const px = jugador.x - camara.x;
    const py = jugador.y - camara.y;
    const giro = transcurrido * 0.0048;

    pctx.save();
    pctx.translate(px, py - 28);
    pctx.globalAlpha = alfa;
    pctx.globalCompositeOperation = "lighter";

    const halo = pctx.createRadialGradient(0, -16, 2, 0, -16, 86);
    halo.addColorStop(0, "rgba(220,236,255,0.28)");
    halo.addColorStop(0.45, "rgba(150,196,255,0.14)");
    halo.addColorStop(1, "rgba(80,140,220,0)");
    pctx.fillStyle = halo;
    pctx.beginPath();
    pctx.arc(0, -16, 86, 0, DOS_PI);
    pctx.fill();

    for (let i = 0; i < 7; i += 1) {
      const nivel = i / 6;
      const radio = 15 + nivel * 40 + Math.sin(giro * 3 + i) * 3;
      const y = -58 + nivel * 78;
      const inclinacion = Math.sin(giro * 2 + i * 1.4) * 0.24;
      pctx.save();
      pctx.translate(0, y);
      pctx.rotate(inclinacion);
      pctx.strokeStyle = "rgba(194,224,255," + (0.22 + (1 - nivel) * 0.24) + ")";
      pctx.lineWidth = 1.3 + (1 - nivel) * 1.4;
      pctx.beginPath();
      pctx.ellipse(0, 0, radio, radio * 0.34, 0, giro + i * 0.8, giro + i * 0.8 + 2.2);
      pctx.stroke();
      pctx.restore();
    }

    for (let i = 0; i < 22; i += 1) {
      const fase = giro * 2.4 + i * 2.39;
      const nivel = ((i / 22) + avance * 1.7) % 1;
      const radio = 12 + (1 - nivel) * 48;
      const x = Math.cos(fase) * radio;
      const y = -62 + nivel * 82 + Math.sin(fase * 1.7) * 5;
      pctx.fillStyle = "rgba(226,240,255," + (0.18 + (1 - nivel) * 0.5) + ")";
      pctx.beginPath();
      pctx.arc(x, y, 0.8 + (1 - nivel) * 1.5, 0, DOS_PI);
      pctx.fill();
    }

    pctx.strokeStyle = "rgba(230,244,255," + (0.28 + Math.sin(giro * 4) * 0.12) + ")";
    pctx.lineWidth = 2;
    pctx.beginPath();
    pctx.ellipse(0, 20, 18 + avance * 16, 6 + avance * 4, 0, 0, DOS_PI);
    pctx.stroke();
    pctx.restore();
  }

  function dibujarAltarMoxesEn(contexto, prop, sx, sy, tiempo) {
    const anterior = ctx;
    ctx = contexto;
    dibujarAltarMoxes(prop, sx, sy, tiempo);
    ctx = anterior;
  }

  function dibujarPrimerPlano(tiempo) {
    if (!pctx) {
      return;
    }
    pctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    pctx.clearRect(0, 0, anchoVista, altoVista);
    if (!mundo) {
      return;
    }
    const delante = [];
    mundo.props.forEach(function (prop) {
      if (prop.muro) {
        return;
      }
      const mundoY = (prop.y + 0.5) * CELDA;
      if (mundoY <= jugador.y + 6) {
        return;
      }
      const arte = arteDeProp(prop);
      if (!arte || arte.plano || arte.maxH < 38) {
        return;
      }
      const sx = (prop.x + 0.5) * CELDA - camara.x;
      const sy = (prop.y + 0.5) * CELDA - camara.y;
      if (!propEnVista(sx, sy)) {
        return;
      }
      delante.push({ tipo: "prop", y: prop.y, item: prop });
    });
    mundo.pedestales.forEach(function (pedestal) {
      const sx = (pedestal.x + 0.5) * CELDA - camara.x;
      const sy = (pedestal.y + 0.5) * CELDA - camara.y;
      const mundoY = (pedestal.y + 0.5) * CELDA;
      if (mundoY <= jugador.y + 6 || !propEnVista(sx, sy)) {
        return;
      }
      delante.push({ tipo: "pedestal", y: pedestal.y, item: pedestal });
    });
    cofres.forEach(function (cofre) {
      const sx = (cofre.x + 0.5) * CELDA - camara.x;
      const sy = (cofre.y + 0.5) * CELDA - camara.y;
      const mundoY = (cofre.y + 0.5) * CELDA;
      if (mundoY <= jugador.y + 6 || !activo({ x: sx, y: sy })) {
        return;
      }
      delante.push({ tipo: "cofre", y: cofre.y, item: cofre });
    });
    if (delante.length) {
      delante.sort(function (a, b) {
        return a.y - b.y;
      });
      delante.forEach(function (entrada) {
        if (entrada.tipo === "prop") {
          const sx = (entrada.item.x + 0.5) * CELDA - camara.x;
          const sy = (entrada.item.y + 0.5) * CELDA - camara.y;
          if (entrada.item.tipo === "altar_moxes") {
            dibujarAltarMoxesEn(pctx, entrada.item, sx, sy, tiempo);
          } else {
            dibujarArteProp(entrada.item, sx, sy, tiempo, pctx, { sinSombra: true });
          }
        } else if (entrada.tipo === "cofre") {
          dibujarCofreEn(pctx, entrada.item, tiempo);
        } else {
          dibujarPedestal(entrada.item, tiempo, pctx);
        }
      });
      pctx.save();
      pctx.globalCompositeOperation = "source-atop";
      pctx.fillStyle = "rgba(3,4,9,0.34)";
      pctx.fillRect(0, 0, anchoVista, altoVista);
      pctx.restore();
    }

    dibujarTorbellino(tiempo);
  }

  function dibujarEscena(tiempo) {
    if (!ctx || !mundo) {
      return;
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, anchoVista, altoVista);
    ctx.fillStyle = "#04050a";
    ctx.fillRect(0, 0, anchoVista, altoVista);

    const inicioX = Math.max(0, Math.floor(camara.x / CELDA) - 1);
    const finX = Math.min(mundo.columnas - 1, Math.ceil((camara.x + anchoVista) / CELDA) + 1);
    const inicioY = Math.max(0, Math.floor(camara.y / CELDA) - 1);
    const finY = Math.min(mundo.filas - 1, Math.ceil((camara.y + altoVista) / CELDA) + 1);

    for (let cy = inicioY; cy <= finY; cy += 1) {
      for (let cx = inicioX; cx <= finX; cx += 1) {
        const indice = cy * mundo.columnas + cx;
        const sx = cx * CELDA - camara.x;
        const sy = cy * CELDA - camara.y;
        if (mundo.suelo[indice]) {
          dibujarSuelo(sx, sy, cx, cy, paletaPorIndice(mundo.rejillaRegion[indice]));
        } else if (mundo.paredRegion[indice] >= 0) {
          dibujarPared(sx, sy, cx, cy, mundo.paredRegion[indice]);
        }
      }
    }

    mundo.alfombras.forEach(dibujarAlfombra);

    const planos = [];
    const entidades = [];
    mundo.props.forEach(function (prop) {
      const px = (prop.x + 0.5) * CELDA - camara.x;
      const py = (prop.y + 0.5) * CELDA - camara.y;
      if (!propEnVista(px, py)) {
        return;
      }
      const arte = arteDeProp(prop);
      if (arte && arte.plano) {
        planos.push(prop);
      } else {
        entidades.push({ tipo: "prop", y: prop.y, item: prop });
      }
    });
    planos.sort(function (a, b) {
      return a.y - b.y;
    });
    planos.forEach(function (prop) {
      dibujarProp(prop, tiempo);
    });

    cofres.forEach(function (cofre) {
      const cx = (cofre.x + 0.5) * CELDA - camara.x;
      const cy = (cofre.y + 0.5) * CELDA - camara.y;
      if (activo({ x: cx, y: cy })) {
        entidades.push({ tipo: "cofre", y: cofre.y, item: cofre });
      }
    });
    mundo.pedestales.forEach(function (pedestal) {
      const px = (pedestal.x + 0.5) * CELDA - camara.x;
      const py = (pedestal.y + 0.5) * CELDA - camara.y;
      if (propEnVista(px, py)) {
        entidades.push({ tipo: "pedestal", y: pedestal.y, item: pedestal });
      }
    });
    entidades.sort(function (a, b) {
      return a.y - b.y;
    });
    entidades.forEach(function (entidad) {
      if (entidad.tipo === "prop") {
        dibujarProp(entidad.item, tiempo);
      } else if (entidad.tipo === "cofre") {
        dibujarCofre(entidad.item, tiempo);
      } else {
        dibujarPedestal(entidad.item, tiempo);
      }
    });

    puertas.forEach(function (puerta) {
      dibujarPuerta(puerta, tiempo);
    });

    dibujarLetreros();
    dibujarOscuridad(tiempo);
    dibujarBrillo(tiempo);
    dibujarParticulas(tiempo);
    dibujarPrimerPlano(tiempo);
  }

  /* ------------------------------------------------------------------ */
  /* BUCLE PRINCIPAL                                                   */
  /* ------------------------------------------------------------------ */

  function actualizarMovimiento(dt) {
    let dx = 0;
    let dy = 0;
    if (teclas.has("w") || teclas.has("arrowup")) {
      dy -= 1;
    }
    if (teclas.has("s") || teclas.has("arrowdown")) {
      dy += 1;
    }
    if (teclas.has("a") || teclas.has("arrowleft")) {
      dx -= 1;
    }
    if (teclas.has("d") || teclas.has("arrowright")) {
      dx += 1;
    }

    if (dx || dy) {
      objetivo = null;
      jugador.moviendo = moverJugador(dx, dy, dt);
    } else if (objetivo && objetivo.tipo === "prop" && objetivo.entrar) {
      const prop = mundo ? mundo.props.find(function (candidato) {
        return candidato.id === objetivo.id;
      }) : null;
      if (!prop) {
        objetivo = null;
        jugador.moviendo = false;
      } else {
        const centro = centroProp(prop);
        const info = infoInteraccionProp(prop);
        const radio = info && info.tipo === "luz" ? 68 : RADIO_INTERACCION;
        if (distancia(jugador, centro) <= radio) {
          objetivo = null;
          jugador.moviendo = false;
          interactuarProp(prop);
        } else {
          jugador.moviendo = moverJugador(centro.x - jugador.x, centro.y - jugador.y, dt);
        }
      }
    } else if (objetivo && objetivo.tipo === "puerta" && objetivo.entrar) {
      const puerta = puertas.find(function (candidata) {
        return candidata.id === objetivo.id;
      });
      if (!puerta || puerta.abierta) {
        objetivo = null;
        jugador.moviendo = false;
      } else {
        const centro = centroPuerta(puerta);
        if (distancia(jugador, centro) <= RADIO_PUERTA) {
          objetivo = null;
          jugador.moviendo = false;
          abrirPuerta(puerta);
        } else {
          jugador.moviendo = moverJugador(centro.x - jugador.x, centro.y - jugador.y, dt);
        }
      }
    } else if (objetivo) {
      const distanciaObjetivo = distancia(jugador, objetivo);
      if (distanciaObjetivo < 9) {
        const anterior = objetivo;
        objetivo = null;
        jugador.moviendo = false;
        if (anterior.tipo === "nodo" && anterior.entrar) {
          const nodo = nodosMapa.find(function (candidato) {
            return candidato.id === anterior.id;
          });
          if (nodo && distancia(jugador, nodo.punto) <= RADIO_AVISO) {
            intentarEntrar(nodo);
          }
        } else if (anterior.tipo === "cofre" && anterior.entrar) {
          const cofre = cofres.find(function (candidato) {
            return candidato.id === anterior.id;
          });
          if (cofre) {
            abrirCofre(cofre);
          }
        } else if (anterior.tipo === "encuentro" && anterior.entrar) {
          const encuentro = encuentros.find(function (candidato) {
            return candidato.id === anterior.id;
          });
          if (encuentro) {
            iniciarEncuentro(encuentro);
          }
        }
      } else {
        const dxObjetivo = objetivo.x - jugador.x;
        const dyObjetivo = objetivo.y - jugador.y;
        jugador.moviendo = moverJugador(dxObjetivo, dyObjetivo, dt);
      }
    } else {
      jugador.moviendo = false;
    }

    if (jugador.moviendo) {
      jugador.pie += dt * 9;
      registrarSendero();
      const ahora = performance.now();
      if (ahora - ultimoPaso > 340) {
        ultimoPaso = ahora;
        sonido("paso");
      }
    }
  }

  function bucle(tiempo) {
    if (!corriendo) {
      return;
    }
    const dt = Math.min(0.05, (tiempo - ultimoTiempo) / 1000 || 0);
    ultimoTiempo = tiempo;

    if (
      llegadaTorbellino.activa &&
      tiempo - llegadaTorbellino.inicio >= llegadaTorbellino.duracion
    ) {
      terminarLlegadaTorbellino();
    }

    if (
      !entrando &&
      !fichaPersonajeAbierta() &&
      !panelObjetoAbierto &&
      !llegadaTorbellino.activa
    ) {
      actualizarMovimiento(dt);
      actualizarCazadores(dt);
    } else {
      jugador.moviendo = false;
    }
    actualizarCamara();
    actualizarJugador();
    descubrirAlrededor();
    dibujarEscena(tiempo);
    actualizarPrompt();

    if (tiempo - ultimoMinimapa > 150) {
      ultimoMinimapa = tiempo;
      dibujarMinimapa();
    }

    animacion = window.requestAnimationFrame(bucle);
  }

  /* ------------------------------------------------------------------ */
  /* EVENTOS                                                           */
  /* ------------------------------------------------------------------ */

  function teclaMovimiento(evento) {
    if (!corriendo || entrando || ayudaAbierta() || llegadaTorbellino.activa) {
      return;
    }
    const tecla = evento.key.toLowerCase();
    if (panelObjetoAbierto) {
      if (tecla === "escape" || tecla === "e" || tecla === "enter") {
        evento.preventDefault();
        cerrarPanelObjeto();
      }
      return;
    }
    if (tecla === "escape" && fichaPersonajeAbierta()) {
      evento.preventDefault();
      cerrarFichaPersonaje();
      return;
    }
    if (fichaPersonajeAbierta()) {
      return;
    }
    const esMovimiento =
      tecla === "w" ||
      tecla === "a" ||
      tecla === "s" ||
      tecla === "d" ||
      tecla === "arrowup" ||
      tecla === "arrowdown" ||
      tecla === "arrowleft" ||
      tecla === "arrowright";

    if (esMovimiento) {
      evento.preventDefault();
      teclas.add(tecla);
      objetivo = null;
    } else if (tecla === "e" || tecla === "enter") {
      evento.preventDefault();
      interactuarCercano();
    }
  }

  function conectarEventos() {
    window.addEventListener("keydown", teclaMovimiento);
    window.addEventListener("keyup", function (evento) {
      teclas.delete(evento.key.toLowerCase());
    });
    window.addEventListener("blur", function () {
      teclas.clear();
      punteroMapa = null;
      arrastrandoMapa = false;
    });

    const puntoDelEvento = function (evento) {
      const caja = refs.viewport.getBoundingClientRect();
      const escalaX = refs.viewport.clientWidth / (caja.width || 1);
      const escalaY = refs.viewport.clientHeight / (caja.height || 1);
      return {
        x: camara.x + (evento.clientX - caja.left) * escalaX,
        y: camara.y + (evento.clientY - caja.top) * escalaY,
      };
    };

    const puedeMoverConPuntero = function () {
      return (
        corriendo &&
        !entrando &&
        !ayudaAbierta() &&
        !fichaPersonajeAbierta() &&
        !panelObjetoAbierto &&
        !llegadaTorbellino.activa
      );
    };

    const soltarPuntero = function (evento) {
      if (punteroMapa !== evento.pointerId) {
        return;
      }
      punteroMapa = null;
      arrastrandoMapa = false;
      if (refs.viewport.hasPointerCapture && refs.viewport.hasPointerCapture(evento.pointerId)) {
        refs.viewport.releasePointerCapture(evento.pointerId);
      }
    };

    refs.viewport.addEventListener("pointerdown", function (evento) {
      if (!puedeMoverConPuntero() || evento.button !== 0) {
        return;
      }
      if (
        evento.target.closest(
          ".map-node, .map-encounter-marker, .map-chest-marker, .map-prompt, .map-minimap"
        )
      ) {
        return;
      }
      evento.preventDefault();
      const punto = puntoDelEvento(evento);
      punteroMapa = evento.pointerId;
      arrastrandoMapa = !interactuarEnPunto(punto.x, punto.y);
      if (arrastrandoMapa) {
        caminarHacia(punto.x, punto.y);
      }
      if (refs.viewport.setPointerCapture) {
        refs.viewport.setPointerCapture(evento.pointerId);
      }
      refs.viewport.focus({ preventScroll: true });
    });

    refs.viewport.addEventListener("pointermove", function (evento) {
      if (!arrastrandoMapa || punteroMapa !== evento.pointerId) {
        return;
      }
      if (!puedeMoverConPuntero() || (evento.pointerType === "mouse" && evento.buttons === 0)) {
        soltarPuntero(evento);
        return;
      }
      evento.preventDefault();
      const punto = puntoDelEvento(evento);
      caminarHacia(punto.x, punto.y);
    });

    refs.viewport.addEventListener("pointerup", soltarPuntero);
    refs.viewport.addEventListener("pointercancel", soltarPuntero);
    refs.viewport.addEventListener("lostpointercapture", soltarPuntero);

    refs.nodes.addEventListener("click", function (evento) {
      const boton = evento.target.closest(".map-node");
      if (!boton) {
        return;
      }
      const nodo = nodosMapa.find(function (candidato) {
        return candidato.id === boton.dataset.nodo;
      });
      if (nodo) {
        caminarHaciaInteractuable("nodo", nodo);
      }
    });

    if (refs.party) {
      refs.party.addEventListener("click", function (evento) {
        const boton = evento.target.closest("[data-hero]");
        if (!boton) {
          return;
        }
        abrirFichaPersonaje(boton.dataset.hero);
      });
    }

    if (refs.characterClose) {
      refs.characterClose.addEventListener("click", cerrarFichaPersonaje);
    }
    if (refs.objectClose) {
      refs.objectClose.addEventListener("click", cerrarPanelObjeto);
    }
    if (refs.objectPanel) {
      refs.objectPanel.addEventListener("click", function (evento) {
        if (evento.target !== refs.objectPanel) {
          return;
        }
        if (ignorarCierrePanel) {
          ignorarCierrePanel = false;
          return;
        }
        cerrarPanelObjeto();
      });
    }
    if (refs.characterModal) {
      refs.characterModal.addEventListener("click", function (evento) {
        if (evento.target === refs.characterModal) {
          cerrarFichaPersonaje();
        }
      });
    }
    if (refs.characterItems) {
      refs.characterItems.addEventListener("click", function (evento) {
        const usar = evento.target.closest("[data-usar-objeto]");
        if (usar) {
          usarObjetoFicha(usar.dataset.usarObjeto);
          return;
        }
        const seleccionar = evento.target.closest("[data-objeto-id]");
        if (seleccionar) {
          seleccionarObjetoFicha(seleccionar.dataset.objetoId);
        }
      });
    }
    if (refs.characterTransfer) {
      refs.characterTransfer.addEventListener("click", function (evento) {
        const boton = evento.target.closest("[data-transferir-a]");
        if (!boton) {
          return;
        }
        transferirObjetoFicha(boton.dataset.transferirA);
      });
    }

    if (refs.encounters) {
      refs.encounters.addEventListener("click", function (evento) {
        const boton = evento.target.closest(".map-encounter-marker");
        if (!boton) {
          return;
        }
        const encuentro = encuentros.find(function (candidato) {
          return candidato.id === boton.dataset.encuentro;
        });
        if (encuentro) {
          caminarHaciaInteractuable("encuentro", encuentro);
        }
      });
    }

    if (refs.chests) {
      refs.chests.addEventListener("click", function (evento) {
        const boton = evento.target.closest(".map-chest-marker");
        if (!boton) {
          return;
        }
        const cofre = cofres.find(function (candidato) {
          return candidato.id === boton.dataset.cofre;
        });
        if (cofre) {
          caminarHaciaInteractuable("cofre", cofre);
        }
      });
    }

    refs.promptEnter.addEventListener("click", function () {
      if (llegadaTorbellino.activa) {
        return;
      }
      interactuarCercano();
    });

    window.addEventListener("resize", function () {
      if (!corriendo) {
        return;
      }
      prepararCanvas();
      actualizarCamara();
      actualizarJugador();
      dibujarEscena(performance.now());
      dibujarMinimapa();
    });
  }

  /* ------------------------------------------------------------------ */
  /* API PÚBLICA                                                       */
  /* ------------------------------------------------------------------ */

  function refrescar() {
    datosMapa = Juego.Exploracion.obtenerEstado();
    const sesion = datosMapa.creado || 0;
    const nuevaSesion = !mundo || sesion !== sesionActual;

    refrescarEstado();
    sesionActual = sesion;

    if (nuevaSesion) {
      jugador.x = mundo.inicio.x;
      jugador.y = mundo.inicio.y;
      jugador.moviendo = false;
      direccionVisual = 1;
      descubiertos = new Set();
      ultimaCeldaFog = "";
      objetivo = null;
      nodoCercanoId = null;
      promptEstado = "";
      reiniciarSenderos();
      reiniciarVariedadMarcadores();
    }

    prepararMarcadores();
    construirEquipo();
    actualizarAvatar();
    actualizarHUD();
    actualizarCamara();
    actualizarJugador();
    descubrirAlrededor();
    dibujarEscena(performance.now());
    dibujarMinimapa();
  }

  function iniciarLlegadaTorbellino() {
    llegadaTorbellino.activa = true;
    llegadaTorbellino.inicio = performance.now();
    teclas.clear();
    jugador.moviendo = false;
    objetivo = null;
    promptEstado = "";
    if (refs.prompt) {
      refs.prompt.classList.add("is-hidden");
    }
    if (refs.player) {
      refs.player.classList.add("is-arriving");
    }
    if (refs.followers) {
      refs.followers.classList.add("is-arriving");
    }
    sonido("arcano");
  }

  function terminarLlegadaTorbellino() {
    llegadaTorbellino.activa = false;
    if (refs.player) {
      refs.player.classList.remove("is-arriving");
    }
    if (refs.followers) {
      refs.followers.classList.remove("is-arriving");
    }
    promptEstado = "";
  }

  function mostrar(opciones) {
    if (!iniciado) {
      iniciar();
    }
    if (!refs.screen) {
      return;
    }
    refs.screen.classList.remove("is-hidden");
    corriendo = true;
    entrando = false;
    encuentroActivo = null;
    objetivo = null;
    nodoCercanoId = null;
    promptEstado = "";
    panelObjetoAbierto = false;
    if (refs.objectPanel) {
      refs.objectPanel.classList.add("is-hidden");
    }
    teclas.clear();
    refs.transition.classList.add("is-hidden");
    refs.prompt.classList.add("is-hidden");
    jugador.moviendo = false;
    prepararCanvas();
    refrescar();
    if (opciones && opciones.llegadaTorbellino) {
      iniciarLlegadaTorbellino();
    } else {
      terminarLlegadaTorbellino();
    }
    ultimoTiempo = performance.now();
    if (animacion) {
      window.cancelAnimationFrame(animacion);
    }
    animacion = window.requestAnimationFrame(bucle);
  }

  function ocultar() {
    corriendo = false;
    terminarLlegadaTorbellino();
    panelObjetoAbierto = false;
    if (refs.objectPanel) {
      refs.objectPanel.classList.add("is-hidden");
    }
    if (animacion) {
      window.cancelAnimationFrame(animacion);
      animacion = null;
    }
    teclas.clear();
    if (refs.screen) {
      refs.screen.classList.add("is-hidden");
    }
  }

  function reiniciarPosicion() {
    if (mundo) {
      jugador.x = mundo.inicio.x;
      jugador.y = mundo.inicio.y;
    }
    jugador.moviendo = false;
    direccionVisual = 1;
    objetivo = null;
    reiniciarSenderos();
    if (iniciado && corriendo) {
      actualizarCamara();
      actualizarJugador();
    }
  }

  function obtenerPosicion() {
    if (!iniciado || !mundo || !corriendo) {
      return null;
    }
    return { x: jugador.x, y: jugador.y };
  }

  function establecerPosicion(posicion) {
    if (!posicion || !mundo) {
      return false;
    }
    const x = Number(posicion.x);
    const y = Number(posicion.y);
    if (!Number.isFinite(x) || !Number.isFinite(y) || colisiona(x, y)) {
      return false;
    }
    jugador.x = x;
    jugador.y = y;
    jugador.moviendo = false;
    direccionVisual = 1;
    objetivo = null;
    promptEstado = "";
    reiniciarSenderos();
    descubrirAlrededor();
    if (iniciado && corriendo) {
      actualizarCamara();
      actualizarJugador();
      actualizarPrompt();
      dibujarEscena(performance.now());
      dibujarMinimapa();
    }
    return true;
  }

  function establecerManejadorEncuentro(manejador) {
    manejadorEncuentro = manejador;
  }

  function resolverCombate(victoria) {
    if (encuentroActivo) {
      if (victoria) {
        encuentroActivo.resuelto = true;
        Juego.Exploracion.registrarEncuentro(encuentroActivo.id);
      }
      encuentroActivo = null;
    }
    entrando = false;
    objetivo = null;
    promptEstado = "";
    if (datosMapa) {
      refrescarEstado();
      prepararMarcadores();
      construirEquipo();
      actualizarHUD();
      if (corriendo) {
        actualizarJugador();
        actualizarPrompt();
        dibujarEscena(performance.now());
        dibujarMinimapa();
      }
    }
  }

  function iniciar() {
    if (iniciado) {
      return;
    }
    refs.screen = $("map-screen");
    refs.viewport = $("map-viewport");
    refs.world = $("map-world");
    refs.canvas = $("map-canvas");
    refs.foreground = $("map-foreground");
    refs.encounters = $("map-encounters");
    refs.chests = $("map-chests");
    refs.nodes = $("map-nodes");
    refs.followers = $("map-followers");
    refs.player = $("map-player");
    refs.avatar = $("map-avatar-img");
    refs.party = $("map-party");
    refs.potions = $("map-potions");
    refs.manaPotions = $("map-mana-potions");
    refs.plusPotions = $("map-plus-potions");
    refs.furiaPotions = $("map-furia-potions");
    refs.escudoPotions = $("map-escudo-potions");
    refs.eterPotions = $("map-eter-potions");
    refs.gold = $("map-gold");
    refs.level = $("map-level");
    refs.xp = $("map-xp");
    refs.progress = $("map-progress-label");
    refs.moxes = $("map-moxes");
    refs.keys = $("map-keys");
    refs.prompt = $("map-prompt");
    refs.promptKicker = $("map-prompt-kicker");
    refs.promptTitle = $("map-prompt-title");
    refs.promptSub = $("map-prompt-sub");
    refs.promptEnter = $("btn-map-enter");
    refs.transition = $("map-transition");
    refs.transitionTitle = $("map-transition-title");
    refs.transitionText = $("map-transition-text");
    refs.minimap = $("map-minimap-canvas");
    refs.minimapSector = $("map-minimap-sector");
    refs.characterModal = $("character-modal");
    refs.characterPortrait = $("character-portrait");
    refs.characterName = $("character-name");
    refs.characterSub = $("character-sub");
    refs.characterHpBar = $("character-hp-bar");
    refs.characterMpBar = $("character-mp-bar");
    refs.characterVitals = $("character-vitals");
    refs.characterSpells = $("character-spells");
    refs.characterItems = $("character-items");
    refs.characterTransfer = $("character-transfer");
    refs.characterTransferHead = $("character-transfer-head");
    refs.characterClose = $("btn-character-close");
    refs.objectPanel = $("map-object-panel");
    refs.objectKicker = $("map-object-kicker");
    refs.objectTitle = $("map-object-title");
    refs.objectText = $("map-object-text");
    refs.objectLoot = $("map-object-loot");
    refs.objectClose = $("btn-map-object-close");

    if (!refs.screen || !refs.viewport || !refs.world || !refs.canvas) {
      return;
    }

    canvas = refs.canvas;
    primerPlano = refs.foreground || null;
    iniciado = true;
    precargarArteProps();
    prepararCanvas();
    conectarEventos();
  }

  Juego.Mapa = {
    iniciar: iniciar,
    mostrar: mostrar,
    ocultar: ocultar,
    reiniciarPosicion: reiniciarPosicion,
    obtenerPosicion: obtenerPosicion,
    establecerPosicion: establecerPosicion,
    refrescar: refrescar,
    resolverCombate: resolverCombate,
    establecerManejadorEncuentro: establecerManejadorEncuentro,
  };
})();
