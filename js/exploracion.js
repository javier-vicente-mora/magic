/* ==========================================================================
   EXPLORACIÓN Y PROGRESIÓN · LOS CINCO MOXES
   Cinco laberintos, un jefe por nivel y un Mox como única salida. El humano
   camina con cuatro aliados; solo los aliados entran en combate.
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  const CLAVE_GUARDADO = "etherfall.progreso.v5";
  const CLAVES_ANTERIORES = ["etherfall.progreso.v4", "etherfall.progreso.v3"];
  const VERSION_GUARDADO = 5;
  const VERSIONES_ACEPTADAS = [5, 4, 3];
  const NIVEL_MAX_EQUIPO = 5;
  const XP_POR_NIVEL = 100;
  const EQUIPO_POR_DEFECTO = ["erhnam-djinn", "balance", "ancestral-recall", "demonic-tutor"];

  const CAPITULO = {
    id: "capitulo-2",
    nombre: "El Laberinto de los Moxes",
    subtitulo: "CAPÍTULO II",
  };

  const NIVELES = [
    {
      id: "foso-esmeralda",
      nivel: 1,
      nombre: "Foso Esmeralda",
      piso: "NIVEL I · RAÍCES",
      dificultad: "INICIACIÓN",
      tipo: "combate",
      icono: "skull",
      jefe: "force-of-nature",
      jefeNombre: "Force of Nature",
      mox: { id: "mox-emerald", nombre: "Mox Emerald", color: "#39d97e", sprite: "img/moxes/mox_emerald.png" },
      descripcion: "Las raíces han devorado la primera cámara. Un elemental inmenso late en el centro del laberinto.",
      enemigos: [
        { id: "llanowar-elves", nombre: "Elfos de la raíz", nivel: 5, hpMax: 62, ataque: 12, defensa: 5, posicion: { x: 48, bottom: 46 }, ancho: 84 },
        { id: "dark-ritual", nombre: "Ritual errante", nivel: 6, hpMax: 58, mpMax: 28, magia: 16, posicion: { x: 90, bottom: 40 }, ancho: 82 },
        { id: "force-of-nature", nombre: "Force of Nature", nivel: 15, hpMax: 330, ataque: 31, defensa: 18, magia: 22, posicion: { x: 72, bottom: 27 }, ancho: 250 },
      ],
      recompensa: { pociones: 0, pocionesMana: 0 },
    },
    {
      id: "camara-perla",
      nivel: 2,
      nombre: "Cámara de Perla",
      piso: "NIVEL II · CLAUSTRO",
      dificultad: "AVANZADO",
      tipo: "combate",
      icono: "rune",
      jefe: "personal-incarnation",
      jefeNombre: "Personal Incarnation",
      mox: { id: "mox-pearl", nombre: "Mox Pearl", color: "#f4e7c3", sprite: "img/moxes/mox_pearl.png" },
      descripcion: "Un claustro blanco donde cada estatua tiene el mismo rostro. La luz hiere más que la oscuridad.",
      enemigos: [
        { id: "kird-ape", nombre: "Kird Ape", nivel: 8, hpMax: 78, ataque: 15, defensa: 7, posicion: { x: 47, bottom: 42 }, ancho: 92 },
        { id: "amnesia", nombre: "Velo blanco", nivel: 8, hpMax: 64, mpMax: 34, magia: 19, posicion: { x: 90, bottom: 48 }, ancho: 80 },
        { id: "personal-incarnation", nombre: "Personal Incarnation", nivel: 17, hpMax: 360, ataque: 28, defensa: 20, magia: 26, posicion: { x: 72, bottom: 29 }, ancho: 258 },
      ],
      recompensa: { pociones: 0, pocionesMana: 0 },
    },
    {
      id: "cripta-zafiro",
      nivel: 3,
      nombre: "Cripta Zafiro",
      piso: "NIVEL III · MAREA",
      dificultad: "EXPERTO",
      tipo: "combate",
      icono: "spark",
      jefe: "serendib-efreet",
      jefeNombre: "Serendib Efreet",
      mox: { id: "mox-sapphire", nombre: "Mox Sapphire", color: "#54b8ff", sprite: "img/moxes/mox_sapphire.png" },
      descripcion: "El agua sube por las paredes y el aire sabe a tormenta. Un efreet antiguo guarda la marea.",
      enemigos: [
        { id: "counterspell", nombre: "Sello inverso", nivel: 11, hpMax: 104, mpMax: 56, magia: 23, posicion: { x: 47, bottom: 47 }, ancho: 104 },
        { id: "hypnotic-specter", nombre: "Espectro de niebla", nivel: 12, hpMax: 118, ataque: 18, defensa: 9, magia: 19, posicion: { x: 90, bottom: 44 }, ancho: 110 },
        { id: "serendib-efreet", nombre: "Serendib Efreet", nivel: 19, hpMax: 344, ataque: 29, defensa: 17, magia: 32, posicion: { x: 72, bottom: 31 }, ancho: 262 },
      ],
      recompensa: { pociones: 0, pocionesMana: 0 },
    },
    {
      id: "forja-rubi",
      nivel: 4,
      nombre: "Forja Rubí",
      piso: "NIVEL IV · HORNO",
      dificultad: "PESADILLA",
      tipo: "combate",
      icono: "flame",
      jefe: "shivan-dragon",
      jefeNombre: "Shivan Dragon",
      mox: { id: "mox-ruby", nombre: "Mox Ruby", color: "#ff5364", sprite: "img/moxes/mox_ruby.png" },
      descripcion: "El laberinto respira ceniza. Cada pasillo termina en una garganta de fuego y escamas.",
      enemigos: [
        { id: "sedge-troll", nombre: "Trol de ceniza", nivel: 15, hpMax: 160, ataque: 22, defensa: 12, magia: 10, posicion: { x: 47, bottom: 44 }, ancho: 150 },
        { id: "fastbond", nombre: "Lazo de ceniza", nivel: 16, hpMax: 154, ataque: 21, defensa: 11, magia: 18, posicion: { x: 90, bottom: 42 }, ancho: 138 },
        { id: "shivan-dragon", nombre: "Shivan Dragon", nivel: 21, hpMax: 390, ataque: 35, defensa: 16, magia: 28, posicion: { x: 72, bottom: 25 }, ancho: 270 },
      ],
      recompensa: { pociones: 0, pocionesMana: 0 },
    },
    {
      id: "abismo-azabache",
      nivel: 5,
      nombre: "Abismo de Azabache",
      piso: "NIVEL V · POZO",
      dificultad: "ÚLTIMO SELLO",
      tipo: "combate",
      icono: "skull",
      jefe: "juzam-djinn",
      jefeNombre: "Juzam Djinn",
      mox: { id: "mox-jet", nombre: "Mox Jet", color: "#aeb2ba", sprite: "img/moxes/mox_jet.png" },
      descripcion: "No hay suelo, solo una boca de piedra negra. El último Mox flota sobre el pozo que lo devoró todo.",
      enemigos: [
        { id: "lord-of-the-pit", nombre: "Señor del pozo", nivel: 20, hpMax: 210, ataque: 26, defensa: 14, magia: 24, posicion: { x: 47, bottom: 42 }, ancho: 168 },
        { id: "mahamoti-djinn", nombre: "Tormenta del pozo", nivel: 19, hpMax: 196, ataque: 23, defensa: 14, magia: 29, posicion: { x: 90, bottom: 40 }, ancho: 152 },
        { id: "juzam-djinn", nombre: "Juzam Djinn", nivel: 23, hpMax: 420, ataque: 38, defensa: 21, magia: 30, posicion: { x: 72, bottom: 23 }, ancho: 276 },
      ],
      recompensa: { pociones: 0, pocionesMana: 0 },
    },
  ];

  let progreso = crearProgreso();
  let nodoActualId = null;
  let cargado = false;

  /* ------------------------------------------------------------------ */
  /* ESTADO INICIAL Y NORMALIZACIÓN                                     */
  /* ------------------------------------------------------------------ */

  function inventarioVacio() {
    return {};
  }

  function copiarInventario(inventario) {
    const copia = {};
    if (!inventario || typeof inventario !== "object") {
      return copia;
    }
    Object.keys(inventario).forEach(function (id) {
      const cantidad = Math.round(Number(inventario[id]) || 0);
      if (cantidad > 0) {
        copia[id] = limitar(cantidad, 0, 99);
      }
    });
    return copia;
  }

  function inventarioInicialPara(id) {
    return inventarioVacio();
  }

  function crearEquipoInicial() {
    const equipo = {};
    Juego.PERSONAJES.forEach(function (personaje) {
      equipo[personaje.id] = {
        hp: personaje.hpMax,
        mp: personaje.mpMax,
        inventario: inventarioInicialPara(personaje.id),
      };
    });
    return equipo;
  }

  function crearProgreso(equipoElegido) {
    return {
      version: VERSION_GUARDADO,
      equipo: crearEquipoInicial(),
      equipoSeleccionado: normalizarSeleccion(equipoElegido),
      experiencia: 0,
      oro: 0,
      moxes: [],
      moxesAltar: [],
    completados: [],
    llaves: [],
    cofresAbiertos: [],
    puertasAbiertas: [],
    encuentrosResueltos: [],
    propsRegistrados: [],
    rachaDificil: 0,
    ultimaFase: 0,
    posicionMapa: null,
    creado: Date.now(),
    actualizado: Date.now(),
  };
}

  function listaIds(valor) {
    if (!Array.isArray(valor)) {
      return [];
    }
    return valor.filter(function (id, indice, lista) {
      return typeof id === "string" && id && lista.indexOf(id) === indice;
    });
  }

  function limitar(valor, minimo, maximo) {
    return Math.max(minimo, Math.min(maximo, valor));
  }

  function normalizarInventario(inventario) {
    const copia = copiarInventario(inventario);
    Object.keys(copia).forEach(function (id) {
      if (typeof Juego.obtenerObjeto === "function" && !Juego.obtenerObjeto(id)) {
        delete copia[id];
      }
    });
    return copia;
  }

  function totalesInventario() {
    const totales = {};
    Juego.PERSONAJES.forEach(function (personaje) {
      const datos = progreso.equipo[personaje.id];
      if (!datos || !datos.inventario) {
        return;
      }
      Object.keys(datos.inventario).forEach(function (id) {
        totales[id] = (totales[id] || 0) + (Number(datos.inventario[id]) || 0);
      });
    });
    return totales;
  }

  function inventarioDe(id) {
    const datos = progreso.equipo[id];
    if (!datos) {
      return inventarioVacio();
    }
    if (!datos.inventario) {
      datos.inventario = inventarioVacio();
    }
    return datos.inventario;
  }

  function agregarObjetos(inventario, objetos) {
    (objetos || []).forEach(function (entrada) {
      const id = typeof entrada === "string" ? entrada : entrada && entrada.id;
      const cantidad = typeof entrada === "string"
        ? 1
        : Math.max(0, Math.round(Number(entrada && entrada.cantidad) || 1));
      if (!id || cantidad <= 0) {
        return;
      }
      inventario[id] = limitar((inventario[id] || 0) + cantidad, 0, 99);
    });
  }

  function normalizarObjetos(objetos) {
    const resultado = [];
    (objetos || []).forEach(function (entrada) {
      const id = typeof entrada === "string" ? entrada : entrada && entrada.id;
      const cantidad = typeof entrada === "string"
        ? 1
        : Math.max(0, Math.round(Number(entrada && entrada.cantidad) || 1));
      if (!id || cantidad <= 0) {
        return;
      }
      if (typeof Juego.obtenerObjeto === "function" && !Juego.obtenerObjeto(id)) {
        return;
      }
      resultado.push({ id: id, cantidad: cantidad });
    });
    return resultado;
  }

  function recompensaAObjetos(recompensa) {
    const datos = recompensa || {};
    const objetos = [];
    const pociones = Math.max(0, Math.round(Number(datos.pociones) || 0));
    const pocionesMana = Math.max(0, Math.round(Number(datos.pocionesMana) || 0));
    if (pociones > 0) {
      objetos.push({ id: "pocion-vida", cantidad: pociones });
    }
    if (pocionesMana > 0) {
      objetos.push({ id: "pocion-mana", cantidad: pocionesMana });
    }
    (datos.items || datos.objetos || []).forEach(function (entrada) {
      objetos.push(entrada);
    });
    return normalizarObjetos(objetos);
  }

  const POCIONES_BASICAS = ["pocion-vida", "pocion-mana"];
  const POCIONES_ESPECIALES = ["pocion-vida-plus", "pocion-escudo", "pocion-eter", "pocion-furia"];

  function contarObjeto(lista, id) {
    let total = 0;
    (lista || []).forEach(function (entrada) {
      if (entrada && entrada.id === id) {
        total += Math.max(0, Math.round(Number(entrada.cantidad) || 0));
      }
    });
    return total;
  }

  function rarezaDeEnemigo(entrada) {
    if (!entrada) {
      return "";
    }
    if (entrada.rareza) {
      return String(entrada.rareza).toLowerCase();
    }
    const base = typeof Juego.obtenerEnemigo === "function"
      ? Juego.obtenerEnemigo(entrada.id)
      : null;
    return base && base.rareza ? String(base.rareza).toLowerCase() : "";
  }

  function semillaEnemigos(lista) {
    let semilla = 0;
    lista.forEach(function (enemigo) {
      const texto = String((enemigo && enemigo.id) || "");
      for (let i = 0; i < texto.length; i += 1) {
        semilla = (semilla * 31 + texto.charCodeAt(i)) % 9973;
      }
    });
    return semilla;
  }

  function botinCombate(enemigos) {
    const lista = Array.isArray(enemigos) ? enemigos : [];
    if (!lista.length) {
      return [];
    }
    const conteo = {};
    const semilla = semillaEnemigos(lista);
    let indiceEspecial = semilla;
    function sumar(id, cantidad) {
      conteo[id] = (conteo[id] || 0) + cantidad;
    }
    function sumarEspecial() {
      const id = POCIONES_ESPECIALES[indiceEspecial % POCIONES_ESPECIALES.length];
      sumar(id, 1);
      indiceEspecial += 1;
    }
    function sumarBasica() {
      sumar(semilla % 3 === 0 ? "pocion-mana" : "pocion-vida", 1);
    }
    lista.forEach(function (enemigo, indice) {
      const rareza = rarezaDeEnemigo(enemigo);
      if (rareza === "jefe") {
        sumarEspecial();
        return;
      }
      if (rareza === "raro") {
        if ((semilla + indice) % 3 === 0) {
          sumarEspecial();
        } else if ((semilla + indice) % 2 === 0) {
          sumarBasica();
        }
        return;
      }
      if ((semilla + indice) % 4 === 0) {
        sumarBasica();
      }
    });
    return POCIONES_BASICAS.concat(POCIONES_ESPECIALES)
      .filter(function (id) {
        return conteo[id] > 0;
      })
      .map(function (id) {
        return { id: id, cantidad: conteo[id] };
      });
  }

  function oroDeEnemigos(enemigos) {
    let total = 0;
    (enemigos || []).forEach(function (enemigo) {
      const recompensa = enemigo && enemigo.recompensa;
      const oro = Number(recompensa && recompensa.oro);
      if (Number.isFinite(oro) && oro > 0) {
        total += oro;
        return;
      }
      const rareza = rarezaDeEnemigo(enemigo);
      if (rareza === "jefe") {
        total += 60;
      } else if (rareza === "raro") {
        total += 24;
      } else if (rareza === "infrecuente") {
        total += 12;
      } else {
        total += 6;
      }
    });
    return Math.max(0, Math.round(total));
  }

  function otorgarOro(cantidad) {
    const oro = Math.max(0, Math.round(Number(cantidad) || 0));
    if (!oro) {
      return 0;
    }
    progreso.oro = limitar((Number(progreso.oro) || 0) + oro, 0, 999999);
    progreso.actualizado = Date.now();
    return oro;
  }

  function nombreObjetos(objetos) {
    return normalizarObjetos(objetos).map(function (entrada) {
      const objeto = typeof Juego.obtenerObjeto === "function" ? Juego.obtenerObjeto(entrada.id) : null;
      const nombre = objeto ? objeto.nombre : entrada.id;
      return entrada.cantidad > 1 ? nombre + " x" + entrada.cantidad : nombre;
    });
  }

  function personajeValido(id) {
    return Boolean(id && Juego.obtenerPersonaje(id));
  }

  function normalizarSeleccion(lista) {
    const fijos = (Juego.obtenerEquipoFijo && Juego.obtenerEquipoFijo()) || EQUIPO_POR_DEFECTO.slice();
    const resultado = [];
    fijos.forEach(function (id) {
      if (personajeValido(id) && resultado.indexOf(id) === -1 && resultado.length < 4) {
        resultado.push(id);
      }
    });
    // Relleno defensivo por si falta algún asset/personaje.
    Juego.PERSONAJES.forEach(function (personaje) {
      if (resultado.length < 4 && resultado.indexOf(personaje.id) === -1) {
        resultado.push(personaje.id);
      }
    });
    return resultado;
  }

  function nivelEquipoDesdeXp(experiencia) {
    return limitar(1 + Math.floor(Math.max(0, Number(experiencia) || 0) / XP_POR_NIVEL), 1, NIVEL_MAX_EQUIPO);
  }

  function multiplicadorNivel(nivel) {
    const valor = limitar(Math.round(Number(nivel) || 1), 1, NIVEL_MAX_EQUIPO);
    return Math.pow(1.25, valor - 1);
  }

  function maximosPersonaje(personaje, nivel) {
    if (!personaje) {
      return { hpMax: 1, mpMax: 0 };
    }
    const factor = multiplicadorNivel(nivel);
    return {
      hpMax: Math.max(1, Math.round((Number(personaje.hpMax) || 1) * factor)),
      mpMax: Math.max(0, Math.round((Number(personaje.mpMax) || 0) * factor)),
    };
  }

  function maximosActuales(personaje) {
    return maximosPersonaje(
      personaje,
      nivelEquipoDesdeXp(progreso.experiencia)
    );
  }

  function idsMoxValidos() {
    return NIVELES.map(function (nivel) {
      return nivel.mox.id;
    });
  }

  function normalizarProgreso(datos) {
    if (!datos || VERSIONES_ACEPTADAS.indexOf(datos.version) === -1) {
      return null;
    }

    const experienciaGuardada = Number(datos.experiencia);
    const nivelGuardado = nivelEquipoDesdeXp(experienciaGuardada);
    const equipo = crearEquipoInicial();
    Juego.PERSONAJES.forEach(function (personaje) {
      const guardado = datos.equipo && datos.equipo[personaje.id];
      if (!guardado) {
        return;
      }
      const hp = Number(guardado.hp);
      const mp = Number(guardado.mp);
      const maximos = maximosPersonaje(personaje, nivelGuardado);
      equipo[personaje.id] = {
        hp: Number.isFinite(hp) ? limitar(Math.round(hp), 1, maximos.hpMax) : maximos.hpMax,
        mp: Number.isFinite(mp) ? limitar(Math.round(mp), 0, maximos.mpMax) : maximos.mpMax,
        inventario: guardado.inventario
          ? normalizarInventario(guardado.inventario)
          : inventarioInicialPara(personaje.id),
      };
    });

    if (datos.version < 5) {
      const seleccionMigrada = normalizarSeleccion(
        Array.isArray(datos.equipoSeleccionado)
          ? datos.equipoSeleccionado
          : Object.keys(datos.equipo || {}).filter(personajeValido)
      );
      const lider = seleccionMigrada[0] || (Juego.PERSONAJES[0] && Juego.PERSONAJES[0].id);
      if (lider && equipo[lider]) {
        agregarObjetos(equipo[lider].inventario, normalizarObjetos([
          { id: "pocion-vida", cantidad: datos.pociones },
          { id: "pocion-mana", cantidad: datos.pocionesMana },
        ]));
      }
    }

    const idsNiveles = NIVELES.map(function (nivel) {
      return nivel.id;
    });
    const completados = Array.isArray(datos.completados)
      ? datos.completados.filter(function (id, indice, lista) {
          return idsNiveles.indexOf(id) !== -1 && lista.indexOf(id) === indice;
        })
      : [];
    const moxesValidos = idsMoxValidos();
    const moxes = Array.isArray(datos.moxes)
      ? datos.moxes.filter(function (id, indice, lista) {
          return moxesValidos.indexOf(id) !== -1 && lista.indexOf(id) === indice;
        })
      : [];
    const moxesAltar = Array.isArray(datos.moxesAltar)
      ? datos.moxesAltar.filter(function (id, indice, lista) {
          return moxes.indexOf(id) !== -1 && lista.indexOf(id) === indice;
        })
      : [];
    const seleccionAnterior = Array.isArray(datos.equipoSeleccionado)
      ? datos.equipoSeleccionado
      : Object.keys(datos.equipo || {}).filter(personajeValido);
    const posicionMapa = datos.posicionMapa &&
      Number.isFinite(Number(datos.posicionMapa.x)) &&
      Number.isFinite(Number(datos.posicionMapa.y))
      ? { x: Number(datos.posicionMapa.x), y: Number(datos.posicionMapa.y) }
      : null;

    return {
      version: VERSION_GUARDADO,
      equipo: equipo,
      equipoSeleccionado: normalizarSeleccion(seleccionAnterior),
      experiencia: Number.isFinite(experienciaGuardada) ? limitar(Math.round(experienciaGuardada), 0, 9999) : 0,
      oro: limitar(Math.round(Number(datos.oro) || 0), 0, 999999),
      moxes: moxes,
      moxesAltar: moxesAltar,
      completados: completados,
      llaves: listaIds(datos.llaves),
      cofresAbiertos: listaIds(datos.cofresAbiertos),
      puertasAbiertas: listaIds(datos.puertasAbiertas),
      encuentrosResueltos: listaIds(datos.encuentrosResueltos),
      propsRegistrados: listaIds(datos.propsRegistrados),
      rachaDificil: limitar(Math.round(Number(datos.rachaDificil) || 0), 0, 9),
      ultimaFase: limitar(Math.round(Number(datos.ultimaFase) || 0), 0, NIVEL_MAX_EQUIPO),
      posicionMapa: posicionMapa,
      creado: Number(datos.creado) || Date.now(),
      actualizado: Date.now(),
    };
  }

  function guardar() {
    if (Juego.Mapa && typeof Juego.Mapa.obtenerPosicion === "function") {
      const posicion = Juego.Mapa.obtenerPosicion();
      if (posicion) {
        progreso.posicionMapa = {
          x: Number(posicion.x),
          y: Number(posicion.y),
        };
      }
    }
    progreso.actualizado = Date.now();
    try {
      window.localStorage.setItem(CLAVE_GUARDADO, JSON.stringify(progreso));
      cargado = true;
      return true;
    } catch (error) {
      console.warn("No se pudo guardar el progreso del laberinto:", error);
      return false;
    }
  }

  function cargar() {
    try {
      let bruto = window.localStorage.getItem(CLAVE_GUARDADO);
      let origen = bruto ? CLAVE_GUARDADO : null;
      if (!bruto) {
        for (let i = 0; i < CLAVES_ANTERIORES.length && !bruto; i += 1) {
          const valor = window.localStorage.getItem(CLAVES_ANTERIORES[i]);
          if (valor) {
            bruto = valor;
            origen = CLAVES_ANTERIORES[i];
          }
        }
      }
      if (!bruto) {
        return false;
      }
      const normalizado = normalizarProgreso(JSON.parse(bruto));
      if (!normalizado) {
        return false;
      }
      progreso = normalizado;
      cargado = true;
      nodoActualId = primerNodoDisponible().id;
      if (origen !== CLAVE_GUARDADO) {
        guardar();
      }
      return true;
    } catch (error) {
      console.warn("No se pudo leer el progreso del laberinto:", error);
      return false;
    }
  }

  /* ------------------------------------------------------------------ */
  /* CONSULTA DE NIVELES                                                */
  /* ------------------------------------------------------------------ */

  function totalCombates() {
    return NIVELES.length;
  }

  function capituloCompletado() {
    return progreso.moxes.length >= NIVELES.length;
  }

  function primerNodoDisponible() {
    for (let i = 0; i < NIVELES.length; i += 1) {
      const nivel = NIVELES[i];
      if (progreso.completados.indexOf(nivel.id) !== -1) {
        continue;
      }
      const anterior = NIVELES[i - 1];
      if (!anterior || progreso.completados.indexOf(anterior.id) !== -1) {
        return nivel;
      }
    }
    return NIVELES[NIVELES.length - 1];
  }

  function resolverEnemigo(entrada) {
    const descriptor = typeof entrada === "string" ? { id: entrada } : Object.assign({}, entrada);
    const base = Juego.obtenerEnemigo(descriptor.id) || {};
    const datos = Object.assign({}, base, descriptor);
    return {
      id: datos.id,
      nombre: datos.nombre,
      nivel: datos.nivel,
      clase: datos.clase,
      hpMax: datos.hpMax,
      mpMax: datos.mpMax,
      ataque: datos.ataque,
      defensa: datos.defensa,
      magia: datos.magia,
      velocidad: datos.velocidad,
      sprite: datos.sprite,
      ancho: datos.ancho,
      posicion: Object.assign({}, datos.posicion),
      tipoIA: datos.tipoIA,
      habilidades: (datos.habilidades || []).slice(),
      recompensa: datos.recompensa,
      descripcion: datos.descripcion,
      rareza: datos.rareza,
    };
  }

  function prepararEnemigosNodo(nivel, nivelEquipo) {
    const enemigos = (nivel.enemigos || []).map(resolverEnemigo);
    if (!Juego.Encuentros || typeof Juego.Encuentros.prepararJefeEncuentro !== "function") {
      return enemigos;
    }
    return Juego.Encuentros.prepararJefeEncuentro(enemigos, {
      nivelEquipo: nivelEquipo,
      fase: nivel.nivel,
    });
  }

  function recompensaNodo(nivel, enemigos) {
    if (Juego.Encuentros && typeof Juego.Encuentros.recompensaEncuentro === "function") {
      return Juego.Encuentros.recompensaEncuentro(enemigos, {
        fase: nivel.nivel,
        nivelEquipo: nivelEquipoDesdeXp(progreso.experiencia),
        esJefe: true,
      });
    }
    return { experiencia: 70 + nivel.nivel * 30, fase: nivel.nivel, esJefe: true };
  }

  function calcularNodos() {
    const nivelEquipo = nivelEquipoDesdeXp(progreso.experiencia);
    return NIVELES.map(function (nivel, indice) {
      const estadoNodo = progreso.completados.indexOf(nivel.id) !== -1
        ? "completado"
        : "disponible";
      const enemigos = prepararEnemigosNodo(nivel, nivelEquipo);
      return {
        id: nivel.id,
        nivel: nivel.nivel,
        nombre: nivel.nombre,
        piso: nivel.piso,
        dificultad: nivel.dificultad,
        tipo: nivel.tipo,
        icono: nivel.icono,
        jefe: nivel.jefe,
        jefeNombre: nivel.jefeNombre,
        mox: Object.assign({}, nivel.mox),
        descripcion: nivel.descripcion,
        enemigos: enemigos,
        recompensa: Object.assign(
          {},
          nivel.recompensa || {},
          recompensaNodo(nivel, enemigos)
        ),
        estado: estadoNodo,
        indice: indice + 1,
      };
    });
  }

  /* ------------------------------------------------------------------ */
  /* API PÚBLICA                                                        */
  /* ------------------------------------------------------------------ */

  function disponible() {
    return cargado;
  }

  function nuevaPartida(equipoElegido) {
    progreso = crearProgreso(equipoElegido);
    nodoActualId = NIVELES[0].id;
    guardar();
    return obtenerEstado();
  }

  function obtenerEstado() {
    const nodos = calcularNodos();
    if (!nodoActualId || !nodos.some(function (nodo) { return nodo.id === nodoActualId; })) {
      nodoActualId = primerNodoDisponible().id;
    }
    const seleccionado =
      nodos.find(function (nodo) {
        return nodo.id === nodoActualId;
      }) || nodos[0];

    const equipo = {};
    Juego.PERSONAJES.forEach(function (personaje) {
      const maximos = maximosActuales(personaje);
      const datos = progreso.equipo[personaje.id] || {
        hp: maximos.hpMax,
        mp: maximos.mpMax,
        inventario: inventarioInicialPara(personaje.id),
      };
      equipo[personaje.id] = {
        hp: datos.hp,
        mp: datos.mp,
        hpMax: maximos.hpMax,
        mpMax: maximos.mpMax,
        inventario: copiarInventario(datos.inventario),
      };
    });

    const totales = totalesInventario();
    const nivelEquipo = nivelEquipoDesdeXp(progreso.experiencia);
    const experienciaEnNivel = nivelEquipo >= NIVEL_MAX_EQUIPO
      ? XP_POR_NIVEL
      : progreso.experiencia % XP_POR_NIVEL;

    return {
      capitulo: Object.assign({}, CAPITULO),
      nodos: nodos,
      seleccionadoId: seleccionado ? seleccionado.id : null,
      seleccionado: seleccionado,
      inventario: totales,
      pociones: totales["pocion-vida"] || 0,
      pocionesMana: totales["pocion-mana"] || 0,
      pocionesPlus: totales["pocion-vida-plus"] || 0,
      pocionesFuria: totales["pocion-furia"] || 0,
      pocionesEscudo: totales["pocion-escudo"] || 0,
      pocionesEter: totales["pocion-eter"] || 0,
      reliquias: (totales["objeto-corazon"] || 0) + (totales["objeto-egida"] || 0) + (totales["objeto-sello"] || 0),
      equipo: equipo,
      equipoSeleccionado: progreso.equipoSeleccionado.slice(),
      experiencia: progreso.experiencia,
      oro: progreso.oro || 0,
      nivelEquipo: nivelEquipo,
      nivelMaximo: NIVEL_MAX_EQUIPO,
      experienciaEnNivel: experienciaEnNivel,
      xpPorNivel: XP_POR_NIVEL,
      moxes: progreso.moxes.slice(),
      moxesAltar: progreso.moxesAltar.slice(),
      totalMoxes: NIVELES.length,
      completados: progreso.completados.slice(),
      completadosCount: progreso.completados.length,
      llaves: progreso.llaves.slice(),
      cofresAbiertos: progreso.cofresAbiertos.slice(),
      puertasAbiertas: progreso.puertasAbiertas.slice(),
      encuentrosResueltos: progreso.encuentrosResueltos.slice(),
      propsRegistrados: progreso.propsRegistrados.slice(),
      rachaDificil: progreso.rachaDificil || 0,
      ultimaFase: progreso.ultimaFase || 0,
      posicionMapa: progreso.posicionMapa
        ? { x: progreso.posicionMapa.x, y: progreso.posicionMapa.y }
        : null,
      totalCombates: totalCombates(),
      capituloCompletado: capituloCompletado(),
      escapeAbierto: capituloCompletado(),
    };
  }

  function seleccionarNodo(id) {
    const nodo = NIVELES.find(function (candidato) {
      return candidato.id === id;
    });
    if (!nodo) {
      return { ok: false, motivo: "Ese nivel no aparece en el laberinto." };
    }
    nodoActualId = id;
    return { ok: true, nodo: nodo };
  }

  function configuracionCombate() {
    const nivelEquipo = nivelEquipoDesdeXp(progreso.experiencia);
    return {
      equipo: progreso.equipoSeleccionado.map(function (id) {
        const personaje = Juego.obtenerPersonaje(id);
        const maximos = maximosActuales(personaje);
        const datos = progreso.equipo[id] || {
          hp: maximos.hpMax,
          mp: maximos.mpMax,
          inventario: inventarioInicialPara(id),
        };
        return {
          id: id,
          hp: datos.hp,
          mp: datos.mp,
          inventario: copiarInventario(datos.inventario),
        };
      }),
      inventario: totalesInventario(),
      nivelEquipo: nivelEquipo,
      experiencia: progreso.experiencia,
      nivelMaximo: NIVEL_MAX_EQUIPO,
    };
  }

  function entrarNodo(id) {
    const estado = obtenerEstado();
    const nodo = estado.nodos.find(function (candidato) {
      return candidato.id === id;
    });
    if (!nodo) {
      return { ok: false, motivo: "Ese nivel no aparece en el laberinto." };
    }
    if (nodo.estado === "completado") {
      return { ok: false, motivo: "El Mox de este nivel ya fue reclamado." };
    }
    if (nodo.estado !== "disponible") {
      return { ok: false, motivo: "El sello del nivel anterior aún bloquea el paso." };
    }

    nodoActualId = id;
    const base = NIVELES.find(function (item) { return item.id === id; }) || {};
    const regionPorNodo = {
      "foso-esmeralda": "verde",
      "camara-perla": "blanco",
      "cripta-zafiro": "azul",
      "forja-rubi": "rojo",
      "abismo-azabache": "negro"
    };
    const regionId = regionPorNodo[id] || base.regionId || null;
    const enemigos = prepararEnemigosNodo(
      base,
      nivelEquipoDesdeXp(progreso.experiencia)
    );
    return {
      ok: true,
      tipo: "jefe",
      nodo: Object.assign({}, nodo, { regionId: regionId, enemigos: enemigos }),
      idsHeroes: progreso.equipoSeleccionado.slice(),
      enemigos: enemigos,
      config: configuracionCombate(),
      regionId: regionId,
      recompensa: recompensaNodo(base, enemigos),
    };
  }

  function persistirHeroes(estadoCombate) {
    if (!estadoCombate || !Array.isArray(estadoCombate.heroes)) {
      return;
    }
    estadoCombate.heroes.forEach(function (heroe) {
      const base = Juego.obtenerPersonaje(heroe.id);
      if (!base) {
        return;
      }
      const maximos = maximosActuales(base);
      progreso.equipo[heroe.id] = {
        hp: maximos.hpMax,
        mp: maximos.mpMax,
        inventario: normalizarInventario(heroe.inventario),
      };
    });
  }

  function otorgarObjetosAlLider(objetos) {
    const lista = normalizarObjetos(objetos);
    const liderId = progreso.equipoSeleccionado[0];
    if (!liderId || !lista.length) {
      return lista;
    }
    agregarObjetos(inventarioDe(liderId), lista);
    return lista;
  }

  function registrarVictoria(estadoCombate, contexto) {
    if (contexto && contexto.tipo === "aleatorio") {
      return registrarVictoriaAleatoria(estadoCombate, contexto);
    }
    if (!estadoCombate || !Array.isArray(estadoCombate.heroes)) {
      return null;
    }
    const indice = NIVELES.findIndex(function (nivel) {
      return nivel.id === nodoActualId;
    });
    if (indice === -1) {
      return null;
    }
    const nivel = NIVELES[indice];
    const yaCompletado = progreso.completados.indexOf(nivel.id) !== -1;
    const resumen = {
      tipo: "jefe",
      nodoId: nivel.id,
      nombre: nivel.nombre,
      mox: Object.assign({}, nivel.mox),
      moxGanado: false,
      yaCompletado: yaCompletado,
      pocionesGanadas: 0,
      pocionesManaGanadas: 0,
      objetosGanados: [],
      experienciaGanada: 0,
      oroGanado: 0,
      nivelEquipo: nivelEquipoDesdeXp(progreso.experiencia),
      subioNivel: false,
      desbloqueadas: [],
      siguiente: null,
      capituloCompletado: capituloCompletado(),
      escapeAbierto: capituloCompletado(),
    };

    if (!yaCompletado) {
      progreso.completados.push(nivel.id);
      if (progreso.moxes.indexOf(nivel.mox.id) === -1) {
        progreso.moxes.push(nivel.mox.id);
        resumen.moxGanado = true;
      }
      const enemigosCombate = contexto && Array.isArray(contexto.enemigos) &&
        contexto.enemigos.length
        ? contexto.enemigos
        : nivel.enemigos;
      const objetosGanados = botinCombate(enemigosCombate);
      otorgarObjetosAlLider(objetosGanados);

      const experienciaBase = contexto && contexto.recompensa &&
        Number.isFinite(Number(contexto.recompensa.experiencia))
        ? Number(contexto.recompensa.experiencia)
        : recompensaNodo(nivel, enemigosCombate).experiencia;
      const avanceXp = otorgarExperiencia(experienciaBase);
      resumen.experienciaGanada = avanceXp.xpGanada;
      resumen.nivelEquipo = avanceXp.nivelDespues;
      resumen.subioNivel = avanceXp.subioNivel;
      resumen.desbloqueadas = avanceXp.desbloqueadas;
      const oroContexto = contexto && contexto.recompensa &&
        Number.isFinite(Number(contexto.recompensa.oro))
        ? Number(contexto.recompensa.oro)
        : oroDeEnemigos(enemigosCombate);
      resumen.oroGanado = otorgarOro(oroContexto);
      persistirHeroes(estadoCombate);

      nodoActualId = nivel.id;
      resumen.objetosGanados = objetosGanados;
      resumen.pocionesGanadas = contarObjeto(objetosGanados, "pocion-vida");
      resumen.pocionesManaGanadas = contarObjeto(objetosGanados, "pocion-mana");
      resumen.capituloCompletado = capituloCompletado();
      resumen.escapeAbierto = resumen.capituloCompletado;
      guardar();
    }

    return resumen;
  }

  function habilidadesDesbloqueadas(ids, nivelAntes, nivelDespues) {
    if (nivelDespues <= nivelAntes) {
      return [];
    }
    const resultado = [];
    const vistos = {};
    ids.forEach(function (aliadoId) {
      const aliado = Juego.obtenerPersonaje(aliadoId);
      if (!aliado) {
        return;
      }
      (aliado.habilidades || []).concat(aliado.especial ? [aliado.especial] : []).forEach(function (id) {
        const clave = aliadoId + ":" + id;
        if (vistos[clave]) {
          return;
        }
        const habilidad = Juego.obtenerHabilidad(id);
        if (habilidad && habilidad.nivel > nivelAntes && habilidad.nivel <= nivelDespues) {
          vistos[clave] = true;
          resultado.push({
            id: id,
            nombre: habilidad.nombre,
            nivel: habilidad.nivel,
            aliado: aliado.nombre,
            aliadoId: aliadoId,
          });
        }
      });
    });
    return resultado;
  }

  function otorgarExperiencia(cantidad, ids) {
    const xpGanada = Math.max(0, Math.round(Number(cantidad) || 0));
    const nivelAntes = nivelEquipoDesdeXp(progreso.experiencia);
    progreso.experiencia = limitar(progreso.experiencia + xpGanada, 0, 9999);
    const nivelDespues = nivelEquipoDesdeXp(progreso.experiencia);
    const equipo = Array.isArray(ids) && ids.length ? ids : progreso.equipoSeleccionado;
    const desbloqueadas = habilidadesDesbloqueadas(equipo, nivelAntes, nivelDespues);
    progreso.actualizado = Date.now();
    return {
      xpGanada: xpGanada,
      nivelAntes: nivelAntes,
      nivelDespues: nivelDespues,
      subioNivel: nivelDespues > nivelAntes,
      desbloqueadas: desbloqueadas,
    };
  }

  function actualizarEquipoTrasCombate(estadoCombate) {
    persistirHeroes(estadoCombate);
  }

  function registrarVictoriaAleatoria(estadoCombate, contexto) {
    if (!estadoCombate || !Array.isArray(estadoCombate.heroes)) {
      return null;
    }
    const contextoActual = contexto || {};
    const recompensa = Object.assign(
      { experiencia: 45 },
      contextoActual.recompensa || {}
    );
    const enemigos = contextoActual.enemigos
      || (contextoActual.encuentro && contextoActual.encuentro.enemigos)
      || (contextoActual.nodo && contextoActual.nodo.enemigos)
      || [];
    const objetosGanados = enemigos.length
      ? botinCombate(enemigos)
      : recompensaAObjetos(recompensa);
    otorgarObjetosAlLider(objetosGanados);
    const avanceXp = otorgarExperiencia(recompensa.experiencia || 45);
    const oroGanado = otorgarOro(
      Number.isFinite(Number(recompensa.oro))
        ? Number(recompensa.oro)
        : oroDeEnemigos(enemigos)
    );
    actualizarEquipoTrasCombate(estadoCombate);
    const fase = limitar(
      Math.round(Number(contextoActual.fase) || 0),
      0,
      NIVEL_MAX_EQUIPO
    );
    const duro =
      fase >= Math.max(3, avanceXp.nivelDespues) ||
      enemigos.some(function (enemigo) {
        const rareza = rarezaDeEnemigo(enemigo);
        return rareza === "raro" || rareza === "jefe";
      });
    progreso.rachaDificil = duro
      ? limitar((Number(progreso.rachaDificil) || 0) + 1, 0, 9)
      : 0;
    progreso.ultimaFase = fase;
    guardar();
    return {
      tipo: "aleatorio",
      nodoId: contextoActual.encuentroId || null,
      nombre: (contextoActual.encuentro && contextoActual.encuentro.nombre) || "Emboscada",
      fase: fase,
      mox: null,
      moxGanado: false,
      yaCompletado: false,
      objetosGanados: objetosGanados,
      pocionesGanadas: contarObjeto(objetosGanados, "pocion-vida"),
      pocionesManaGanadas: contarObjeto(objetosGanados, "pocion-mana"),
      experienciaGanada: avanceXp.xpGanada,
      oroGanado: oroGanado,
      nivelEquipo: avanceXp.nivelDespues,
      subioNivel: avanceXp.subioNivel,
      desbloqueadas: avanceXp.desbloqueadas,
      siguiente: null,
      capituloCompletado: capituloCompletado(),
      escapeAbierto: capituloCompletado(),
    };
  }

  function otorgarRecompensa(recompensa) {
    const datos = Object.assign(
      { pociones: 0, pocionesMana: 0, experiencia: 0 },
      recompensa || {}
    );
    const pociones = Math.max(0, Math.round(Number(datos.pociones) || 0));
    const pocionesMana = Math.max(0, Math.round(Number(datos.pocionesMana) || 0));
    const objetosGanados = recompensaAObjetos(datos);
    otorgarObjetosAlLider(objetosGanados);
    const avanceXp = otorgarExperiencia(datos.experiencia || 0);
    const oroGanado = otorgarOro(datos.oro || 0);
    guardar();
    return {
      objetosGanados: objetosGanados,
      pocionesGanadas: pociones,
      pocionesManaGanadas: pocionesMana,
      experienciaGanada: avanceXp.xpGanada,
      oroGanado: oroGanado,
      nivelEquipo: avanceXp.nivelDespues,
      subioNivel: avanceXp.subioNivel,
      desbloqueadas: avanceXp.desbloqueadas,
    };
  }

  function danarEquipo(cantidad) {
    const dano = Math.max(0, Math.round(Number(cantidad) || 0));
    let total = 0;
    progreso.equipoSeleccionado.forEach(function (id) {
      const aliado = Juego.obtenerPersonaje(id);
      if (!aliado) {
        return;
      }
      const datos = progreso.equipo[id] || {
        hp: maximosActuales(aliado).hpMax,
        mp: maximosActuales(aliado).mpMax,
        inventario: inventarioInicialPara(id),
      };
      const nuevoHp = Math.max(1, Math.round(datos.hp) - dano);
      total += Math.max(0, Math.round(datos.hp) - nuevoHp);
      progreso.equipo[id] = {
        hp: nuevoHp,
        mp: datos.mp,
        inventario: copiarInventario(datos.inventario),
      };
    });
    guardar();
    return { danio: total, porAliado: dano };
  }

  function idsEquipo() {
    return progreso.equipoSeleccionado.slice();
  }

  function tieneLlave(id) {
    return progreso.llaves.indexOf(id) !== -1;
  }

  function registrarLlave(id) {
    if (!id || tieneLlave(id)) {
      return false;
    }
    progreso.llaves.push(id);
    guardar();
    return true;
  }

  function registrarCofre(id) {
    if (!id || progreso.cofresAbiertos.indexOf(id) !== -1) {
      return false;
    }
    progreso.cofresAbiertos.push(id);
    guardar();
    return true;
  }

  function registrarPuerta(id) {
    if (!id || progreso.puertasAbiertas.indexOf(id) !== -1) {
      return false;
    }
    progreso.puertasAbiertas.push(id);
    guardar();
    return true;
  }

  function registrarEncuentro(id) {
    if (!id || progreso.encuentrosResueltos.indexOf(id) !== -1) {
      return false;
    }
    progreso.encuentrosResueltos.push(id);
    guardar();
    return true;
  }

  function moxesPendientesAltar() {
    const colocados = progreso.moxesAltar || [];
    return NIVELES.map(function (nivel) {
      return nivel.mox;
    }).filter(function (mox) {
      return progreso.moxes.indexOf(mox.id) !== -1 && colocados.indexOf(mox.id) === -1;
    });
  }

  function colocarMoxEnAltar(id) {
    let mox = null;
    if (id) {
      const nivel = NIVELES.find(function (candidato) {
        return candidato.mox.id === id;
      });
      mox = nivel ? nivel.mox : null;
      if (!mox) {
        return { ok: false, motivo: "Ese Mox no pertenece a este santuario." };
      }
    } else {
      mox = moxesPendientesAltar()[0] || null;
    }
    if (!mox) {
      return {
        ok: false,
        motivo: progreso.moxes.length
          ? "Todos los Moxes que llevas ya est\u00E1n colocados en el altar."
          : "A\u00FAn no has recuperado ning\u00FAn Mox.",
      };
    }
    if (progreso.moxes.indexOf(mox.id) === -1) {
      return { ok: false, motivo: "A\u00FAn no has recuperado ese Mox." };
    }
    if (progreso.moxesAltar.indexOf(mox.id) !== -1) {
      return { ok: false, motivo: "Ese Mox ya est\u00E1 colocado en el altar." };
    }
    progreso.moxesAltar.push(mox.id);
    guardar();
    return {
      ok: true,
      mox: Object.assign({}, mox),
      colocados: progreso.moxesAltar.slice(),
      total: NIVELES.length,
    };
  }

  function propRegistrado(id) {
    return Boolean(id) && progreso.propsRegistrados.indexOf(id) !== -1;
  }

  function registrarProp(id) {
    if (!id || propRegistrado(id)) {
      return false;
    }
    progreso.propsRegistrados.push(id);
    guardar();
    return true;
  }

  function otorgarObjetos(objetos, personajeId) {
    const lista = normalizarObjetos(objetos);
    const destino = personajeId || progreso.equipoSeleccionado[0];
    if (!lista.length) {
      return { ok: false, motivo: "No hay objetos que entregar." };
    }
    if (!destino || !progreso.equipo[destino]) {
      return { ok: false, motivo: "No hay un aliado que reciba los objetos." };
    }
    agregarObjetos(inventarioDe(destino), lista);
    guardar();
    return { ok: true, objetos: lista, personajeId: destino };
  }

  function moverObjeto(origen, destino, objetoId, cantidad) {
    if (!origen || !destino || origen === destino) {
      return { ok: false, motivo: "Elige otro aliado como destino." };
    }
    if (!progreso.equipo[origen] || !progreso.equipo[destino]) {
      return { ok: false, motivo: "Ese aliado no está en el equipo." };
    }
    const inventarioOrigen = inventarioDe(origen);
    const disponibles = Number(inventarioOrigen[objetoId]) || 0;
    if (disponibles <= 0) {
      return { ok: false, motivo: "Ese aliado no lleva ese objeto." };
    }
    const mover = limitar(Math.round(Number(cantidad) || 1), 1, disponibles);
    inventarioOrigen[objetoId] -= mover;
    if (inventarioOrigen[objetoId] <= 0) {
      delete inventarioOrigen[objetoId];
    }
    agregarObjetos(inventarioDe(destino), [{ id: objetoId, cantidad: mover }]);
    guardar();
    return { ok: true, cantidad: mover, origen: origen, destino: destino, objetoId: objetoId };
  }

  function usarObjetoEnMapa(personajeId, objetoId) {
    const personaje = Juego.obtenerPersonaje(personajeId);
    const datos = progreso.equipo[personajeId];
    if (!personaje || !datos) {
      return { ok: false, motivo: "Ese aliado no está en el equipo." };
    }
    const inventario = inventarioDe(personajeId);
    if ((Number(inventario[objetoId]) || 0) <= 0) {
      return { ok: false, motivo: "Ese aliado no lleva ese objeto." };
    }
    const objeto = typeof Juego.obtenerObjeto === "function" ? Juego.obtenerObjeto(objetoId) : null;
    if (!objeto || !objeto.consumible) {
      return { ok: false, motivo: "Ese objeto no puede usarse aquí." };
    }
    const efecto = objeto.efecto || {};
    if (!efecto.hp && !efecto.mp) {
      return { ok: false, motivo: "Este objeto solo surte efecto en combate." };
    }
    const hpAntes = Math.round(datos.hp);
    const mpAntes = Math.round(datos.mp);
    const maximos = maximosActuales(personaje);
    let hp = hpAntes;
    let mp = mpAntes;
    if (efecto.hp) {
      hp = limitar(hpAntes + Math.round(efecto.hp), 1, maximos.hpMax);
    }
    if (efecto.mp) {
      mp = limitar(mpAntes + Math.round(efecto.mp), 0, maximos.mpMax);
    }
    if (hp === hpAntes && mp === mpAntes) {
      return { ok: false, motivo: "El aliado ya está al máximo." };
    }
    inventario[objetoId] -= 1;
    if (inventario[objetoId] <= 0) {
      delete inventario[objetoId];
    }
    progreso.equipo[personajeId] = {
      hp: hp,
      mp: mp,
      inventario: normalizarInventario(inventario),
    };
    guardar();
    return {
      ok: true,
      nombre: objeto.nombre,
      hp: hp - hpAntes,
      mp: mp - mpAntes,
    };
  }

  function cumpleCondicion(condicion) {
    if (!condicion) {
      return { ok: true };
    }
    if (condicion.tipo === "encuentros") {
      const prefijo = condicion.prefijo || "";
      const actual = progreso.encuentrosResueltos.filter(function (id) {
        return id.indexOf(prefijo) === 0;
      }).length;
      const requerido = Math.max(1, Math.round(Number(condicion.cantidad) || 1));
      return {
        ok: actual >= requerido,
        tipo: "encuentros",
        actual: actual,
        requerido: requerido,
      };
    }
    if (condicion.tipo === "moxes") {
      const requerido = Math.max(1, Math.round(Number(condicion.cantidad) || 1));
      return {
        ok: progreso.moxes.length >= requerido,
        tipo: "moxes",
        actual: progreso.moxes.length,
        requerido: requerido,
      };
    }
    if (condicion.tipo === "objeto") {
      const requerido = Math.max(1, Math.round(Number(condicion.cantidad) || 1));
      const inventario = inventarioDe(progreso.equipoSeleccionado[0]);
      const actual = Number(inventario[condicion.id]) || 0;
      return {
        ok: actual >= requerido,
        tipo: "objeto",
        actual: actual,
        requerido: requerido,
      };
    }
    return { ok: true };
  }

  function nivelEquipoActual() {
    return nivelEquipoDesdeXp(progreso.experiencia);
  }

  function registrarDerrota() {
    return { ok: true, mensaje: "Los aliados conservan su progreso intacto." };
  }

  Juego.Exploracion = {
    disponible: disponible,
    nuevaPartida: nuevaPartida,
    obtenerEstado: obtenerEstado,
    seleccionarNodo: seleccionarNodo,
    entrarNodo: entrarNodo,
    registrarVictoria: registrarVictoria,
    registrarVictoriaAleatoria: registrarVictoriaAleatoria,
    registrarDerrota: registrarDerrota,
    configuracionCombate: configuracionCombate,
    otorgarExperiencia: otorgarExperiencia,
    otorgarRecompensa: otorgarRecompensa,
    otorgarOro: otorgarOro,
    botinCombate: botinCombate,
    danarEquipo: danarEquipo,
    idsEquipo: idsEquipo,
    tieneLlave: tieneLlave,
    registrarLlave: registrarLlave,
    registrarCofre: registrarCofre,
    registrarPuerta: registrarPuerta,
    registrarEncuentro: registrarEncuentro,
    colocarMoxEnAltar: colocarMoxEnAltar,
    registrarProp: registrarProp,
    propRegistrado: propRegistrado,
    inventarioDe: inventarioDe,
    totalesInventario: totalesInventario,
    otorgarObjetos: otorgarObjetos,
    moverObjeto: moverObjeto,
    usarObjetoEnMapa: usarObjetoEnMapa,
    cumpleCondicion: cumpleCondicion,
    nivelEquipo: nivelEquipoActual,
    guardar: guardar,
    recargar: cargar,
    claveGuardado: CLAVE_GUARDADO,
  };

  cargar();
  try {
    if (window.localStorage.getItem("etherfall.prueba-moxes.v1")) {
      const moxesPrueba = idsMoxValidos();
      progreso.moxes = progreso.moxes.filter(function (id) {
        return moxesPrueba.indexOf(id) === -1;
      });
      progreso.moxesAltar = [];
      guardar();
      window.localStorage.removeItem("etherfall.prueba-moxes.v1");
    }
  } catch (error) {}
})();

