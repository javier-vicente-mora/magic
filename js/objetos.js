/* ==========================================================================
   CATÁLOGO DE OBJETOS · PÓCIMAS, LLAVES Y RELIQUIAS
   Cada objeto define su color (para que el jugador lo reconozca de un
   vistazo), su icono y el efecto que aplica al usarse.
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  const OBJETOS = [
    {
      id: "pocion-vida",
      nombre: "Pócima Vida",
      tipo: "pocion",
      consumible: true,
      color: "#39d97e",
      icono: "potion",
      imagen: "img/pocimas/pocima_verde.png",
      descripcion: "Savia verde de raíz. Restaura 36 PV.",
      uso: "+36 PV",
      efecto: { hp: 36 },
    },
    {
      id: "pocion-mana",
      nombre: "Poción Maná",
      tipo: "pocion",
      consumible: true,
      color: "#54b8ff",
      icono: "mana",
      imagen: "img/pocimas/pocima_azul.png",
      descripcion: "Agua azul de marea. Restaura 28 PM.",
      uso: "+28 PM",
      efecto: { mp: 28 },
    },
    {
      id: "pocion-vida-plus",
      nombre: "Poción Vida Plus",
      tipo: "pocion",
      consumible: true,
      color: "#ff4d5e",
      icono: "heart",
      imagen: "img/pocimas/pocima_roja.png",
      descripcion: "Cristal rojo de magma. Recupera una cantidad importante de vida.",
      uso: "+95 PV",
      efecto: { hp: 95 },
    },
    {
      id: "pocion-furia",
      nombre: "Poción Furia",
      tipo: "pocion",
      consumible: true,
      color: "#3a3a3a",
      icono: "flame",
      imagen: "img/pocimas/pocima_negra.png",
      descripcion: "Brebaje negro. Aumenta el ataque un 60% durante 3 turnos.",
      uso: "ATQ +60% · 3 turnos",
      efecto: { efecto: "furia", valor: 1.6, turnos: 3 },
    },
    {
      id: "pocion-escudo",
      nombre: "Poción Escudo",
      tipo: "pocion",
      consumible: true,
      color: "#ff7eb6",
      icono: "shield",
      imagen: "img/pocimas/pocima_rosa.png",
      descripcion: "Esencia rosa. Reduce el daño recibido un 50% durante 3 turnos.",
      uso: "-50% daño · 3 turnos",
      efecto: { efecto: "escudo", valor: 0.5, turnos: 3 },
    },
    {
      id: "pocion-eter",
      nombre: "Poción Éter",
      tipo: "pocion",
      consumible: true,
      color: "#ffd54a",
      icono: "spark",
      imagen: "img/pocimas/pocima_amarilla.png",
      descripcion: "Elixir amarillo. Restaura 55 PM y 15 PV.",
      uso: "+55 PM · +15 PV",
      efecto: { mp: 55, hp: 15 },
    },
    {
      id: "objeto-corazon",
      nombre: "Corazón de la Raíz",
      tipo: "objeto",
      consumible: true,
      color: "#ffd166",
      icono: "heart",
      descripcion: "Reliquia de la cámara secreta. Restaura 120 PV y 40 PM.",
      uso: "+120 PV · +40 PM",
      efecto: { hp: 120, mp: 40 },
    },
    {
      id: "objeto-egida",
      nombre: "Égida de Perla",
      tipo: "objeto",
      consumible: true,
      color: "#7fd4ff",
      icono: "shield",
      descripcion: "Reliquia de la cámara secreta. Reduce el daño un 60% durante 4 turnos.",
      uso: "-60% daño · 4 turnos",
      efecto: { efecto: "escudo", valor: 0.6, turnos: 4 },
    },
    {
      id: "objeto-sello",
      nombre: "Sello del Abismo",
      tipo: "objeto",
      consumible: true,
      color: "#9b5de5",
      icono: "rune",
      descripcion: "Reliquia de la cámara secreta. Aumenta el ataque un 50% durante 3 turnos y otorga 40 PM.",
      uso: "ATQ +50% · +40 PM",
      efecto: { efecto: "furia", valor: 1.5, turnos: 3, mp: 40 },
    },
  ];

  const INDICE = {};

  OBJETOS.forEach(function (objeto) {
    INDICE[objeto.id] = objeto;
  });

  function obtenerObjeto(id) {
    return INDICE[id] || null;
  }

  function esConsumible(id) {
    const objeto = obtenerObjeto(id);
    return Boolean(objeto && objeto.consumible);
  }

  function objetoEspecialPorTier(tier) {
    const lista = ["objeto-corazon", "objeto-egida", "objeto-sello"];
    return lista[(Math.max(1, Number(tier) || 1) - 1) % lista.length];
  }

  function pocionFuertePorTier(tier) {
    const lista = ["pocion-furia", "pocion-escudo", "pocion-eter"];
    return lista[(Math.max(1, Number(tier) || 1) - 1) % lista.length];
  }

  Juego.OBJETOS = OBJETOS;
  Juego.OBJETOS_INDICE = INDICE;
  Juego.obtenerObjeto = obtenerObjeto;
  Juego.esObjetoConsumible = esConsumible;
  Juego.objetoEspecialPorTier = objetoEspecialPorTier;
  Juego.pocionFuertePorTier = pocionFuertePorTier;
})();
