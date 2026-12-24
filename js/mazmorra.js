/* ==========================================================================
   MAZMORRA DE LOS CINCO MOXES
   Una única mazmorra gigantesca dividida en cinco regiones temáticas, una
   por color de Magic, conectadas por la Encrucijada central. Cada región
   tiene salas amplias, pasillos, decoración propia, cofres, llaves, enemigos
   y una cámara de jefe sellada tras una puerta que exige su llave.
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  const CELDA = 48;
  const COLUMNAS = 170;
  const FILAS = 148;

  const PALETAS = {
    hub: {
      id: "hub",
      nombre: "La Encrucijada",
      suelo: "#24211b",
      sueloAlt: "#2b2720",
      junta: "rgba(0,0,0,0.22)",
      mota: "#3a3428",
      pared: "#3b352b",
      paredLuz: "#5a503d",
      paredSombra: "#211d16",
      acento: "#d7ad55",
      luz: "rgba(255, 205, 120, 0.9)",
    },
    verde: {
      id: "verde",
      nombre: "Foso Esmeralda",
      suelo: "#18271c",
      sueloAlt: "#1e3124",
      junta: "rgba(0,0,0,0.24)",
      mota: "#2f4b35",
      pared: "#2b4030",
      paredLuz: "#476b4e",
      paredSombra: "#141f18",
      acento: "#39d97e",
      luz: "rgba(110, 255, 170, 0.9)",
    },
    blanco: {
      id: "blanco",
      nombre: "Cámara de Perla",
      suelo: "#29261f",
      sueloAlt: "#322e26",
      junta: "rgba(0,0,0,0.2)",
      mota: "#4a4436",
      pared: "#4a4438",
      paredLuz: "#6f6752",
      paredSombra: "#25221b",
      acento: "#f4e7c3",
      luz: "rgba(255, 246, 214, 0.95)",
    },
    azul: {
      id: "azul",
      nombre: "Cripta Zafiro",
      suelo: "#122431",
      sueloAlt: "#172d3d",
      junta: "rgba(0,0,0,0.26)",
      mota: "#23506b",
      pared: "#203a4e",
      paredLuz: "#356582",
      paredSombra: "#0c1823",
      acento: "#54b8ff",
      luz: "rgba(130, 210, 255, 0.92)",
    },
    rojo: {
      id: "rojo",
      nombre: "Forja Rubí",
      suelo: "#2a1613",
      sueloAlt: "#341c17",
      junta: "rgba(0,0,0,0.28)",
      mota: "#5c2a20",
      pared: "#45241d",
      paredLuz: "#733a2c",
      paredSombra: "#1e0f0c",
      acento: "#ff5364",
      luz: "rgba(255, 150, 90, 0.95)",
    },
    negro: {
      id: "negro",
      nombre: "Abismo de Azabache",
      suelo: "#1e1e20",
      sueloAlt: "#262628",
      junta: "rgba(18,18,20,0.55)",
      mota: "#3a3a3e",
      pared: "#242426",
      paredLuz: "#3e3e42",
      paredSombra: "#141416",
      acento: "#3c3c40",
      luz: "rgba(200, 200, 208, 0.9)",
    },
  };

  const INDICE_REGION = { hub: 6, verde: 1, blanco: 2, azul: 3, rojo: 4, negro: 5 };

  const REGIONES = [
    {
      id: "verde",
      nombre: "Foso Esmeralda",
      piso: "REGIÓN I · RAÍCES",
      tier: 1,
      nodoId: "foso-esmeralda",
      color: "#39d97e",
      moxColor: "#39d97e",
      llave: { id: "llave-esmeralda", nombre: "Llave Esmeralda" },
      descripcion: "Las raíces han devorado la primera cámara.",
      salas: [
        { id: "verde-umbral", nombre: "Umbral de Raíces", tipo: "entrada", tema: "entrada_natural", x: 31, y: 36, w: 23, h: 14 },
        { id: "verde-jardin", nombre: "Jardín Ahogado", tipo: "jardin", tema: "jardin", x: 8, y: 24, w: 22, h: 21 },
        { id: "verde-galeria", nombre: "Galería de Musgo", tipo: "galeria", tema: "galeria", x: 18, y: 12, w: 21, h: 9 },
        { id: "verde-trono", nombre: "Cámara de la Semilla", tipo: "trono", x: 40, y: 6, w: 25, h: 19 },
        { id: "verde-reliquia", nombre: "Dormitorio del Guardián", tipo: "reliquia", tema: "dormitorio", x: 6, y: 6, w: 11, h: 11 },
      ],
      pasillos: [
        { x: 29, y: 38, w: 3, h: 3 },
        { x: 35, y: 20, w: 3, h: 17 },
        { x: 38, y: 14, w: 3, h: 3 },
        { x: 10, y: 16, w: 3, h: 9 },
      ],
      puertas: [
        { id: "porton-verde-jardin", x: 30, y: 38, w: 1, h: 3, locked: false },
        { id: "sello-verde", x: 39, y: 14, w: 1, h: 3, locked: true, llaveId: "llave-esmeralda" },
        { id: "sello-secreto-verde", x: 10, y: 17, w: 3, h: 1, locked: true, condicion: { tipo: "encuentros", prefijo: "eco-verde", cantidad: 2 } },
      ],
      cofres: [
        { id: "cofre-llave-verde", x: 11, y: 10, tipo: "llave", llaveId: "llave-esmeralda" },
        { id: "cofre-verde-tesoro", x: 16, y: 30, tipo: "tesoro" },
        { id: "cofre-verde-trampa", x: 28, y: 16, tipo: "tesoro" },
        { id: "cofre-verde-especial", x: 14, y: 9, tipo: "especial" },
      ],
      encuentros: [
        { id: "eco-verde-1", nombre: "Ecos de la Raíz", x: 44, y: 44, pool: ["giant-growth", "llanowar-elves", "kird-ape", "craw-wurn"], cantidad: 2 },
        { id: "eco-verde-2", nombre: "Guardia de Espinas", x: 18, y: 36, pool: ["earth-elemental", "llanowar-elves", "dark-ritual", "kird-ape"], cantidad: 3 },
        { id: "eco-verde-3", nombre: "Enjambre de Musgo", x: 23, y: 16, pool: ["giant-growth", "kird-ape", "dark-ritual"], cantidad: 2 },
        { id: "eco-verde-4", nombre: "Bestias del Jardín", x: 25, y: 32, pool: ["craw-wurn", "earth-elemental", "llanowar-elves", "kird-ape"], cantidad: 3 },
      ],
      jefe: { x: 52, y: 15 },
      pedestal: { x: 52, y: 21 },
      letrero: { x: 42, y: 45, texto: "FOSO ESMERALDA", sub: "REGIÓN VERDE" },
      decoracion: ["hongo", "raiz", "planta", "estatua", "brasero", "escombros", "barril", "cajas", "banco", "mesa_redonda", "silla", "grieta", "huesos", "cristal", "altar"],
    },
    {
      id: "blanco",
      nombre: "Cámara de Perla",
      piso: "REGIÓN II · CLAUSTRO",
      tier: 2,
      nodoId: "camara-perla",
      color: "#f4e7c3",
      moxColor: "#f4e7c3",
      llave: { id: "llave-perla", nombre: "Llave de Perla" },
      descripcion: "Un claustro blanco donde cada estatua tiene el mismo rostro.",
      salas: [
        { id: "blanco-atrio", nombre: "Sala de Guardia", tipo: "entrada", tema: "sala_guardia", x: 104, y: 24, w: 23, h: 17 },
        { id: "blanco-claustro", nombre: "Claustro de Estatuas", tipo: "claustro", tema: "claustro", x: 132, y: 20, w: 31, h: 25 },
        { id: "blanco-biblioteca", nombre: "Biblioteca Blanca", tipo: "biblioteca", tema: "biblioteca", x: 132, y: 6, w: 29, h: 11 },
        { id: "blanco-trono", nombre: "Sanctum de Perla", tipo: "trono", x: 108, y: 6, w: 21, h: 15 },
        { id: "blanco-reliquia", nombre: "Capilla Ritual", tipo: "reliquia", tema: "sala_ritual", x: 104, y: 44, w: 13, h: 7 },
      ],
      pasillos: [
        { x: 126, y: 30, w: 7, h: 3 },
        { x: 116, y: 20, w: 3, h: 5 },
        { x: 145, y: 16, w: 3, h: 5 },
        { x: 108, y: 40, w: 3, h: 5 },
      ],
      puertas: [
        { id: "porton-blanco-claustro", x: 129, y: 30, w: 1, h: 3, locked: false },
        { id: "sello-blanco", x: 116, y: 22, w: 3, h: 1, locked: true, llaveId: "llave-perla" },
        { id: "sello-secreto-blanco", x: 108, y: 42, w: 3, h: 1, locked: true, condicion: { tipo: "encuentros", prefijo: "eco-blanco", cantidad: 2 } },
      ],
      cofres: [
        { id: "cofre-llave-blanco", x: 110, y: 47, tipo: "llave", llaveId: "llave-perla" },
        { id: "cofre-blanco-tesoro", x: 154, y: 30, tipo: "tesoro" },
        { id: "cofre-blanco-trampa", x: 140, y: 10, tipo: "tesoro" },
        { id: "cofre-blanco-especial", x: 114, y: 46, tipo: "especial" },
      ],
      encuentros: [
        { id: "eco-blanco-1", nombre: "Estatuas Vigilantes", x: 116, y: 33, pool: ["drugge-skeleton", "amnesia", "kird-ape"], cantidad: 2 },
        { id: "eco-blanco-2", nombre: "Coro de Perla", x: 146, y: 32, pool: ["black-knight", "kird-ape", "serra-angel", "amnesia"], cantidad: 3 },
        { id: "eco-blanco-3", nombre: "Velos de Luz", x: 152, y: 38, pool: ["drugge-skeleton", "amnesia", "serra-angel"], cantidad: 2 },
        { id: "eco-blanco-4", nombre: "Guardia del Claustro", x: 150, y: 11, pool: ["black-knight", "kird-ape", "serra-angel"], cantidad: 3 },
      ],
      jefe: { x: 118, y: 12 },
      pedestal: { x: 118, y: 17 },
      letrero: { x: 115, y: 37, texto: "CÁMARA DE PERLA", sub: "REGIÓN BLANCA" },
      decoracion: ["estatua", "columna", "candelabro", "vela", "brasero", "banco", "estanteria", "mesa_redonda", "silla", "planta", "espejo", "libros", "armario", "gargola", "escombros"],
    },
    {
      id: "azul",
      nombre: "Cripta Zafiro",
      piso: "REGIÓN III · MAREA",
      tier: 3,
      nodoId: "cripta-zafiro",
      color: "#54b8ff",
      moxColor: "#54b8ff",
      llave: { id: "llave-zafiro", nombre: "Llave Zafiro" },
      descripcion: "El agua sube por las paredes y el aire sabe a tormenta.",
      salas: [
        { id: "azul-marea", nombre: "Sala de Descanso", tipo: "entrada", tema: "sala_descanso", x: 110, y: 58, w: 21, h: 19 },
        { id: "azul-sala", nombre: "Archivo de Mareas", tipo: "salon", tema: "biblioteca", x: 136, y: 60, w: 27, h: 23 },
        { id: "azul-coral", nombre: "Cripta de Coral", tipo: "cripta", tema: "cripta", x: 112, y: 84, w: 19, h: 15 },
        { id: "azul-trono", nombre: "Trono del Efreet", tipo: "trono", x: 134, y: 86, w: 29, h: 15 },
      ],
      pasillos: [
        { x: 130, y: 66, w: 7, h: 3 },
        { x: 118, y: 76, w: 3, h: 9 },
        { x: 146, y: 82, w: 3, h: 5 },
      ],
      puertas: [
        { id: "porton-azul-sala", x: 133, y: 66, w: 1, h: 3, locked: false },
        { id: "sello-azul", x: 146, y: 84, w: 3, h: 1, locked: true, llaveId: "llave-zafiro" },
        { id: "sello-secreto-azul", x: 118, y: 80, w: 3, h: 1, locked: true, condicion: { tipo: "encuentros", prefijo: "eco-azul", cantidad: 2 } },
      ],
      cofres: [
        { id: "cofre-llave-azul", x: 120, y: 91, tipo: "llave", llaveId: "llave-zafiro" },
        { id: "cofre-azul-tesoro", x: 155, y: 76, tipo: "tesoro" },
        { id: "cofre-azul-trampa", x: 116, y: 62, tipo: "tesoro" },
        { id: "cofre-azul-especial", x: 126, y: 88, tipo: "especial" },
      ],
      encuentros: [
        { id: "eco-azul-1", nombre: "Marea Errante", x: 122, y: 68, pool: ["juggernaut", "counterspell", "hypnotic-specter"], cantidad: 2 },
        { id: "eco-azul-2", nombre: "Sellos Inversos", x: 146, y: 68, pool: ["juggernaut", "illusionary-mask", "counterspell", "mahamoti-djinn", "hypnotic-specter", "chaos-orb"], cantidad: 3 },
        { id: "eco-azul-3", nombre: "Espectros de Niebla", x: 154, y: 78, pool: ["juggernaut", "hypnotic-specter", "counterspell"], cantidad: 2 },
        { id: "eco-azul-4", nombre: "Tormenta Ahogada", x: 116, y: 95, pool: ["chaos-orb", "illusionary-mask", "juggernaut", "mahamoti-djinn", "hypnotic-specter"], cantidad: 3 },
      ],
      jefe: { x: 148, y: 92 },
      pedestal: { x: 148, y: 97 },
      letrero: { x: 120, y: 72, texto: "CRIPTA ZAFIRO", sub: "REGIÓN AZUL" },
      decoracion: ["cristal", "columna", "estatua", "brasero", "escombros", "barril", "cajas", "caldero", "estanteria", "mesa_larga", "planta", "gargola", "altar", "grieta"],
    },
    {
      id: "rojo",
      nombre: "Forja Rubí",
      piso: "REGIÓN IV · HORNO",
      tier: 4,
      nodoId: "forja-rubi",
      color: "#ff5364",
      moxColor: "#ff5364",
      llave: { id: "llave-rubi", nombre: "Llave Rubí" },
      descripcion: "La mazmorra respira ceniza. Cada pasillo termina en fuego.",
      salas: [
        { id: "rojo-ceniza", nombre: "Almacén de Ceniza", tipo: "entrada", tema: "almacen", x: 30, y: 104, w: 23, h: 15 },
        { id: "rojo-forja", nombre: "Gran Forja", tipo: "forja", tema: "forja", x: 54, y: 104, w: 17, h: 21 },
        { id: "rojo-fundicion", nombre: "Sala de Armas", tipo: "forja", tema: "sala_guardia", x: 8, y: 100, w: 21, h: 17 },
        { id: "rojo-trono", nombre: "Corazón del Horno", tipo: "trono", x: 6, y: 120, w: 23, h: 17 },
        { id: "rojo-escoria", nombre: "Almacén de Escoria", tipo: "reliquia", tema: "almacen", x: 58, y: 126, w: 13, h: 11 },
      ],
      pasillos: [
        { x: 52, y: 109, w: 3, h: 3 },
        { x: 28, y: 107, w: 3, h: 3 },
        { x: 15, y: 116, w: 3, h: 5 },
        { x: 62, y: 124, w: 3, h: 3 },
      ],
      puertas: [
        { id: "porton-rojo-forja", x: 53, y: 109, w: 1, h: 3, locked: false },
        { id: "sello-rojo", x: 15, y: 118, w: 3, h: 1, locked: true, llaveId: "llave-rubi" },
        { id: "sello-secreto-rojo", x: 62, y: 124, w: 3, h: 1, locked: true, condicion: { tipo: "encuentros", prefijo: "eco-rojo", cantidad: 2 } },
      ],
      cofres: [
        { id: "cofre-llave-rojo", x: 64, y: 131, tipo: "llave", llaveId: "llave-rubi" },
        { id: "cofre-rojo-tesoro", x: 62, y: 112, tipo: "tesoro" },
        { id: "cofre-rojo-trampa", x: 12, y: 104, tipo: "tesoro" },
        { id: "cofre-rojo-especial", x: 68, y: 129, tipo: "especial" },
      ],
      encuentros: [
      { id: "eco-rojo-1", nombre: "Chispas de la Forja", x: 40, y: 111, pool: ["sedge-troll", "fastbond"], cantidad: 2 },
      { id: "eco-rojo-2", nombre: "Guardia de Ceniza", x: 62, y: 119, pool: ["sedge-troll", "fastbond"], cantidad: 3 },
      { id: "eco-rojo-3", nombre: "Gargantas de Fuego", x: 20, y: 108, pool: ["fastbond", "sedge-troll"], cantidad: 2 },
      { id: "eco-rojo-4", nombre: "Yunques Vivos", x: 58, y: 108, pool: ["sedge-troll", "fastbond"], cantidad: 3 },
      ],
      jefe: { x: 17, y: 127 },
      pedestal: { x: 17, y: 133 },
      letrero: { x: 41, y: 115, texto: "FORJA RUBÍ", sub: "REGIÓN ROJA" },
      decoracion: ["yunque", "grieta", "brasero", "columna", "huesos", "horno", "barril", "cajas", "caldero", "banco", "mesa_larga", "armas", "estanteria", "escombros"],
    },
    {
      id: "negro",
      nombre: "Abismo de Azabache",
      piso: "REGION V - POZO",
      tier: 5,
      nodoId: "abismo-azabache",
      color: "#aeb2ba",
      moxColor: "#aeb2ba",
      llave: { id: "llave-azabache", nombre: "Llave de Azabache" },
      descripcion: "No hay suelo, solo una boca de piedra negra.",
      salas: [
        { id: "negro-boca", nombre: "Sala de Tortura", tipo: "entrada", tema: "tortura", x: 84, y: 104, w: 21, h: 15 },
        { id: "negro-eclipse", nombre: "Cámara Ritual Oscura", tipo: "salon", tema: "sala_ritual", x: 110, y: 104, w: 25, h: 19 },
        { id: "negro-susurros", nombre: "Cripta de los Susurros", tipo: "osario", tema: "cripta", x: 138, y: 104, w: 19, h: 21 },
        { id: "negro-trono", nombre: "Trono de Azabache", tipo: "trono", x: 108, y: 128, w: 29, h: 19 },
        { id: "negro-osario", nombre: "Osario", tipo: "osario", tema: "osario", x: 140, y: 128, w: 17, h: 19 },
      ],
      pasillos: [
        { x: 104, y: 109, w: 7, h: 3 },
        { x: 134, y: 112, w: 5, h: 3 },
        { x: 120, y: 122, w: 3, h: 7 },
        { x: 146, y: 124, w: 3, h: 5 },
      ],
      puertas: [
        { id: "porton-negro-eclipse", x: 107, y: 109, w: 1, h: 3, locked: false },
        { id: "sello-negro", x: 120, y: 125, w: 3, h: 1, locked: true, llaveId: "llave-azabache" },
        { id: "sello-secreto-negro", x: 146, y: 126, w: 3, h: 1, locked: true, condicion: { tipo: "encuentros", prefijo: "eco-negro", cantidad: 2 } },
      ],
      cofres: [
        { id: "cofre-llave-negro", x: 148, y: 137, tipo: "llave", llaveId: "llave-azabache" },
        { id: "cofre-negro-tesoro", x: 146, y: 108, tipo: "tesoro" },
        { id: "cofre-negro-trampa", x: 90, y: 114, tipo: "tesoro" },
        { id: "cofre-negro-especial", x: 154, y: 132, tipo: "especial" },
      ],
      encuentros: [
        { id: "eco-negro-1", nombre: "Susurros del Pozo", x: 96, y: 111, pool: ["chaos-orb", "drugge-skeleton", "sengir-vampire", "lord-of-the-pit", "mahamoti-djinn"], cantidad: 2 },
        { id: "eco-negro-2", nombre: "Ecos de Azabache", x: 122, y: 113, pool: ["black-knight", "sengir-vampire", "lord-of-the-pit", "chaos-orb", "mahamoti-djinn", "sedge-troll"], cantidad: 3 },
        { id: "eco-negro-3", nombre: "Osamenta Errante", x: 146, y: 118, pool: ["drugge-skeleton", "sengir-vampire", "lord-of-the-pit", "sedge-troll"], cantidad: 2 },
        { id: "eco-negro-4", nombre: "Hambre del Abismo", x: 150, y: 112, pool: ["black-knight", "sengir-vampire", "lord-of-the-pit", "mahamoti-djinn"], cantidad: 3 },
      ],
      jefe: { x: 122, y: 137 },
      pedestal: { x: 122, y: 142 },
      letrero: { x: 94, y: 115, texto: "ABISMO DE AZABACHE", sub: "REGIÓN NEGRA" },
      decoracion: ["huesos", "cristal", "columna", "brasero", "grieta", "jaula", "caldero", "estanteria", "barril", "cajas", "escombros", "sarcofago", "mesa_rota", "gargola", "libros", "altar"],
    },
  ];

  const INICIO = { x: 86, y: 73 };

  // Huellas de colisión (en píxeles de mundo) de los objetos que usan arte PNG.
  // Se centran en el punto del prop y bloquean el paso de héroes y enemigos.
  const HUELLAS_PROPS = {
    columna: { hw: 17, hh: 11 },
    arbol_1: { hw: 24, hh: 12 },
    arbol_2: { hw: 26, hh: 13 },
    arbol_3: { hw: 26, hh: 13 },
    estatua: { hw: 19, hh: 12 },
    gargola: { hw: 19, hh: 12 },
    brasero: { hw: 18, hh: 12 },
    candelabro: { hw: 12, hh: 8 },
    antorcha: { hw: 8, hh: 6 },
    fuente_agua: { hw: 40, hh: 25 },
    fuente_fuego: { hw: 40, hh: 25 },
    estanteria: { hw: 37, hh: 10 },
    armario: { hw: 31, hh: 12 },
    mesa_larga: { hw: 43, hh: 15 },
    mesa_redonda: { hw: 34, hh: 18 },
    mesa_rota: { hw: 34, hh: 18 },
    silla: { hw: 10, hh: 8 },
    banco: { hw: 30, hh: 10 },
    barril: { hw: 13, hh: 9 },
    cajas: { hw: 16, hh: 11 },
    caldero: { hw: 15, hh: 10 },
    yunque: { hw: 16, hh: 9 },
    horno: { hw: 29, hh: 16 },
    arcon: { hw: 31, hh: 13 },
    cama: { hw: 34, hh: 13 },
    sarcofago: { hw: 36, hh: 13 },
    jaula: { hw: 14, hh: 10 },
    trono: { hw: 27, hh: 16 },
    altar: { hw: 25, hh: 14 },
    altar_moxes: { hw: 58, hh: 20 },
    pedestal: { hw: 14, hh: 10 },
    espejo: { hw: 12, hh: 8 },
    armas: { hw: 16, hh: 8 },
    cristal: { hw: 15, hh: 10 },
    huesos: { hw: 30, hh: 13 },
  };

  const MOBILIARIO_POR_SALA = {
    entrada: ["barril", "cajas", "banco", "escombros"],
    entrada_natural: ["planta", "raiz", "hongo", "barril", "brasero", "escombros"],
    sala_guardia: ["armas", "banco", "barril", "silla", "mesa_redonda"],
    almacen: ["cajas", "barril", "arcon", "estanteria", "mesa_rota", "armario"],
    sala_descanso: ["cama", "banco", "mesa_redonda", "silla", "vela", "barril"],
    dormitorio: ["cama", "armario", "silla", "vela", "espejo", "barril"],
    biblioteca: ["estanteria", "libros", "silla", "candelabro", "espejo", "armario"],
    jardin: ["planta", "hongo", "raiz", "banco", "escombros"],
    galeria: ["estatua", "banco", "candelabro", "planta", "espejo"],
    claustro: ["estatua", "banco", "planta", "candelabro", "espejo"],
    salon: ["silla", "banco", "barril", "cajas", "planta"],
    sala_ritual: ["vela", "candelabro", "pedestal", "cristal", "estatua", "libros"],
    trono: ["estatua", "candelabro", "brasero", "banco", "arcon", "pedestal"],
    camara_jefe: ["estatua", "candelabro", "brasero", "pedestal", "cristal", "escombros", "huesos"],
    reliquia: ["arcon", "cama", "estanteria", "vela", "candelabro", "estatua", "libros"],
    forja: ["barril", "cajas", "caldero", "armas", "mesa_rota", "escombros"],
    cripta: ["sarcofago", "vela", "candelabro", "huesos", "estatua", "pedestal"],
    osario: ["huesos", "sarcofago", "vela", "jaula", "estanteria", "caldero"],
    tortura: ["jaula", "huesos", "mesa_rota", "barril", "cajas", "escombros"],
  };

  /* ------------------------------------------------------------------ */
  /* CONSTRUCCIÓN DEL MUNDO                                            */
  /* ------------------------------------------------------------------ */

  function indice(x, y) {
    return y * COLUMNAS + x;
  }

  function dentro(x, y) {
    return x >= 0 && x < COLUMNAS && y >= 0 && y < FILAS;
  }

  function mezclarSemilla(x, y, sal) {
    let n = (x * 374761393 + y * 668265263 + (sal || 0) * 144665) >>> 0;
    n = (n ^ (n >>> 13)) * 1274126177;
    return ((n ^ (n >>> 16)) >>> 0) / 4294967296;
  }

  function cargarLista(estado, clave) {
    if (estado && Array.isArray(estado[clave])) {
      return estado[clave];
    }
    return [];
  }

  function resolverPuerta(puerta, abiertas) {
    return Object.assign({}, puerta, {
      abierta: abiertas.indexOf(puerta.id) !== -1,
    });
  }

  const OBJETOS_ESPECIALES = ["objeto-corazon", "objeto-egida", "objeto-sello"];

  function itemPorTier(lista, tier) {
    const indice = (Math.max(1, Number(tier) || 1) - 1) % lista.length;
    return lista[indice];
  }

  function itemsCofre(cofre, region) {
    const tier = region.tier;
    const objetos = [];
    const semilla = (cofre.x + cofre.y) % 7;
    const empiezaVida = (cofre.x + cofre.y) % 2 === 0;
    const agregarBasicas = function (cantidad) {
      const total = Math.max(0, Math.min(2, cantidad));
      if (!total) {
        return;
      }
      objetos.push({ id: empiezaVida ? "pocion-vida" : "pocion-mana", cantidad: 1 });
      if (total > 1) {
        objetos.push({
          id: empiezaVida ? "pocion-mana" : "pocion-vida",
          cantidad: 1,
        });
      }
    };
    if (cofre.tipo === "llave") {
      if (semilla === 0) {
        agregarBasicas(1);
      }
      return objetos;
    }
    if (cofre.tipo === "especial") {
      objetos.push({ id: itemPorTier(OBJETOS_ESPECIALES, tier), cantidad: 1 });
      if (semilla < 2) {
        agregarBasicas(1);
      }
      return objetos;
    }
    if (semilla < 3) {
      agregarBasicas(1);
    }
    return objetos;
  }

  function resolverCofre(cofre, abiertos, region) {
    const texto = String(cofre.id || "");
    let semilla = 0;
    for (let i = 0; i < texto.length; i += 1) {
      semilla = (semilla * 31 + texto.charCodeAt(i)) % 9973;
    }
    const tier = Math.max(1, Math.round(Number(region.tier) || 1));
    let oro = 4 + tier * 3 + (semilla % 7);
    if (cofre.tipo === "llave") {
      oro = 6 + tier * 2 + (semilla % 5);
    } else if (cofre.tipo === "especial") {
      oro = 14 + tier * 6 + (semilla % 9);
    }
    const resuelto = Object.assign({}, cofre, {
      abierto: abiertos.indexOf(cofre.id) !== -1,
      regionId: region.id,
      regionNombre: region.nombre,
      color: region.color,
      items: [],
    });
    if (cofre.tipo === "llave") {
      resuelto.nombre = region.llave.nombre;
      resuelto.items = itemsCofre(cofre, region);
      resuelto.recompensa = { experiencia: 0, oro: oro };
    } else if (cofre.tipo === "especial") {
      resuelto.nombre = "Cámara secreta";
      resuelto.items = itemsCofre(cofre, region);
      resuelto.recompensa = { experiencia: 0, oro: oro };
    } else {
      resuelto.nombre = "Cofre sellado";
      resuelto.items = itemsCofre(cofre, region);
      resuelto.recompensa = { experiencia: 0, oro: oro };
    }
    return resuelto;
  }

  function construirEnemigos(region, encuentro, estado) {
    const datos = estado || {};
    const distanciaJefe =
      Math.abs(encuentro.x - region.jefe.x) + Math.abs(encuentro.y - region.jefe.y);
    return Juego.Encuentros.generar({
      id: encuentro.id,
      fase: region.tier,
      cantidad: encuentro.cantidad,
      pool: encuentro.pool,
      nivelEquipo: datos.nivelEquipo || 1,
      rachaDificil: datos.rachaDificil || 0,
      jefeCercano: distanciaJefe <= 12,
    });
  }

  function resolverEncuentro(region, encuentro, resueltos, estado) {
    const enemigos = construirEnemigos(region, encuentro, estado);
    return {
      id: encuentro.id,
      nombre: encuentro.nombre,
      x: encuentro.x,
      y: encuentro.y,
      regionId: region.id,
      color: region.color,
      fase: region.tier,
      enemigos: enemigos,
      resuelto: resueltos.indexOf(encuentro.id) !== -1,
      recompensa: Juego.Encuentros.recompensaEncuentro(enemigos, {
        fase: region.tier,
        nivelEquipo: (estado || {}).nivelEquipo || 1,
      }),
    };
  }

  function celdasHuella(x, y, tipo) {
    const huella = HUELLAS_PROPS[tipo];
    if (!huella) {
      const cx = Math.floor(x);
      const cy = Math.floor(y);
      return { x0: cx, x1: cx, y0: cy, y1: cy };
    }
    const px = (x + 0.5) * CELDA;
    const py = (y + 0.5) * CELDA;
    return {
      x0: Math.floor((px - huella.hw) / CELDA),
      x1: Math.floor((px + huella.hw - 0.001) / CELDA),
      y0: Math.floor((py - huella.hh) / CELDA),
      y1: Math.floor((py + huella.hh - 0.001) / CELDA),
    };
  }

  function huellaLibre(x, y, tipo, reservadas, ocupadas) {
    const celdas = celdasHuella(x, y, tipo);
    for (let cy = celdas.y0; cy <= celdas.y1; cy += 1) {
      for (let cx = celdas.x0; cx <= celdas.x1; cx += 1) {
        const clave = cx + "," + cy;
        if (reservadas.has(clave) || ocupadas.has(clave)) {
          return false;
        }
      }
    }
    return true;
  }

  function marcarHuella(x, y, tipo, ocupadas) {
    const celdas = celdasHuella(x, y, tipo);
    for (let cy = celdas.y0; cy <= celdas.y1; cy += 1) {
      for (let cx = celdas.x0; cx <= celdas.x1; cx += 1) {
        ocupadas.add(cx + "," + cy);
      }
    }
  }

  function colocarProp(resultado, prop, reservadas, ocupadas) {
    if (!huellaLibre(prop.x, prop.y, prop.tipo, reservadas, ocupadas)) {
      return false;
    }
    resultado.props.push(prop);
    marcarHuella(prop.x, prop.y, prop.tipo, ocupadas);
    return true;
  }

  function colocarFuenteFuego(sala, region, resultado, reservadas, ocupadas) {
    const centroX = Math.round(sala.x + sala.w / 2);
    const centroY = Math.round(sala.y + sala.h / 2);
        const candidatos = [
          { x: sala.x + 3, y: centroY },
          { x: sala.x + sala.w - 4, y: centroY },
          { x: centroX, y: centroY },
          { x: centroX, y: sala.y + 2 },
          { x: centroX, y: sala.y + sala.h - 3 },
        ];
    for (let i = 0; i < candidatos.length; i += 1) {
      if (
        colocarProp(
          resultado,
          { tipo: "fuente_fuego", x: candidatos[i].x, y: candidatos[i].y, regionId: region.id },
          reservadas,
          ocupadas
        )
      ) {
        return true;
      }
    }
    for (let y = sala.y + 2; y < sala.y + sala.h - 2; y += 1) {
      for (let x = sala.x + 2; x < sala.x + sala.w - 2; x += 1) {
        if (
          colocarProp(
            resultado,
            { tipo: "fuente_fuego", x: x, y: y, regionId: region.id },
            reservadas,
            ocupadas
          )
        ) {
          return true;
        }
      }
    }
    return false;
  }

  function rangoInterior(sala, margen) {
    const m = margen == null ? 2 : margen;
    const x0 = sala.x + m;
    const y0 = sala.y + m;
    const x1 = sala.x + sala.w - 1 - m;
    const y1 = sala.y + sala.h - 1 - m;
    return { x0, y0, x1, y1, cx: Math.round((x0 + x1) / 2), cy: Math.round((y0 + y1) / 2) };
  }

  function colocarEnLista(resultado, lista, reservadas, ocupadas) {
    for (let i = 0; i < lista.length; i += 1) {
      const item = lista[i];
      if (colocarProp(resultado, item, reservadas, ocupadas)) return true;
    }
    return false;
  }

  function colocarGrupo(resultado, puntos, tipo, region, reservadas, ocupadas, extra) {
    puntos.forEach(function (p) {
      colocarProp(resultado, Object.assign({ tipo: tipo, x: p.x, y: p.y, regionId: region.id }, extra || {}), reservadas, ocupadas);
    });
  }

  function zonaLibre(sala, x, y, w, h) {
    return x >= sala.x + 1 && y >= sala.y + 1 && x + w <= sala.x + sala.w - 1 && y + h <= sala.y + sala.h - 1;
  }

  function colocarAlfombraSala(resultado, sala, region, opciones) {
    const cfg = opciones || {};
    const maxW = cfg.maxW || Math.min(sala.w - 4, 14);
    const maxH = cfg.maxH || Math.min(sala.h - 4, 8);
    if (maxW < 3 || maxH < 2) return;
    const w = Math.max(3, Math.floor(maxW * (cfg.escalaW || 0.5)));
    const h = Math.max(2, Math.floor(maxH * (cfg.escalaH || 0.5)));
    const cx = typeof cfg.cx === "number" ? cfg.cx : (sala.x + sala.w / 2);
    const cy = typeof cfg.cy === "number" ? cfg.cy : (sala.y + sala.h / 2);
    resultado.alfombras.push({
      x: cx - w / 2,
      y: cy - h / 2,
      w: w,
      h: h,
      color: region.color,
      regionId: region.id,
      tipo: sala.tipo,
    });
  }

  function nombreTemaSala(sala, region) {
    if (sala.tema) return sala.tema;
    if (sala.tipo === "trono") return region.id === "negro" ? "camara_jefe" : "sala_trono";
    if (sala.tipo === "biblioteca") return "biblioteca";
    if (sala.tipo === "cripta" || sala.tipo === "osario") return "cripta";
    if (sala.tipo === "forja") return "forja";
    if (sala.tipo === "jardin") return "jardin";
    if (sala.tipo === "galeria") return "galeria";
    if (sala.tipo === "claustro") return "claustro";
    if (sala.tipo === "salon") {
      if (region.id === "negro") return "sala_ritual";
      if (region.id === "azul") return "sala_descanso";
      return "sala_descanso";
    }
    if (sala.tipo === "reliquia") {
      if (region.id === "verde") return "dormitorio";
      if (region.id === "blanco") return "sala_ritual";
      if (region.id === "rojo") return "almacen";
      if (region.id === "negro") return "tortura";
      if (region.id === "azul") return "sala_ritual";
      return "reliquia";
    }
    if (sala.tipo === "entrada") {
      if (region.id === "verde") return "entrada_natural";
      if (region.id === "blanco") return "sala_guardia";
      if (region.id === "azul") return "sala_descanso";
      if (region.id === "rojo") return "almacen";
      if (region.id === "negro") return "tortura";
      return "entrada";
    }
    return sala.tipo;
  }

  function colocarEnBorde(resultado, sala, tipo, region, reservadas, ocupadas, opciones) {
    const cfg = opciones || {};
    const margen = cfg.margen == null ? 2 : cfg.margen;
    const y = cfg.y == null ? (sala.y + margen) : cfg.y;
    const desde = cfg.desde == null ? (sala.x + margen) : cfg.desde;
    const hasta = cfg.hasta == null ? (sala.x + sala.w - 1 - margen) : cfg.hasta;
    const paso = cfg.paso == null ? 3 : cfg.paso;
    const max = cfg.max == null ? 99 : cfg.max;
    let puestos = 0;
    for (let x = desde; x <= hasta && puestos < max; x += paso) {
      if (colocarProp(resultado, { tipo: tipo, x: x, y: y, regionId: region.id }, reservadas, ocupadas)) puestos += 1;
    }
    return puestos;
  }

  function crearDecoracion(sala, region, resultado, reservadas, ocupadas) {
    const ancho = sala.w;
    const alto = sala.h;
    const r = rangoInterior(sala, 2);
    const centroX = r.cx;
    const centroY = r.cy;
    const tema = nombreTemaSala(sala, region);
    const variante = Math.abs(Math.round(mezclarSemilla(sala.x, sala.y, region.tier * 97) * 10));

    function P(tipo, x, y, extra) {
      return colocarProp(resultado, Object.assign({ tipo: tipo, x: x, y: y, regionId: region.id }, extra || {}), reservadas, ocupadas);
    }
    function grupo(tipo, puntos, extra) { colocarGrupo(resultado, puntos, tipo, region, reservadas, ocupadas, extra); }
    function marcoColumnas() {
      if (ancho < 14 || alto < 10) return;
      grupo("columna", [
        { x: sala.x + 3, y: sala.y + 3 },
        { x: sala.x + ancho - 4, y: sala.y + 3 },
        { x: sala.x + 3, y: sala.y + alto - 4 },
        { x: sala.x + ancho - 4, y: sala.y + alto - 4 },
      ]);
    }
    function marcoArboles() {
      if (ancho < 14 || alto < 10) return;
      const tiposArbol = ["arbol_1", "arbol_2", "arbol_3"];
      P(tiposArbol[variante % 3], sala.x + 3, sala.y + 3);
      P(tiposArbol[(variante + 1) % 3], sala.x + ancho - 4, sala.y + 3);
      P(tiposArbol[(variante + 2) % 3], sala.x + 3, sala.y + alto - 4);
      P(tiposArbol[variante % 3], sala.x + ancho - 4, sala.y + alto - 4);
    }
    function lucesEsquinas(tipo) {
      grupo(tipo, [
        { x: sala.x + 2, y: sala.y + 2 },
        { x: sala.x + ancho - 3, y: sala.y + 2 },
        { x: sala.x + 2, y: sala.y + alto - 3 },
        { x: sala.x + ancho - 3, y: sala.y + alto - 3 },
      ]);
    }

    if (region.id === "verde") marcoArboles();
    else marcoColumnas();

    if (tema === "sala_trono" || tema === "camara_jefe") {
      colocarAlfombraSala(resultado, sala, region, { maxW: Math.min(ancho - 4, 14), maxH: Math.min(alto - 5, 8), cx: centroX, cy: centroY + 1 });
      P("trono", centroX, sala.y + 2);
      if (alto >= 8) P("altar", centroX, sala.y + 5);
      P("estatua", centroX - 4, sala.y + 3);
      P("estatua", centroX + 4, sala.y + 3);
      grupo("candelabro", [
        { x: centroX - 6, y: sala.y + 4 },
        { x: centroX + 6, y: sala.y + 4 },
      ]);

      P("estandarte", centroX - 6, sala.y + 2, { variante: region.id, color: region.color });
      P("estandarte", centroX + 6, sala.y + 2, { variante: region.id, color: region.color });
      P("pedestal", centroX - 3, sala.y + alto - 4);
      P("pedestal", centroX + 3, sala.y + alto - 4);
      P("cristal", centroX, sala.y + alto - 3);
      if (tema === "camara_jefe") {
        grupo("huesos", [{ x: sala.x + 3, y: sala.y + alto - 4 }, { x: sala.x + ancho - 4, y: sala.y + alto - 4 }]);
        P("escombros", sala.x + 4, centroY);
        P("grieta", sala.x + ancho - 5, centroY + 1);
        P("brasero", sala.x + 3, sala.y + 3);
        P("brasero", sala.x + ancho - 4, sala.y + 3);
      } else {
        grupo("banco", [{ x: centroX - 5, y: sala.y + alto - 3 }, { x: centroX + 5, y: sala.y + alto - 3 }]);
        P("brasero", sala.x + 3, sala.y + 3);
        P("brasero", sala.x + ancho - 4, sala.y + 3);
      }
      colocarFuenteFuego(sala, region, resultado, reservadas, ocupadas);
    } else if (tema === "biblioteca") {
      colocarEnBorde(resultado, sala, "estanteria", region, reservadas, ocupadas, { y: sala.y + 1, desde: sala.x + 2, hasta: sala.x + ancho - 3, paso: 4 });
      colocarEnBorde(resultado, sala, "estanteria", region, reservadas, ocupadas, { y: sala.y + alto - 2, desde: sala.x + 2, hasta: sala.x + ancho - 3, paso: 5, max: Math.max(1, Math.floor((ancho - 4) / 5)) });
      if (variante % 2 === 0) {
        P("mesa_larga", centroX, centroY + 1);
        grupo("silla", [{ x: centroX - 2, y: centroY + 1 }, { x: centroX + 2, y: centroY + 1 }, { x: centroX, y: centroY - 1 }]);
      } else {
        P("mesa_redonda", centroX - 2, centroY + 1);
        P("mesa_redonda", centroX + 3, centroY);
        grupo("silla", [{ x: centroX - 4, y: centroY + 1 }, { x: centroX, y: centroY + 1 }, { x: centroX + 5, y: centroY }]);
      }
      P("libros", centroX + (variante % 2 ? -1 : 1), centroY - 1);
      P("candelabro", sala.x + 2, centroY);
      P("candelabro", sala.x + ancho - 3, centroY);
      P("armario", sala.x + ancho - 4, sala.y + 2);
      P("espejo", sala.x + 2, sala.y + 2);
    } else if (tema === "cripta" || tema === "osario") {
      const yFila1 = sala.y + 3;
      const yFila2 = sala.y + alto - 4;
      grupo("sarcofago", [
        { x: sala.x + 3, y: yFila1 },
        { x: centroX, y: yFila1 },
        { x: sala.x + ancho - 4, y: yFila1 },
      ]);
      if (alto >= 12) grupo("sarcofago", [
        { x: sala.x + 3, y: yFila2 },
        { x: sala.x + ancho - 4, y: yFila2 },
      ]);
      P("estatua", sala.x + 2, centroY);
      P("estatua", sala.x + ancho - 3, centroY);
      P("pedestal", centroX, centroY);
      P("vela", sala.x + 2, sala.y + 2);
      P("vela", sala.x + ancho - 3, sala.y + 2);
      grupo("huesos", [{ x: centroX - 2, y: sala.y + alto - 3 }, { x: centroX + 2, y: sala.y + alto - 3 }, { x: centroX, y: sala.y + 4 }]);

      if (tema === "osario") {
        P("jaula", sala.x + ancho - 4, centroY);
        P("caldero", sala.x + 3, sala.y + alto - 3);
        P("escombros", centroX + 3, centroY + 1);
      }
    } else if (tema === "forja") {
      P("horno", sala.x + 3, sala.y + 2);
      P("yunque", centroX, centroY);
      P("armas", centroX + 2, centroY - 1);
      P("barril", sala.x + ancho - 3, sala.y + 2);
      P("cajas", sala.x + 2, sala.y + alto - 3);
      P("caldero", sala.x + ancho - 3, sala.y + alto - 3);
      P("mesa_rota", centroX + 1, sala.y + alto - 3);
      P("escombros", centroX - 3, sala.y + alto - 3);
    } else if (tema === "dormitorio") {
      P("cama", sala.x + 3, sala.y + alto - 3);
      P("armario", sala.x + ancho - 4, sala.y + 2);
      P("mesa_redonda", centroX + 1, centroY);
      P("silla", centroX + 3, centroY);
      P("vela", sala.x + 2, sala.y + 2);
      P("espejo", centroX, sala.y + 2);
      P("barril", sala.x + ancho - 3, sala.y + alto - 3);
    } else if (tema === "sala_guardia") {
      P("mesa_redonda", centroX, centroY + 1);
      grupo("silla", [{ x: centroX - 2, y: centroY + 1 }, { x: centroX + 2, y: centroY + 1 }]);
      P("armas", sala.x + 2, sala.y + 2);
      P("armas", sala.x + ancho - 3, sala.y + 2);
      P("estanteria", sala.x + 2, sala.y + 2);
      P("banco", sala.x + 3, sala.y + alto - 3);
      P("banco", sala.x + ancho - 4, sala.y + alto - 3);
      P("barril", sala.x + 2, sala.y + alto - 3);
      P("estandarte", sala.x + ancho - 4, sala.y + 2, { variante: region.id, color: region.color });
    } else if (tema === "almacen") {
      grupo("cajas", [{ x: sala.x + 2, y: sala.y + 2 }, { x: sala.x + 4, y: sala.y + 2 }, { x: sala.x + 2, y: sala.y + alto - 3 }]);
      grupo("barril", [{ x: sala.x + ancho - 3, y: sala.y + 2 }, { x: sala.x + ancho - 5, y: sala.y + 2 }, { x: sala.x + ancho - 3, y: sala.y + alto - 3 }]);
      P("arcon", centroX, sala.y + alto - 3);
      P("estanteria", centroX, sala.y + 2);
      P("mesa_rota", centroX + 2, centroY + 1);
      P("armario", sala.x + ancho - 4, centroY);
    } else if (tema === "sala_ritual") {
      colocarAlfombraSala(resultado, sala, region, { maxW: Math.min(ancho - 6, 8), maxH: Math.min(alto - 6, 6), cx: centroX, cy: centroY + 1 });
      P("altar", centroX, centroY);
      P("cristal", centroX, centroY - 2);
      grupo("vela", [{ x: centroX - 2, y: centroY - 1 }, { x: centroX + 2, y: centroY - 1 }, { x: centroX - 2, y: centroY + 2 }, { x: centroX + 2, y: centroY + 2 }]);
      grupo("pedestal", [{ x: centroX - 4, y: centroY }, { x: centroX + 4, y: centroY }]);
      grupo("estatua", [{ x: sala.x + 3, y: sala.y + 3 }, { x: sala.x + ancho - 4, y: sala.y + 3 }]);
      P("candelabro", sala.x + 2, sala.y + alto - 3);
      P("candelabro", sala.x + ancho - 3, sala.y + alto - 3);
      P("estandarte", sala.x + 3, sala.y + 2, { variante: region.id, color: region.color });
      if (region.id === "rojo") P("estandarte", sala.x + ancho - 3, sala.y + 2, { variante: "rojo", color: region.color });
      if (region.id === "negro") P("estandarte", sala.x + ancho - 3, sala.y + 2, { variante: "negro", color: region.color });
      if (region.id === "blanco") P("estandarte", centroX, sala.y + 2, { variante: "blanco", color: region.color });
      if (region.id === "azul") P("estandarte", centroX, sala.y + 2, { variante: "azul", color: region.color });
      if (region.id === "azul") P("libros", sala.x + 3, sala.y + alto - 3);
    } else if (tema === "tortura") {
      P("jaula", sala.x + 3, sala.y + 2);
      P("jaula", sala.x + ancho - 4, sala.y + 2);
      P("huesos", centroX, centroY + 1);
      P("mesa_rota", centroX + 2, centroY);
      P("barril", sala.x + ancho - 3, sala.y + alto - 3);
      P("cajas", sala.x + 2, sala.y + alto - 3);
      P("escombros", centroX - 3, sala.y + alto - 3);
      P("silla", centroX - 2, centroY - 1);
    } else if (tema === "sala_descanso") {
      P("cama", sala.x + 3, sala.y + alto - 3);
      P("banco", sala.x + ancho - 4, sala.y + alto - 3);
      P("mesa_redonda", centroX, centroY);
      P("silla", centroX + 2, centroY);
      P("barril", sala.x + ancho - 3, sala.y + 2);
      P("fuente_agua", sala.x + 3, sala.y + 2);
      P("vela", centroX - 1, centroY - 1);
      P("armario", sala.x + ancho - 4, sala.y + 2);
    } else if (tema === "entrada_natural") {
      grupo("planta", [{ x: sala.x + 2, y: sala.y + 2 }, { x: sala.x + ancho - 3, y: sala.y + 2 }, { x: sala.x + 2, y: sala.y + alto - 3 }]);
      grupo("raiz", [{ x: centroX - 3, y: centroY }, { x: centroX + 4, y: sala.y + alto - 4 }]);
      P("hongo", centroX, sala.y + alto - 3);
      P("barril", sala.x + ancho - 3, sala.y + alto - 3);
      grupo("brasero", [{ x: sala.x + 3, y: centroY }, { x: sala.x + ancho - 4, y: centroY }]);
      P("escombros", centroX, sala.y + 2);
    } else if (tema === "jardin") {
      P("fuente_agua", centroX, centroY);
      grupo("planta", [{ x: sala.x + 2, y: sala.y + 2 }, { x: sala.x + ancho - 3, y: sala.y + 2 }, { x: sala.x + 2, y: sala.y + alto - 3 }, { x: sala.x + ancho - 3, y: sala.y + alto - 3 }]);
      grupo("hongo", [{ x: centroX - 3, y: sala.y + alto - 4 }, { x: centroX + 3, y: sala.y + alto - 4 }]);
      P("banco", sala.x + 3, centroY + 3);
      P("banco", sala.x + ancho - 4, centroY + 3);
      P("raiz", sala.x + ancho - 4, centroY - 2);
    } else if (tema === "galeria" || tema === "claustro") {
      P("estatua", centroX - 4, sala.y + 3);
      P("estatua", centroX + 4, sala.y + 3);
      P("banco", centroX, sala.y + alto - 3);
      P("mesa_redonda", centroX, centroY + 1);
      P("silla", centroX + 2, centroY + 1);
      P("candelabro", sala.x + 2, centroY);
      P("candelabro", sala.x + ancho - 3, centroY);
      P("planta", sala.x + 2, sala.y + 2);
      P("espejo", sala.x + ancho - 3, sala.y + 2);
    } else {
      colocarAlfombraSala(resultado, sala, region, { maxW: Math.min(ancho - 4, 8), maxH: Math.min(alto - 4, 5) });
      P("mesa_redonda", centroX, centroY);
      P("silla", centroX + 2, centroY);
      P("brasero", sala.x + 2, sala.y + 2);
      P("cajas", sala.x + ancho - 3, sala.y + alto - 3);
    }

    // Variaciones controladas por sala: rellenan rincones sin tapar centro/pasos.
    const extras = MOBILIARIO_POR_SALA[tema] || MOBILIARIO_POR_SALA[sala.tipo] || [];
    const candidatos = extras.concat(region.decoracion.filter(function (t) { return extras.indexOf(t) !== -1; }));
    const usados = {};
    let ultimo = null;
    const cantidad = Math.max(1, Math.floor((ancho * alto) / 90));
    for (let i = 0; i < cantidad; i += 1) {
      const disponiblesBase = candidatos.filter(function (tipo) {
        return tipo !== ultimo && (usados[tipo] || 0) < 1;
      });
      const disponibles = disponiblesBase.length ? disponiblesBase : candidatos.filter(function (tipo) { return tipo !== ultimo; });
      if (!disponibles.length) break;
      const tipo = disponibles[Math.floor(mezclarSemilla(sala.x + i * 19, sala.y + i * 13, region.tier * 41 + i) * disponibles.length)];
      usados[tipo] = (usados[tipo] || 0) + 1;
      ultimo = tipo;
      for (let intento = 0; intento < 18; intento += 1) {
        const rx = Math.floor(mezclarSemilla(sala.x + i * 7 + intento * 23, sala.y + i * 3 + intento * 11, region.tier + 13) * (ancho - 4)) + 2;
        const ry = Math.floor(mezclarSemilla(sala.y + i * 5 + intento * 17, sala.x + i * 9 + intento * 7, region.tier + 29) * (alto - 4)) + 2;
        const x = sala.x + rx;
        const y = sala.y + ry;
        if (Math.abs(x - centroX) <= 1 && Math.abs(y - centroY) <= 1) continue;
        if (colocarProp(resultado, { tipo: tipo, x: x, y: y, regionId: region.id }, reservadas, ocupadas)) break;
      }
    }
  }

  function construir(estado) {
    const datosEstado = estado || {};
    const suelo = new Uint8Array(COLUMNAS * FILAS);
    const rejillaRegion = new Int8Array(COLUMNAS * FILAS);
    const cofresAbiertos = cargarLista(datosEstado, "cofresAbiertos");
    const puertasAbiertas = cargarLista(datosEstado, "puertasAbiertas");
    const encuentrosResueltos = cargarLista(datosEstado, "encuentrosResueltos");
    const completados = cargarLista(datosEstado, "completados");

    const resultado = {
      props: [],
      alfombras: [],
      luces: [],
      letreros: [],
      puertas: [],
      cofres: [],
      encuentros: [],
      jefes: [],
      pedestales: [],
    };

    // Celdas reservadas para pasos, puertas e interactuables. Evita que un
    // objeto sólido bloquee cofres, encuentros, sellos o corredores.
    const reservadas = new Set();
    const ocupadasProps = new Set();

    function reservarRect(x, y, w, h, margen) {
      const pad = margen == null ? 1 : margen;
      for (let cy = Math.floor(y) - pad; cy < Math.ceil(y + h) + pad; cy += 1) {
        for (let cx = Math.floor(x) - pad; cx < Math.ceil(x + w) + pad; cx += 1) {
          reservadas.add(cx + "," + cy);
        }
      }
    }

    function reservarCelda(x, y, margen) {
      reservarRect(x, y, 1, 1, margen == null ? 1 : margen);
    }

    REGIONES.forEach(function (region) {
      region.pasillos.forEach(function (pasillo) {
        reservarRect(pasillo.x, pasillo.y, pasillo.w, pasillo.h, 1);
      });
      region.puertas.forEach(function (puerta) {
        reservarRect(puerta.x, puerta.y, puerta.w, puerta.h, 1);
      });
      region.cofres.forEach(function (cofre) {
        reservarCelda(cofre.x, cofre.y, 1);
      });
      region.encuentros.forEach(function (encuentro) {
        reservarCelda(encuentro.x, encuentro.y, 1);
      });
      reservarCelda(region.jefe.x, region.jefe.y, 1);
      reservarCelda(region.pedestal.x, region.pedestal.y, 1);
      reservarCelda(region.letrero.x, region.letrero.y, 1);
    });
    reservarCelda(INICIO.x, INICIO.y, 2);

    function tallar(x, y, w, h, regionId) {
      const regionIndice = INDICE_REGION[regionId] || 6;
      for (let py = y; py < y + h; py += 1) {
        for (let px = x; px < x + w; px += 1) {
          if (!dentro(px, py)) {
            continue;
          }
          suelo[indice(px, py)] = 1;
          rejillaRegion[indice(px, py)] = regionIndice;
        }
      }
    }

    // Encrucijada central y avenidas neutras.
    tallar(78, 60, 17, 17, "hub");
    tallar(40, 64, 38, 3, "hub");
    tallar(94, 64, 16, 3, "hub");
    tallar(91, 31, 3, 29, "hub");
    tallar(93, 30, 11, 3, "hub");
    tallar(85, 76, 3, 28, "hub");

    // Ramas hacia el Foso Esmeralda y la Forja Rubí.
    tallar(39, 49, 3, 15, "verde");
    tallar(39, 64, 3, 3, "hub");
    tallar(39, 67, 3, 37, "rojo");

        function tallarSiLibre(x, y, w, h, regionId) {
      for (let py = y; py < y + h; py += 1) {
        for (let px = x; px < x + w; px += 1) {
          if (!dentro(px, py)) return false;
          if (reservadas.has(px + "," + py)) return false;
          if (suelo[indice(px, py)] === 1) return false;
        }
      }
      tallar(x, y, w, h, regionId);
      return true;
    }

    function aplicarVariacionForma(sala, region) {
      if (sala.tipo === "trono") return;
      const sem = Math.floor(mezclarSemilla(sala.x * 3, sala.y * 7, region.tier * 91 + sala.w) * 100);
      const variantes = [];
      if (sala.w >= 14 && sala.h >= 10) {
        variantes.push({ x: sala.x + 2, y: sala.y - 2, w: 4, h: 2 });
        variantes.push({ x: sala.x + sala.w - 6, y: sala.y - 2, w: 4, h: 2 });
        variantes.push({ x: sala.x + 2, y: sala.y + sala.h, w: 4, h: 2 });
        variantes.push({ x: sala.x + sala.w - 6, y: sala.y + sala.h, w: 4, h: 2 });
        variantes.push({ x: sala.x - 2, y: sala.y + 2, w: 2, h: 4 });
        variantes.push({ x: sala.x + sala.w, y: sala.y + sala.h - 6, w: 2, h: 4 });
      } else if (sala.w >= 10 && sala.h >= 8) {
        variantes.push({ x: sala.x + 2, y: sala.y - 2, w: 3, h: 2 });
        variantes.push({ x: sala.x + sala.w - 5, y: sala.y + sala.h, w: 3, h: 2 });
        variantes.push({ x: sala.x - 2, y: sala.y + 2, w: 2, h: 3 });
        variantes.push({ x: sala.x + sala.w, y: sala.y + sala.h - 5, w: 2, h: 3 });
      }
      if (!variantes.length) return;
      const cantidad = 1 + (sem % 2);
      for (let i = 0; i < cantidad; i += 1) {
        const idxV = (sem + i * 17) % variantes.length;
        tallarSiLibre(variantes[idxV].x, variantes[idxV].y, variantes[idxV].w, variantes[idxV].h, region.id);
      }
    }

    REGIONES.forEach(function (region) {
      region.salas.forEach(function (sala) {
        tallar(sala.x, sala.y, sala.w, sala.h, region.id);
        aplicarVariacionForma(sala, region);
        crearDecoracion(sala, region, resultado, reservadas, ocupadasProps);
      });
      region.pasillos.forEach(function (pasillo) {
        tallar(pasillo.x, pasillo.y, pasillo.w, pasillo.h, region.id);
      });
      region.puertas.forEach(function (puerta) {
        resultado.puertas.push(
          resolverPuerta(
            Object.assign({}, puerta, { regionId: region.id, color: region.color }),
            puertasAbiertas
          )
        );
      });
      region.cofres.forEach(function (cofre) {
        resultado.cofres.push(resolverCofre(cofre, cofresAbiertos, region));
      });
      region.encuentros.forEach(function (encuentro) {
        resultado.encuentros.push(
          resolverEncuentro(region, encuentro, encuentrosResueltos, datosEstado)
        );
      });
      resultado.jefes.push({
        regionId: region.id,
        nodoId: region.nodoId,
        nombre: region.nombre,
        color: region.color,
        x: region.jefe.x,
        y: region.jefe.y,
        completado: completados.indexOf(region.nodoId) !== -1,
      });
      resultado.pedestales.push({
        regionId: region.id,
        color: region.color,
        x: region.pedestal.x,
        y: region.pedestal.y,
        completado: completados.indexOf(region.nodoId) !== -1,
      });
      resultado.letreros.push({
        x: region.letrero.x,
        y: region.letrero.y,
        texto: region.letrero.texto,
        sub: region.letrero.sub,
        color: region.color,
      });
    });

    // Decoración fija de la Encrucijada.
    resultado.props.push({ tipo: "altar_moxes", x: 86, y: 68, regionId: "hub" });
    resultado.props.push({ tipo: "estatua", x: 80, y: 62, regionId: "hub" });
    resultado.props.push({ tipo: "estatua", x: 92, y: 62, regionId: "hub" });
    resultado.props.push({ tipo: "estatua", x: 80, y: 74, regionId: "hub" });
    resultado.props.push({ tipo: "estatua", x: 92, y: 74, regionId: "hub" });
    resultado.props.push({ tipo: "brasero", x: 79, y: 67, regionId: "hub" });
    resultado.props.push({ tipo: "brasero", x: 93, y: 67, regionId: "hub" });

    [
      { regionId: "verde", x: 39, y: 56 },
      { regionId: "verde", x: 41, y: 56 },
      { regionId: "verde", x: 39, y: 61 },
      { regionId: "verde", x: 41, y: 61 },
      { regionId: "blanco", x: 91, y: 42 },
      { regionId: "blanco", x: 93, y: 42 },
      { regionId: "blanco", x: 91, y: 48 },
      { regionId: "blanco", x: 93, y: 48 },
      { regionId: "azul", x: 98, y: 64 },
      { regionId: "azul", x: 98, y: 66 },
      { regionId: "azul", x: 104, y: 64 },
      { regionId: "azul", x: 104, y: 66 },
      { regionId: "negro", x: 85, y: 88 },
      { regionId: "negro", x: 87, y: 88 },
      { regionId: "negro", x: 85, y: 94 },
      { regionId: "negro", x: 87, y: 94 },
      { regionId: "rojo", x: 39, y: 86 },
      { regionId: "rojo", x: 41, y: 86 },
      { regionId: "rojo", x: 39, y: 94 },
      { regionId: "rojo", x: 41, y: 94 },
    ].forEach(function (p) {
      const region = REGIONES.find(function (r) { return r.id === p.regionId; });
      resultado.props.push({
        tipo: "estandarte",
        variante: p.regionId,
        x: p.x,
        y: p.y,
        regionId: p.regionId,
        color: region ? region.color : "#d7ad55",
      });
    });
    resultado.letreros.push({
      x: 86,
      y: 63,
      texto: "LA ENCRUCIJADA",
      sub: "CINCO SELLOS · CINCO MOXES",
      color: "#d7ad55",
    });

    // Paredes visibles y antorchas montadas en muro.
    const paredRegion = new Int8Array(COLUMNAS * FILAS);
    paredRegion.fill(-1);
    const vecinos = [
      { dx: 0, dy: -1 },
      { dx: 1, dy: 0 },
      { dx: 0, dy: 1 },
      { dx: -1, dy: 0 },
    ];
    const diagonales = [
      { dx: -1, dy: -1 },
      { dx: 1, dy: -1 },
      { dx: 1, dy: 1 },
      { dx: -1, dy: 1 },
    ];

    for (let y = 0; y < FILAS; y += 1) {
      for (let x = 0; x < COLUMNAS; x += 1) {
        const i = indice(x, y);
        if (suelo[i]) {
          continue;
        }
        let regionVecina = -1;
        for (let v = 0; v < vecinos.length; v += 1) {
          const nx = x + vecinos[v].dx;
          const ny = y + vecinos[v].dy;
          if (!dentro(nx, ny) || !suelo[indice(nx, ny)]) {
            continue;
          }
          regionVecina = rejillaRegion[indice(nx, ny)];
          break;
        }
        let cardinal = regionVecina >= 0;
        if (regionVecina < 0) {
          for (let v = 0; v < diagonales.length; v += 1) {
            const nx = x + diagonales[v].dx;
            const ny = y + diagonales[v].dy;
            if (!dentro(nx, ny) || !suelo[indice(nx, ny)]) {
              continue;
            }
            regionVecina = rejillaRegion[indice(nx, ny)];
            break;
          }
        }
        if (regionVecina < 0) {
          continue;
        }
        paredRegion[i] = regionVecina;
        if (!cardinal) {
          continue;
        }
        if (mezclarSemilla(x, y, 11) < 0.17) {
          const region = REGIONES[regionVecina - 1];
          const color = region ? region.color : "#d7ad55";
          const luz = {
            x: (x + 0.5) * CELDA,
            y: (y + 0.5) * CELDA,
            radio: 134,
            color: color,
            fuerza: 0.52,
            fuerzaBase: 0.52,
          };
          if (reservadas.has(x + "," + y)) continue;
          resultado.props.push({
            tipo: "antorcha",
            x: x,
            y: y,
            regionId: region ? region.id : "hub",
            color: color,
            muro: true,
            encendido: true,
            luz: luz,
          });
          resultado.luces.push(luz);
        }
      }
    }

    const LUZ_POR_PROP = {
      brasero: { radio: 195, fuerza: 0.56, color: "#ff9a4a" },
      candelabro: { radio: 170, fuerza: 0.5, color: "#ffd489" },
      fuente_agua: { radio: 215, fuerza: 0.5, color: "#8fd8ff" },
      fuente_fuego: { radio: 240, fuerza: 0.68, color: "#ff8a3c" },
      horno: { radio: 195, fuerza: 0.58, color: "#ff8a3c" },
      caldero: { radio: 135, fuerza: 0.4 },
      vela: { radio: 85, fuerza: 0.28, color: "#ffd489" },
      altar: { radio: 185, fuerza: 0.48, color: "#ffd489" },
      altar_moxes: { radio: 220, fuerza: 0.38, color: "#f6dc91" },
      cristal: { radio: 150, fuerza: 0.46, color: "#8fe8ff" },
      hongo: { radio: 92, fuerza: 0.24, color: "#7dff9e" },
      espejo: { radio: 105, fuerza: 0.3, color: "#bcd6ff" },
      trono: { radio: 160, fuerza: 0.4 },
      estandarte: { radio: 105, fuerza: 0.26 },
    };

    resultado.props.forEach(function (prop) {
      if (prop.luz) {
        prop.encendido = prop.encendido !== false;
        return;
      }
      const config = LUZ_POR_PROP[prop.tipo];
      if (!config) {
        return;
      }
      const region = PALETAS[prop.regionId] || PALETAS.hub;
      const luz = {
        x: (prop.x + 0.5) * CELDA,
        y: (prop.y + 0.5) * CELDA,
        radio: config.radio,
        color: config.color || region.acento,
        fuerza: config.fuerza,
        fuerzaBase: config.fuerza,
      };
      prop.luz = luz;
      prop.encendido = true;
      resultado.luces.push(luz);
    });

    const propsRegistrados = cargarLista(estado, "propsRegistrados");
    resultado.props.forEach(function (prop) {
      if (!prop.id) {
        prop.id = (prop.regionId || "hub") + ":" + prop.tipo + (prop.variante ? "_" + prop.variante : "") + ":" + prop.x + ":" + prop.y;
      }
      prop.buscado = propsRegistrados.indexOf(prop.id) !== -1;
    });

    resultado.pedestales.forEach(function (pedestal) {
      resultado.luces.push({
        x: (pedestal.x + 0.5) * CELDA,
        y: (pedestal.y + 0.5) * CELDA,
        radio: 190,
        color: pedestal.color,
        fuerza: 0.5,
      });
    });

    // Las luces de las antorchas de muro ya viven en resultado.luces.

    return {
      celda: CELDA,
      columnas: COLUMNAS,
      filas: FILAS,
      mundo: { ancho: COLUMNAS * CELDA, alto: FILAS * CELDA },
      suelo: suelo,
      rejillaRegion: rejillaRegion,
      paredRegion: paredRegion,
      puertas: resultado.puertas,
      cofres: resultado.cofres,
      encuentros: resultado.encuentros,
      jefes: resultado.jefes,
      pedestales: resultado.pedestales,
      props: resultado.props,
      alfombras: resultado.alfombras,
      luces: resultado.luces,
      letreros: resultado.letreros,
      regiones: REGIONES.map(function (region) {
        return Object.assign({}, region);
      }),
      inicio: { x: (INICIO.x + 0.5) * CELDA, y: (INICIO.y + 0.5) * CELDA },
      obtenerRegion: function (x, y) {
        const cx = Math.floor(x / CELDA);
        const cy = Math.floor(y / CELDA);
        if (!dentro(cx, cy)) {
          return null;
        }
        const valor = rejillaRegion[indice(cx, cy)];
        if (!valor) {
          return null;
        }
        if (valor === 6) {
          return { id: "hub", nombre: PALETAS.hub.nombre, color: PALETAS.hub.acento };
        }
        const region = REGIONES[valor - 1];
        return region || null;
      },
    };
  }

  Juego.Mazmorra = {
    CELDA: CELDA,
    COLUMNAS: COLUMNAS,
    FILAS: FILAS,
    PALETAS: PALETAS,
    REGIONES: REGIONES,
    HUELLAS_PROPS: HUELLAS_PROPS,
    construir: construir,
    llaveDeRegion: function (regionId) {
      const region = REGIONES.find(function (candidato) {
        return candidato.id === regionId;
      });
      return region ? region.llave : null;
    },
  };
})();

