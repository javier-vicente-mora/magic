/* ==========================================================================
   CARTAS · ESTRUCTURA RESERVADA PARA LA FASE V
   El catálogo ya existe como dato para poder preparar la colección, las
   recompensas y el equipamiento de habilidades sin tocar la interfaz de batalla.
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  Juego.CARTAS = [
    {
      id: "fragmento-de-eter",
      nombre: "Fragmento de Éter",
      escuela: "azul",
      rareza: "común",
      tipo: "habilidad",
      desbloquea: "descarga-azul",
      descripcion: "Un cristal de memoria arcana. Enseña una descarga de éter.",
      sprite: "",
    },
    {
      id: "corazon-de-obsidiana",
      nombre: "Corazón de Obsidiana",
      escuela: "negra",
      rareza: "rara",
      tipo: "mejora",
      mejora: { magia: 3, mpMax: 6 },
      descripcion: "Late con una voluntad ajena. Aumenta la magia y el maná máximo.",
      sprite: "",
    },
    {
      id: "pluma-de-serra",
      nombre: "Pluma de Serra",
      escuela: "blanca",
      rareza: "rara",
      tipo: "habilidad",
      desbloquea: "escudo-divino",
      descripcion: "Aún conserva un destello de luz. Enseña un escudo protector.",
      sprite: "",
    },
    {
      id: "escama-de-shivan",
      nombre: "Escama de Shivan",
      escuela: "roja",
      rareza: "épica",
      tipo: "mejora",
      mejora: { ataque: 4, hpMax: 10 },
      descripcion: "Arde sin consumirse. Refuerza el ataque y la vida.",
      sprite: "",
    },
  ];

  /*
   * La colección definitiva se guardará en localStorage durante la Fase V.
   * Este objeto deja el punto de extensión preparado y evita mezclar estado
   * de colección con el estado del combate.
   */
  Juego.Coleccion = {
    cartasObtenidas: [],
    obtenerCarta: function (id) {
      return Juego.CARTAS.find(function (carta) {
        return carta.id === id;
      }) || null;
    },
    obtenerTodas: function () {
      return Juego.CARTAS.slice();
    },
  };
})();
