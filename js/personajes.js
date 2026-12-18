/* ==========================================================================
   PERSONAJES
   El equipo está formado por los cuatro aliados incluidos en img/personajes.
   No hay pantalla de selección: la partida siempre empieza con estos cuatro.
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  function arte(id) {
    return "img/personajes/" + id + ".png";
  }

  function sprite(id) {
    return "img/personajes/" + id + ".png";
  }

  Juego.arte = arte;

  Juego.EQUIPO_FIJO = [
    "erhnam-djinn",
    "balance",
    "ancestral-recall",
    "demonic-tutor",
  ];

  Juego.PROTAGONISTA = {
    id: "portador",
    nombre: "El Portador",
    clase: "Humano · Caminante del Éter",
    rol: "Guía del equipo fijo",
    elemento: "HUMANO",
    color: "#e8c97a",
    colorOscuro: "#4a3519",
    glow: "rgba(232, 201, 122, 0.34)",
    sprite: sprite("erhnam-djinn"),
    descripcion:
      "El único humano que ha sobrevivido al Pacto Roto. Guía a los cuatro aliados hasta los cinco Moxes.",
    frase: "El Portador avanza con la antorcha en alto.",
  };

  Juego.PERSONAJES = [
    {
      id: "erhnam-djinn",
      nombre: "Erhnam Djinn",
      clase: "Djinn de la Espesura",
      rol: "Fuerza natural y regeneración",
      elemento: "VERDE",
      color: "#8ee06e",
      colorOscuro: "#1f4a1a",
      glow: "rgba(142, 224, 110, 0.34)",
      hpMax: 166,
      mpMax: 46,
      ataque: 24,
      defensa: 13,
      magia: 12,
      velocidad: 7,
      sprite: sprite("erhnam-djinn"),
      spriteCombate: "img/sprite-sheets/combate/erhnam-djinn-combate.png?v=20261211-2",
      ataqueBasico: { nombre: "Rama viva", icono: "sword", elemento: "fisico", poder: 6 },
      habilidades: ["zarpazo-verde", "regeneracion", "enredadera", "fuerza-natural"],
      especial: "marea-vida",
      descripcion: "Un guardián de corteza y savia que despierta el bosque con cada pisada.",
      frase: "Erhnam Djinn hunde los pies en la tierra. Las raíces avanzan.",
    },
    {
      id: "balance",
      nombre: "Balance",
      clase: "Juez del Equilibrio",
      rol: "Control y justicia",
      elemento: "BLANCO",
      color: "#ffe8a8",
      colorOscuro: "#5c4d22",
      glow: "rgba(255, 232, 168, 0.34)",
      hpMax: 120,
      mpMax: 74,
      ataque: 12,
      defensa: 12,
      magia: 22,
      velocidad: 10,
      sprite: sprite("balance"),
      spriteCombate: "img/sprite-sheets/combate/balance-combate.png?v=20261211-2",
      ataqueBasico: { nombre: "Veredicto", icono: "spark", elemento: "luz", poder: 3 },
      habilidades: ["luz-cegadora", "escudo-divino", "equilibrio", "juicio"],
      especial: "resurreccion",
      descripcion: "Pesa cada alma en una balanza invisible. Cuando el fiel se inclina, el campo de batalla se reordena.",
      frase: "Balance levanta la balanza. El laberinto contiene el aliento.",
    },
    {
      id: "ancestral-recall",
      nombre: "Ancestral Recall",
      clase: "Oráculo Ancestral",
      rol: "Conocimiento y maná",
      elemento: "AZUL",
      color: "#9bd4ff",
      colorOscuro: "#244b68",
      glow: "rgba(155, 212, 255, 0.38)",
      hpMax: 94,
      mpMax: 88,
      ataque: 8,
      defensa: 8,
      magia: 26,
      velocidad: 10,
      sprite: sprite("ancestral-recall"),
      spriteCombate: "img/sprite-sheets/combate/ancestral-recall-combate.png?v=20261211-2",
      ataqueBasico: { nombre: "Destello de memoria", icono: "spark", elemento: "arcano", poder: 2 },
      habilidades: ["recuerdo-ancestral", "descarga-azul", "escudo-arcano", "contrahechizo", "silencio"],
      especial: "marea-arcana",
      descripcion: "Recuerda hechizos que aún no han sido lanzados. Su memoria es un océano sin fondo.",
      frase: "Ancestral Recall abre los ojos. Tres futuros parpadean a la vez.",
    },
    {
      id: "demonic-tutor",
      nombre: "Demonic Tutor",
      clase: "Nigromante Negro",
      rol: "Control, pactos e invocación",
      elemento: "NEGRO",
      color: "#c887ff",
      colorOscuro: "#3c1a52",
      glow: "rgba(199, 125, 255, 0.34)",
      hpMax: 104,
      mpMax: 72,
      ataque: 11,
      defensa: 10,
      magia: 23,
      velocidad: 11,
      sprite: sprite("demonic-tutor"),
      spriteCombate: "img/sprite-sheets/combate/demonic-tutor-combate.png?v=20261211-2",
      ataqueBasico: { nombre: "Toque marchito", icono: "skull", elemento: "oscuro", poder: 3 },
      habilidades: ["toque-putrido", "drenar-vida", "maldicion", "pacto-oscuro"],
      especial: "invocar-demonio",
      descripcion: "Un coleccionista de deudas imposibles. Encuentra el precio exacto para que algo oscuro responda.",
      frase: "Demonic Tutor sonríe. Algo responde desde la oscuridad.",
    },
  ];

  Juego.obtenerPersonaje = function (id) {
    return Juego.PERSONAJES.find(function (personaje) {
      return personaje.id === id;
    }) || null;
  };

  Juego.obtenerProtagonista = function () {
    return Juego.PROTAGONISTA;
  };

  Juego.obtenerEquipoFijo = function () {
    return Juego.EQUIPO_FIJO.slice();
  };
})();
