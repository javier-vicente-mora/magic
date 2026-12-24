/* ==========================================================================
   LÓGICA DE COMBATE
   Estado, turnos, daño, estados alterados y reacción de Contrahechizo.
   La interfaz se suscribe a los eventos "actualizar", "fx", "mensaje" y "fin".
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  const TEXTOS = {
    victoria: "La cripta vuelve a respirar. El paso está despejado.",
    derrota: "La última chispa de éter se apaga entre los portadores.",
  };

  let estado = crearEstadoVacio();
  let version = 0;
  let manejadorReaccion = null;
  let ultimoInicio = null;
  const oyentes = {};

  /* ------------------------------------------------------------------ */
  /* EVENTOS Y UTILIDADES                                               */
  /* ------------------------------------------------------------------ */

  function crearEstadoVacio() {
    return {
      iniciado: false,
      version: 0,
      ronda: 0,
      fase: "inactivo",
      heroes: [],
      enemigos: [],
      heroeActivoId: null,
      inventario: { pociones: 0, pocionesMana: 0 },
      nivelEquipo: 1,
      experiencia: 0,
      log: [],
      ultimoMensaje: null,
      resultado: null,
      reaccionManualUsada: false,
      contrahechizoUsado: false,
      estadisticas: {
        danioInfligido: 0,
        danioRecibido: 0,
        curaciones: 0,
        contrahechizos: 0,
      },
    };
  }

  function on(evento, manejador) {
    if (!oyentes[evento]) {
      oyentes[evento] = [];
    }
    oyentes[evento].push(manejador);
    return function () {
      oyentes[evento] = oyentes[evento].filter(function (fn) {
        return fn !== manejador;
      });
    };
  }

  function emitir(evento, datos) {
    const lista = oyentes[evento] || [];
    lista.slice().forEach(function (manejador) {
      try {
        manejador(datos);
      } catch (error) {
        console.error("Error en el evento de combate:", evento, error);
      }
    });
  }

  function notificar() {
    emitir("actualizar", estado);
  }

  function registrar(texto, tono) {
    const mensaje = {
      texto: texto,
      tono: tono || "info",
      ronda: estado.ronda,
    };
    estado.log.push(mensaje);
    estado.ultimoMensaje = mensaje;
    if (estado.log.length > 40) {
      estado.log.shift();
    }
    emitir("mensaje", mensaje);
  }

  function esperar(ms) {
    return new Promise(function (resolver) {
      window.setTimeout(resolver, ms);
    });
  }

  function azar(min, max) {
    return min + Math.random() * (max - min);
  }

  function estaVivo(unidad) {
    return Boolean(unidad && unidad.vivo && unidad.hp > 0);
  }

  function esHeroe(unidad) {
    return Boolean(unidad && estado.heroes.indexOf(unidad) !== -1);
  }

  function buscarHeroe(id) {
    return estado.heroes.find(function (heroe) {
      return heroe.id === id;
    }) || null;
  }

  function buscarEnemigo(uid) {
    return estado.enemigos.find(function (enemigo) {
      return enemigo.uid === uid;
    }) || null;
  }

  function buscarUnidad(uid) {
    return buscarHeroe(uid) || buscarEnemigo(uid);
  }

  function heroesVivos() {
    return estado.heroes.filter(estaVivo);
  }

  function enemigosVivos() {
    return estado.enemigos.filter(estaVivo);
  }

  function elegirAlAzar(lista) {
    if (!lista.length) {
      return null;
    }
    return lista[Math.floor(Math.random() * lista.length)];
  }

  /* ------------------------------------------------------------------ */
  /* CREACIÓN DEL ESTADO                                                */
  /* ------------------------------------------------------------------ */

  function copiarInventario(inventario) {
    const copia = {};
    if (!inventario || typeof inventario !== "object") {
      return copia;
    }
    Object.keys(inventario).forEach(function (id) {
      const cantidad = Math.round(Number(inventario[id]) || 0);
      if (cantidad > 0) {
        copia[id] = Math.min(99, cantidad);
      }
    });
    return copia;
  }

  function clonarHeroe(plantilla, datos) {
    if (!plantilla) {
      return null;
    }
    const ajustes = datos || {};
    const esPersonaje = typeof Juego.obtenerPersonaje === "function" &&
      Juego.obtenerPersonaje(plantilla.id) === plantilla;
    const nivel = Math.max(1, Math.min(5, Math.round(Number(estado.nivelEquipo) || 1)));
    const factor = esPersonaje ? Math.pow(1.25, nivel - 1) : 1;
    const hpMax = Math.max(1, Math.round((Number(plantilla.hpMax) || 1) * factor));
    const mpMax = Math.max(0, Math.round((Number(plantilla.mpMax) || 0) * factor));
    return {
      id: plantilla.id,
      nombre: plantilla.nombre,
      clase: plantilla.clase,
      rol: plantilla.rol,
      elemento: plantilla.elemento,
      nivel: plantilla.nivel,
      color: plantilla.color,
      colorOscuro: plantilla.colorOscuro,
      glow: plantilla.glow,
      sprite: plantilla.sprite,
      spriteCombate: plantilla.spriteCombate,
      spriteCombateRatio: plantilla.spriteCombateRatio,
      ataqueBasico: plantilla.ataqueBasico,
      habilidades: plantilla.habilidades.slice(),
      especial: plantilla.especial,
      descripcion: plantilla.descripcion,
      frase: plantilla.frase,
      hpMax: hpMax,
      mpMax: mpMax,
      ataque: plantilla.ataque,
      defensa: plantilla.defensa,
      magia: plantilla.magia,
      velocidad: plantilla.velocidad,
      hp: hpMax,
      mp: mpMax,
      inventario: copiarInventario(ajustes.inventario),
      vivo: true,
      actuado: false,
      defendiendo: false,
      contrahechizoPreparado: false,
      efectos: {},
      uid: plantilla.id,
    };
  }

  function clonarEnemigo(plantilla, indice, ajustes) {
    if (!plantilla) {
      return null;
    }
    const datos = Object.assign({}, plantilla, ajustes || {});
    const posicion = Object.assign({}, plantilla.posicion, datos.posicion || {});
    return {
      id: datos.id,
      uid: "enemigo-" + indice,
      nombre: datos.nombre,
      nivel: datos.nivel,
      clase: datos.clase,
      elemento: datos.elemento,
      sprite: datos.sprite,
      spriteCombate: datos.spriteCombate,
      ancho: datos.ancho,
      posicion: posicion,
      tipoIA: datos.tipoIA,
      habilidades: (datos.habilidades || []).slice(),
      recompensa: datos.recompensa,
      descripcion: datos.descripcion,
      rareza: datos.rareza,
      esJefe: Boolean(datos.esJefe),
      faseJefe: Number(datos.faseJefe) || 0,
      fasesJefe: Array.isArray(datos.fasesJefe)
        ? datos.fasesJefe.map(function (fase) {
            const copia = Object.assign({}, fase);
            if (Array.isArray(fase.habilidades)) {
              copia.habilidades = fase.habilidades.slice();
            }
            if (fase.escudo) {
              copia.escudo = Object.assign({}, fase.escudo);
            }
            return copia;
          })
        : [],
      accionExtraPendiente: false,
      hpMax: datos.hpMax,
      mpMax: datos.mpMax,
      ataque: datos.ataque,
      defensa: datos.defensa,
      magia: datos.magia,
      velocidad: datos.velocidad,
      hp: datos.hpMax,
      mp: datos.mpMax,
      vivo: true,
      efectos: {},
      conjurando: false,
    };
  }

  function normalizarDescriptorEnemigo(entrada) {
    if (typeof entrada === "string") {
      return { id: entrada };
    }
    if (entrada && typeof entrada === "object" && entrada.id) {
      const copia = Object.assign({}, entrada);
      if (entrada.posicion) {
        copia.posicion = Object.assign({}, entrada.posicion);
      }
      if (Array.isArray(entrada.habilidades)) {
        copia.habilidades = entrada.habilidades.slice();
      }
      return copia;
    }
    return null;
  }

  function clonarOpcionesCombate(config) {
    const copia = {};
    if (!config) {
      return copia;
    }
    if (typeof config.pociones === "number") {
      copia.pociones = config.pociones;
    }
    if (config.inventario) {
      copia.inventario = {};
      if (typeof config.inventario.pociones === "number") {
        copia.inventario.pociones = config.inventario.pociones;
      }
      if (typeof config.inventario.pocionesMana === "number") {
        copia.inventario.pocionesMana = config.inventario.pocionesMana;
      }
    }
    if (Array.isArray(config.equipo)) {
      copia.equipo = config.equipo.map(function (dato) {
        return {
          id: dato.id,
          hp: dato.hp,
          mp: dato.mp,
          inventario: copiarInventario(dato.inventario),
        };
      });
    }
    if (typeof config.nivelEquipo === "number") {
      copia.nivelEquipo = config.nivelEquipo;
    }
    if (typeof config.experiencia === "number") {
      copia.experiencia = config.experiencia;
    }
    return copia;
  }

  function aplicarEstadoEquipo(config) {
    if (!Array.isArray(config.equipo)) {
      return;
    }
    config.equipo.forEach(function (dato) {
      if (!dato || !dato.id) {
        return;
      }
      const heroe = estado.heroes.find(function (unidad) {
        return unidad.id === dato.id;
      });
      if (!heroe) {
        return;
      }
      if (typeof dato.hp === "number") {
        heroe.hp = Math.max(0, Math.min(heroe.hpMax, Math.round(dato.hp)));
      }
      if (typeof dato.mp === "number") {
        heroe.mp = Math.max(0, Math.min(heroe.mpMax, Math.round(dato.mp)));
      }
      if (dato.inventario && typeof dato.inventario === "object") {
        heroe.inventario = copiarInventario(dato.inventario);
      }
      heroe.vivo = heroe.hp > 0;
    });
  }

  function iniciar(idsHeroes, idsEnemigos, opciones) {
    version += 1;
    const token = version;
    estado = crearEstadoVacio();
    estado.iniciado = true;
    estado.version = token;
    estado.ronda = 1;
    estado.fase = "jugador";

    const config = opciones || {};
    const descriptores = (idsEnemigos || [])
      .map(normalizarDescriptorEnemigo)
      .filter(Boolean);

    const configEquipo = Array.isArray(config.equipo) ? config.equipo : [];
    const mapaDatosEquipo = {};
    configEquipo.forEach(function (dato) {
      if (dato && dato.id) {
        mapaDatosEquipo[dato.id] = dato;
      }
    });

    let totalPociones = 0;
    let totalMana = 0;
    if (configEquipo.length) {
      configEquipo.forEach(function (dato) {
        const inventario = dato && dato.inventario;
        if (!inventario) {
          return;
        }
        totalPociones += Number(inventario["pocion-vida"]) || 0;
        totalMana += Number(inventario["pocion-mana"]) || 0;
      });
    } else {
      totalPociones =
        typeof config.pociones === "number"
          ? config.pociones
          : config.inventario && typeof config.inventario.pociones === "number"
            ? config.inventario.pociones
            : 0;
      totalMana =
        config.inventario && typeof config.inventario.pocionesMana === "number"
          ? config.inventario.pocionesMana
          : 0;
    }
    estado.inventario.pociones = Math.max(0, Math.round(totalPociones));
    estado.inventario.pocionesMana = Math.max(0, Math.round(totalMana));
    estado.nivelEquipo = Math.max(1, Math.min(5, Math.round(Number(config.nivelEquipo) || 1)));
    estado.experiencia = Math.max(0, Math.round(Number(config.experiencia) || 0));

    estado.heroes = (idsHeroes || [])
      .map(function (id) {
        return clonarHeroe(Juego.obtenerPersonaje(id), mapaDatosEquipo[id]);
      })
      .filter(Boolean);

    estado.enemigos = descriptores
      .map(function (descriptor, indice) {
        return clonarEnemigo(Juego.obtenerEnemigo(descriptor.id), indice, descriptor);
      })
      .filter(Boolean);

    aplicarEstadoEquipo(config);

    if (estado.heroes.length && !heroesVivos().length) {
      estado.heroes.forEach(function (heroe) {
        heroe.hp = Math.max(1, Math.round(heroe.hpMax * 0.25));
        heroe.mp = Math.max(heroe.mp, Math.round(heroe.mpMax * 0.25));
        heroe.vivo = true;
      });
    }

    const primerHeroe = heroesVivos()[0];
    estado.heroeActivoId = primerHeroe ? primerHeroe.id : null;

    ultimoInicio = {
      idsHeroes: (idsHeroes || []).slice(),
      enemigos: descriptores,
      opciones: clonarOpcionesCombate(config),
    };

    registrar("Tres criaturas bloquean el paso hacia el sello.", "peligro");
    if (estado.heroes[0]) {
      registrar(estado.heroes[0].frase, "info");
    }
    notificar();
    emitir("inicio", estado);

    return estado;
  }

  function reiniciar() {
    if (!ultimoInicio) {
      return null;
    }
    const enemigos = ultimoInicio.enemigos.map(function (descriptor) {
      const copia = Object.assign({}, descriptor);
      if (descriptor.posicion) {
        copia.posicion = Object.assign({}, descriptor.posicion);
      }
      if (Array.isArray(descriptor.habilidades)) {
        copia.habilidades = descriptor.habilidades.slice();
      }
      return copia;
    });
    return iniciar(
      ultimoInicio.idsHeroes.slice(),
      enemigos,
      clonarOpcionesCombate(ultimoInicio.opciones)
    );
  }

  /* ------------------------------------------------------------------ */
  /* CONSULTAS PARA LA INTERFAZ                                         */
  /* ------------------------------------------------------------------ */

  function obtenerEstado() {
    return estado;
  }

  function obtenerHeroeActivo() {
    return buscarHeroe(estado.heroeActivoId);
  }

  function obtenerHeroe(id) {
    return buscarHeroe(id);
  }

  function obtenerEnemigo(uid) {
    return buscarEnemigo(uid);
  }

  function puedeActuar() {
    if (!estado.iniciado) {
      return { ok: false, motivo: "El combate no ha comenzado." };
    }
    if (estado.fase === "enemigo" || estado.fase === "reaccion") {
      return { ok: false, motivo: "Es el turno de los enemigos." };
    }
    if (estado.fase === "resolviendo") {
      return { ok: false, motivo: "La acción anterior todavía se está resolviendo." };
    }
    if (estado.fase === "victoria" || estado.fase === "derrota") {
      return { ok: false, motivo: "El combate ha terminado." };
    }
    const heroe = obtenerHeroeActivo();
    if (!heroe || !estaVivo(heroe)) {
      return { ok: false, motivo: "No hay un aliado activo." };
    }
    if (heroe.actuado) {
      return { ok: false, motivo: "Este aliado ya ha actuado esta ronda." };
    }
    return { ok: true, heroe: heroe };
  }

  function puedeUsarHabilidad(idHabilidad) {
    const permiso = puedeActuar();
    if (!permiso.ok) {
      return permiso;
    }
    const heroe = permiso.heroe;
    const habilidad = Juego.obtenerHabilidad(idHabilidad);
    if (!habilidad) {
      return { ok: false, motivo: "Esa habilidad no existe." };
    }
    const pertenece =
      heroe.habilidades.indexOf(idHabilidad) !== -1 || heroe.especial === idHabilidad;
    if (!pertenece) {
      return { ok: false, motivo: "Este aliado no puede usar esa habilidad." };
    }
    if (habilidad.fase && habilidad.fase > 1) {
      return { ok: false, motivo: "Esa habilidad llegará en una fase posterior." };
    }
    if (habilidad.nivel && habilidad.nivel > estado.nivelEquipo) {
      return {
        ok: false,
        motivo: "Esa habilidad se desbloquea en el nivel " + habilidad.nivel + " del equipo.",
      };
    }
    if (heroe.mp < habilidad.costo) {
      return {
        ok: false,
        motivo: "Maná insuficiente: necesitas " + habilidad.costo + " PM.",
      };
    }
    if (habilidad.tipo === "contrahechizo" && estado.contrahechizoUsado) {
      return { ok: false, motivo: "El contrahechizo solo puede usarse una vez por combate." };
    }
    if (habilidad.tipo === "contrahechizo" && heroe.contrahechizoPreparado) {
      return { ok: false, motivo: "Ya hay un contrahechizo preparado." };
    }
    if (habilidad.tipo === "sacrificio" && heroe.hp <= habilidad.hpCosto + 1) {
      return { ok: false, motivo: "La vida es demasiado baja para cerrar ese pacto." };
    }
    if (habilidad.tipo === "resurreccion") {
      const caido = estado.heroes.find(function (compañero) {
        return !compañero.vivo;
      });
      if (!caido) {
        return { ok: false, motivo: "No hay ningún compañero caído al que devolver." };
      }
    }
    return {
      ok: true,
      heroe: heroe,
      habilidad: habilidad,
      objetivo: habilidad.objetivo,
    };
  }

  function normalizarIdObjeto(idObjeto) {
    if (idObjeto === "pocion") {
      return "pocion-vida";
    }
    if (idObjeto === "pocion-mana-plus") {
      return "pocion-vida-plus";
    }
    return idObjeto;
  }

  function puedeUsarObjeto(idObjeto) {
    const permiso = puedeActuar();
    if (!permiso.ok) {
      return permiso;
    }
    const id = normalizarIdObjeto(idObjeto);
    const objeto = typeof Juego.obtenerObjeto === "function" ? Juego.obtenerObjeto(id) : null;
    if (!objeto || !objeto.consumible) {
      return { ok: false, motivo: "Ese objeto no puede usarse en combate." };
    }
    const inventario = permiso.heroe.inventario || {};
    const cantidad = Number(inventario[id]) || 0;
    if (cantidad <= 0) {
      return {
        ok: false,
        motivo: permiso.heroe.nombre + " no lleva " + objeto.nombre + ".",
      };
    }
    return { ok: true, heroe: permiso.heroe, objeto: objeto, objetoId: id, cantidad: cantidad };
  }

  function seleccionarHeroe(id) {
    if (estado.fase !== "jugador") {
      return { ok: false, motivo: "No puedes cambiar de aliado ahora." };
    }
    const heroe = buscarHeroe(id);
    if (!heroe) {
      return { ok: false, motivo: "Ese aliado no existe." };
    }
    if (!estaVivo(heroe)) {
      return { ok: false, motivo: "Ese portador ha caído." };
    }
    estado.heroeActivoId = id;
    notificar();
    return { ok: true, heroe: heroe };
  }

  /* ------------------------------------------------------------------ */
  /* ESTADOS ALTERADOS                                                  */
  /* ------------------------------------------------------------------ */

  function aplicarEfecto(unidad, tipo, valor, turnos) {
    if (!unidad) {
      return;
    }
    unidad.efectos[tipo] = {
      valor: typeof valor === "number" ? valor : 1,
      turnos: typeof turnos === "number" ? turnos : 1,
    };
  }

  function tieneEfecto(unidad, tipo) {
    return Boolean(unidad && unidad.efectos[tipo]);
  }

  function reducirEfectos(unidad) {
    Object.keys(unidad.efectos).forEach(function (tipo) {
      const efecto = unidad.efectos[tipo];
      efecto.turnos -= 1;
      if (efecto.turnos <= 0) {
        delete unidad.efectos[tipo];
      }
    });
  }

  function multiplicadorAtaque(unidad) {
    let multiplicador = 1;
    if (tieneEfecto(unidad, "furia")) {
      multiplicador *= unidad.efectos.furia.valor;
    }
    if (tieneEfecto(unidad, "maldicion")) {
      multiplicador *= unidad.efectos.maldicion.valor;
    }
    return multiplicador;
  }

  function defensaEfectiva(unidad) {
    let defensa = unidad.defensa;
    if (tieneEfecto(unidad, "maldicion")) {
      defensa *= unidad.efectos.maldicion.valor;
    }
    return defensa;
  }

  function reduccionDeDanio(unidad) {
    let reduccion = 1;
    if (unidad.defendiendo) {
      reduccion *= 0.5;
    }
    if (tieneEfecto(unidad, "escudo")) {
      reduccion *= 1 - unidad.efectos.escudo.valor;
    }
    return Math.max(0.12, reduccion);
  }

  /* ------------------------------------------------------------------ */
  /* DAÑO Y CURACIÓN                                                    */
  /* ------------------------------------------------------------------ */

  function calcularDanioFisico(atacante, objetivo, poderExtra) {
    const ataque = atacante.ataque * multiplicadorAtaque(atacante);
    const defensa = defensaEfectiva(objetivo);
    const base = ataque * 1.15 + (poderExtra || 0) + azar(0, 3);
    let danio = Math.max(2, Math.round(base - defensa * 0.35));
    const critico = Math.random() < 0.1;
    if (critico) {
      danio = Math.round(danio * 1.5);
    }
    return {
      valor: Math.max(1, Math.round(danio * reduccionDeDanio(objetivo))),
      critico: critico,
    };
  }

  function calcularDanioMagico(atacante, objetivo, poder) {
    const magia = atacante.magia * multiplicadorAtaque(atacante);
    const defensa = defensaEfectiva(objetivo);
    const base = magia * 1.2 + (poder || 0) + azar(0, 4);
    let danio = Math.max(3, Math.round(base - defensa * 0.18));
    const critico = Math.random() < 0.08;
    if (critico) {
      danio = Math.round(danio * 1.5);
    }
    return {
      valor: Math.max(1, Math.round(danio * reduccionDeDanio(objetivo))),
      critico: critico,
    };
  }

  function aplicarDanio(objetivo, cantidad, contexto) {
    if (!estaVivo(objetivo)) {
      return 0;
    }
    const datos = contexto || {};
    const danio = Math.max(1, Math.round(cantidad));
    objetivo.hp = Math.max(0, objetivo.hp - danio);

    if (esHeroe(objetivo)) {
      estado.estadisticas.danioRecibido += danio;
    } else {
      estado.estadisticas.danioInfligido += danio;
    }

    emitir("fx", {
      tipo: "danio",
      objetivoUid: objetivo.uid,
      origenUid: datos.origenUid || null,
      valor: danio,
      elemento: datos.elemento || "fisico",
      critico: Boolean(datos.critico),
    });

    if (objetivo.hp <= 0) {
      objetivo.hp = 0;
      objetivo.vivo = false;
      objetivo.defendiendo = false;
      objetivo.efectos = {};
      objetivo.contrahechizoPreparado = false;
      emitir("fx", {
        tipo: "muerte",
        objetivoUid: objetivo.uid,
        esHeroe: esHeroe(objetivo),
      });
      registrar(
        esHeroe(objetivo)
          ? objetivo.nombre + " cae al suelo. Su éter se dispersa."
          : objetivo.nombre + " se deshace en ceniza oscura.",
        "peligro"
      );
    } else if (!esHeroe(objetivo)) {
      revisarFasesJefe(objetivo);
    }

    notificar();
    return danio;
  }

  function revisarFasesJefe(unidad) {
    if (!unidad || !unidad.fasesJefe || !unidad.fasesJefe.length) {
      return;
    }
    if (!Juego.Encuentros || typeof Juego.Encuentros.aplicarFasesJefe !== "function") {
      return;
    }
    const aplicadas = Juego.Encuentros.aplicarFasesJefe(unidad);
    aplicadas.forEach(function (fase) {
      if (fase.escudo) {
        aplicarEfecto(unidad, "escudo", fase.escudo.valor, fase.escudo.turnos || 2);
      }
      if (fase.extra) {
        unidad.accionExtraPendiente = true;
      }
      registrar(
        "¡" + unidad.nombre + " entra en la fase «" + fase.nombre + "»! " +
          (fase.mensaje || ""),
        "peligro"
      );
      emitir("fx", {
        tipo: "fase",
        objetivoUid: unidad.uid,
        texto: fase.nombre,
      });
    });
  }

  function curar(unidad, cantidad, origenUid) {
    if (!estaVivo(unidad)) {
      return 0;
    }
    const curacion = Math.max(0, Math.round(cantidad));
    const antes = unidad.hp;
    unidad.hp = Math.min(unidad.hpMax, unidad.hp + curacion);
    const real = unidad.hp - antes;
    if (real > 0) {
      estado.estadisticas.curaciones += real;
      emitir("fx", {
        tipo: "curacion",
        objetivoUid: unidad.uid,
        origenUid: origenUid || null,
        valor: real,
      });
      registrar(unidad.nombre + " recupera " + real + " PV.", "exito");
    }
    notificar();
    return real;
  }

  /* ------------------------------------------------------------------ */
  /* TURNOS                                                             */
  /* ------------------------------------------------------------------ */

  async function finalizarAccionHeroe(heroe, token) {
    if (token !== version) {
      return;
    }
    heroe.actuado = true;

    if (enemigosVivos().length === 0) {
      declararVictoria(token);
      return;
    }

    const siguiente = estado.heroes.find(function (compañero) {
      return estaVivo(compañero) && !compañero.actuado;
    });

    if (siguiente) {
      estado.heroeActivoId = siguiente.id;
      estado.fase = "jugador";
      notificar();
      return;
    }

    estado.fase = "resolviendo";
    notificar();
    await esperar(420);
    if (token !== version) {
      return;
    }
    await turnoEnemigos(token);
  }

  async function turnoEnemigos(token) {
    if (token !== version || estado.fase === "victoria" || estado.fase === "derrota") {
      return;
    }

    estado.fase = "enemigo";
    estado.heroeActivoId = null;
    notificar();
    registrar("Los enemigos se mueven entre la niebla.", "peligro");
    await esperar(620);
    if (token !== version) {
      return;
    }

    const turnos = enemigosVivos();
    for (let i = 0; i < turnos.length; i += 1) {
      if (token !== version) {
        return;
      }
      if (heroesVivos().length === 0) {
        declararDerrota(token);
        return;
      }
      const enemigo = turnos[i];
      if (!estaVivo(enemigo)) {
        continue;
      }
      await accionEnemiga(enemigo, token);
      if (token !== version) {
        return;
      }
      if (estado.fase === "victoria" || estado.fase === "derrota") {
        return;
      }
      if (enemigo.accionExtraPendiente && estaVivo(enemigo)) {
        enemigo.accionExtraPendiente = false;
        registrar(enemigo.nombre + " encadena otra acción.", "peligro");
        await esperar(380);
        await accionEnemiga(enemigo, token);
        if (token !== version) {
          return;
        }
        if (estado.fase === "victoria" || estado.fase === "derrota") {
          return;
        }
      }
      await esperar(620);
    }

    if (heroesVivos().length === 0) {
      declararDerrota(token);
      return;
    }

    await esperar(250);
    if (token !== version) {
      return;
    }
    await iniciarNuevaRonda(token);
  }

  function hechizoEnemigoUtil(enemigo, hechizo) {
    if (hechizo.tipo === "curacion") {
      return enemigo.hp < enemigo.hpMax * 0.92;
    }
    if (hechizo.tipo === "buff") {
      return !tieneEfecto(enemigo, hechizo.estado || "furia");
    }
    if (hechizo.tipo === "escudo") {
      return !tieneEfecto(enemigo, "escudo");
    }
    return true;
  }

  function elegirHechizoEnemigo(enemigo, hechizos) {
    const utiles = hechizos.filter(function (hechizo) {
      return hechizoEnemigoUtil(enemigo, hechizo);
    });
    if (!utiles.length) {
      return null;
    }
    const indice = (estado.ronda - 1) % utiles.length;
    return utiles[indice];
  }

  function objetivoDeHechizoEnemigo(enemigo, hechizo) {
    if (hechizo.objetivo === "yo") {
      return enemigo;
    }
    if (hechizo.objetivo === "aliado") {
      const aliados = enemigosVivos().sort(function (a, b) {
        return a.hp / a.hpMax - b.hp / b.hpMax;
      });
      return aliados[0] || enemigo;
    }
    if (hechizo.objetivo === "todos-enemigos") {
      return null;
    }
    return elegirAlAzar(heroesVivos());
  }

  async function accionEnemiga(enemigo, token) {
    if (tieneEfecto(enemigo, "aturdimiento")) {
      registrar(enemigo.nombre + " está paralizado y pierde su turno.", "info");
      return;
    }

    const decision =
      Juego.Encuentros && typeof Juego.Encuentros.elegirAccionEnemiga === "function"
        ? Juego.Encuentros.elegirAccionEnemiga(
            enemigo,
            heroesVivos(),
            enemigosVivos()
          )
        : null;

    if (decision && decision.tipo === "hechizo") {
      await lanzarHechizoEnemigo(
        enemigo,
        decision.habilidad,
        token,
        decision.objetivo
      );
      return;
    }

    if (tieneEfecto(enemigo, "silencio")) {
      const hechizos = enemigo.habilidades.filter(function (id) {
        const habilidad = Juego.obtenerHabilidadEnemiga(id);
        return habilidad && habilidad.elemento !== "fisico";
      });
      if (hechizos.length) {
        registrar("El silencio impide que " + enemigo.nombre + " pronuncie su hechizo.", "info");
      }
    }

    const objetivo =
      (decision && decision.objetivo) || elegirAlAzar(heroesVivos());
    if (!objetivo) {
      return;
    }
    await ataqueFisicoEnemigo(
      enemigo,
      objetivo,
      token,
      decision && decision.habilidad
    );
  }

  async function lanzarHechizoEnemigo(enemigo, hechizo, token, objetivoElegido) {
    const objetivo = objetivoElegido || objetivoDeHechizoEnemigo(enemigo, hechizo);
    if (hechizo.objetivo !== "todos-enemigos" && !objetivo) {
      return;
    }

    enemigo.mp = Math.max(0, enemigo.mp - 8);
    enemigo.conjurando = true;
    registrar(enemigo.nombre + " comienza a lanzar " + hechizo.nombre + "...", "peligro");
    emitir("fx", {
      tipo: "preparacion",
      origenUid: enemigo.uid,
      elemento: hechizo.elemento,
    });
    notificar();
    await esperar(560);
    if (token !== version) {
      return;
    }

    const cancelado = await intentarContrahechizo(enemigo, hechizo, token);
    enemigo.conjurando = false;
    notificar();

    if (token !== version) {
      return;
    }
    if (cancelado) {
      return;
    }

    if (hechizo.tipo === "danio") {
      const objetivos =
        hechizo.objetivo === "todos-enemigos" ? heroesVivos().slice() : [objetivo];
      let danioTotal = 0;
      objetivos.forEach(function (heroe) {
        if (!estaVivo(heroe)) {
          return;
        }
        const resultado = calcularDanioMagico(enemigo, heroe, hechizo.poder);
        const aplicado = aplicarDanio(heroe, resultado.valor, {
          origenUid: enemigo.uid,
          elemento: hechizo.elemento,
          critico: resultado.critico,
        });
        danioTotal += aplicado;
        if (hechizo.estado && estaVivo(heroe)) {
          aplicarEfecto(heroe, hechizo.estado, hechizo.valor || 1, hechizo.turnos || 1);
          emitir("fx", {
            tipo: "estado",
            objetivoUid: heroe.uid,
            estado: hechizo.estado,
            elemento: hechizo.elemento,
          });
        }
      });
      if (hechizo.drenaje && danioTotal > 0 && estaVivo(enemigo)) {
        curar(enemigo, Math.round(danioTotal * hechizo.drenaje), enemigo.uid);
      }
      registrar(
        enemigo.nombre +
          " usa " +
          hechizo.nombre +
          (hechizo.objetivo === "todos-enemigos"
            ? " sobre todo el grupo."
            : " sobre " + objetivo.nombre + "."),
        "peligro"
      );
    } else if (hechizo.tipo === "curacion") {
      curar(objetivo, (hechizo.poder || 0) + enemigo.magia * 0.6, enemigo.uid);
      emitir("fx", { tipo: "curacion", objetivoUid: objetivo.uid, valor: 0 });
      registrar(
        enemigo.nombre + " usa " + hechizo.nombre + " sobre " + objetivo.nombre + ".",
        "exito"
      );
    } else if (hechizo.tipo === "escudo") {
      aplicarEfecto(objetivo, "escudo", hechizo.valor, hechizo.turnos);
      emitir("fx", {
        tipo: "escudo",
        objetivoUid: objetivo.uid,
        elemento: hechizo.elemento,
      });
      registrar(objetivo.nombre + " queda protegido por " + hechizo.nombre + ".", "peligro");
    } else if (hechizo.tipo === "estado") {
      aplicarEfecto(objetivo, hechizo.estado, hechizo.valor || 1, hechizo.turnos);
      emitir("fx", {
        tipo: "estado",
        objetivoUid: objetivo.uid,
        estado: hechizo.estado,
        elemento: hechizo.elemento,
      });
      registrar(
        enemigo.nombre + " usa " + hechizo.nombre + " sobre " + objetivo.nombre + ".",
        "peligro"
      );
    } else if (hechizo.tipo === "buff") {
      aplicarEfecto(enemigo, hechizo.estado, hechizo.valor, hechizo.turnos);
      emitir("fx", {
        tipo: "buff",
        objetivoUid: enemigo.uid,
        estado: hechizo.estado,
        elemento: hechizo.elemento,
      });
      registrar(enemigo.nombre + " entra en " + hechizo.nombre + ".", "peligro");
    } else {
      const resultado = calcularDanioMagico(enemigo, objetivo, hechizo.poder);
      aplicarDanio(objetivo, resultado.valor, {
        origenUid: enemigo.uid,
        elemento: hechizo.elemento,
        critico: resultado.critico,
      });
      registrar(
        enemigo.nombre + " usa " + hechizo.nombre + " sobre " + objetivo.nombre + ".",
        "peligro"
      );
    }

    await esperar(450);
  }

  async function ataqueFisicoEnemigo(enemigo, objetivo, token, habilidadElegida) {
    const fisicas = enemigo.habilidades
      .map(function (id) {
        return Juego.obtenerHabilidadEnemiga(id);
      })
      .filter(function (habilidad) {
        return habilidad && habilidad.elemento === "fisico";
      });

    const usarEspecial = Boolean(habilidadElegida) || (fisicas.length > 0 && Math.random() < 0.45);
    const habilidad = habilidadElegida || (usarEspecial
      ? elegirAlAzar(fisicas)
      : { nombre: "ataque directo", poder: 0 });

    emitir("fx", {
      tipo: "enemigo-ataca",
      origenUid: enemigo.uid,
      objetivoUid: objetivo.uid,
    });
    registrar(enemigo.nombre + " se lanza hacia " + objetivo.nombre + ".", "peligro");
    await esperar(360);
    if (token !== version) {
      return;
    }

    const resultado = calcularDanioFisico(enemigo, objetivo, habilidad.poder);
    aplicarDanio(objetivo, resultado.valor, {
      origenUid: enemigo.uid,
      elemento: "fisico",
      critico: resultado.critico,
    });
    if (usarEspecial) {
      registrar(enemigo.nombre + " usa " + habilidad.nombre + ".", "peligro");
    }
    if (habilidad.estado && estaVivo(objetivo)) {
      aplicarEfecto(
        objetivo,
        habilidad.estado,
        habilidad.valor || 1,
        habilidad.turnos || 2
      );
      emitir("fx", {
        tipo: "estado",
        objetivoUid: objetivo.uid,
        estado: habilidad.estado,
        elemento: habilidad.elemento,
      });
    }
    await esperar(380);
  }

  async function iniciarNuevaRonda(token) {
    if (token !== version || estado.fase === "victoria" || estado.fase === "derrota") {
      return;
    }

    estado.ronda += 1;
    estado.reaccionManualUsada = false;

    estado.heroes.forEach(function (heroe) {
      if (!estaVivo(heroe)) {
        return;
      }
      if (tieneEfecto(heroe, "veneno")) {
        const veneno = Math.max(1, Math.round(Number(heroe.efectos.veneno.valor) || 3));
        aplicarDanio(heroe, veneno, { elemento: "naturaleza" });
        registrar(heroe.nombre + " sufre " + veneno + " de daño por veneno.", "peligro");
      }
      if (!estaVivo(heroe)) {
        return;
      }
      const aturdido = tieneEfecto(heroe, "aturdimiento");
      reducirEfectos(heroe);
      heroe.defendiendo = false;
      heroe.actuado = aturdido;
      heroe.mp = Math.min(heroe.mpMax, heroe.mp + 3);
      if (heroe.actuado) {
        registrar(heroe.nombre + " está paralizado y pierde su turno.", "info");
      }
    });

    estado.enemigos.forEach(function (enemigo) {
      if (!estaVivo(enemigo)) {
        return;
      }
      if (tieneEfecto(enemigo, "veneno")) {
        const veneno = Math.max(1, Math.round(Number(enemigo.efectos.veneno.valor) || 3));
        aplicarDanio(enemigo, veneno, { elemento: "naturaleza" });
        registrar(enemigo.nombre + " sufre " + veneno + " de daño por veneno.", "exito");
      }
      if (!estaVivo(enemigo)) {
        return;
      }
      reducirEfectos(enemigo);
      enemigo.conjurando = false;
      enemigo.mp = Math.min(enemigo.mpMax, enemigo.mp + 2);
    });

    if (!heroesVivos().length) {
      declararDerrota(token);
      return;
    }
    if (!enemigosVivos().length) {
      declararVictoria(token);
      return;
    }

    const disponibles = heroesVivos().filter(function (heroe) {
      return !heroe.actuado;
    });
    if (!disponibles.length) {
      estado.heroeActivoId = null;
      estado.fase = "resolviendo";
      registrar("El grupo no puede actuar. Los enemigos avanzan.", "peligro");
      notificar();
      await esperar(420);
      if (token === version) {
        await turnoEnemigos(token);
      }
      return;
    }

    estado.heroeActivoId = disponibles[0].id;
    estado.fase = "jugador";
    registrar("Ronda " + estado.ronda + ". El éter se recompone (+3 PM).", "info");
    notificar();
  }

  /* ------------------------------------------------------------------ */
  /* ACCIONES DEL JUGADOR                                               */
  /* ------------------------------------------------------------------ */

  async function atacar(uidObjetivo) {
    const permiso = puedeActuar();
    if (!permiso.ok) {
      return permiso;
    }
    const objetivo = buscarEnemigo(uidObjetivo);
    if (!objetivo || !estaVivo(objetivo)) {
      return { ok: false, motivo: "Selecciona un enemigo válido." };
    }

    const token = version;
    const heroe = permiso.heroe;
    const ataque = heroe.ataqueBasico;
    estado.fase = "resolviendo";
    notificar();

    emitir("fx", {
      tipo: "ataque-heroe",
      origenUid: heroe.uid,
      objetivoUid: objetivo.uid,
      elemento: ataque.elemento,
      nombre: ataque.nombre,
    });
    registrar(heroe.nombre + " usa " + ataque.nombre + ".", "info");
    await esperar(330);
    if (token !== version) {
      return { ok: false, motivo: "Acción cancelada." };
    }

    const resultado = calcularDanioFisico(heroe, objetivo, ataque.poder);
    aplicarDanio(objetivo, resultado.valor, {
      origenUid: heroe.uid,
      elemento: ataque.elemento,
      critico: resultado.critico,
    });

    await esperar(400);
    if (token !== version) {
      return { ok: false, motivo: "Acción cancelada." };
    }
    await finalizarAccionHeroe(heroe, token);
    return { ok: true };
  }

  async function usarHabilidad(idHabilidad, uidObjetivo) {
    const permiso = puedeUsarHabilidad(idHabilidad);
    if (!permiso.ok) {
      return permiso;
    }

    const heroe = permiso.heroe;
    const habilidad = permiso.habilidad;
    let objetivo = null;

    if (habilidad.objetivo === "enemigo") {
      objetivo = buscarEnemigo(uidObjetivo);
      if (!objetivo || !estaVivo(objetivo)) {
        return { ok: false, motivo: "Selecciona un enemigo válido." };
      }
    } else if (habilidad.objetivo === "aliado") {
      objetivo = buscarHeroe(uidObjetivo);
      if (!objetivo || !estaVivo(objetivo)) {
        return { ok: false, motivo: "Selecciona un aliado válido." };
      }
    } else if (habilidad.objetivo === "aliado-caido") {
      objetivo = buscarHeroe(uidObjetivo);
      if (!objetivo || objetivo.vivo) {
        return { ok: false, motivo: "Selecciona a un compañero caído." };
      }
    }

    const token = version;
    estado.fase = "resolviendo";
    gastarMana(heroe, habilidad.costo);
    notificar();
    emitir("fx", {
      tipo: "animacion-heroe",
      origenUid: heroe.uid,
      animacion: "magia",
    });

    registrar(
      heroe.nombre + " lanza " + habilidad.nombre +
        (habilidad.costo > 0 ? " (" + habilidad.costo + " PM)." : "."),
      "magia"
    );

    if (habilidad.tipo === "danio") {
      await resolverDanioDeHabilidad(heroe, habilidad, objetivo, token);
    } else if (habilidad.tipo === "curacion") {
      curar(objetivo, habilidad.poder + heroe.magia * 0.6, heroe.uid);
      emitir("fx", { tipo: "curacion", objetivoUid: objetivo.uid, valor: 0 });
      await esperar(550);
    } else if (habilidad.tipo === "recurso") {
      const cantidad = Math.round((habilidad.poder || 0) + heroe.magia * 0.5);
      const antes = objetivo.mp;
      objetivo.mp = Math.min(objetivo.mpMax, objetivo.mp + cantidad);
      const real = objetivo.mp - antes;
      emitir("fx", {
        tipo: "recurso",
        objetivoUid: objetivo.uid,
        origenUid: heroe.uid,
        valor: real,
        elemento: habilidad.elemento,
      });
      registrar(
        objetivo.nombre + " recupera " + real + " PM gracias a " + habilidad.nombre + ".",
        "exito"
      );
      notificar();
      await esperar(550);
    } else if (habilidad.tipo === "escudo") {
      aplicarEfecto(objetivo, "escudo", habilidad.valor, habilidad.turnos);
      emitir("fx", {
        tipo: "escudo",
        objetivoUid: objetivo.uid,
        elemento: habilidad.elemento,
      });
      registrar(objetivo.nombre + " queda protegido por " + habilidad.nombre + ".", "exito");
      await esperar(550);
    } else if (habilidad.tipo === "estado") {
      aplicarEfecto(objetivo, habilidad.estado, habilidad.valor || 1, habilidad.turnos);
      emitir("fx", {
        tipo: "estado",
        objetivoUid: objetivo.uid,
        estado: habilidad.estado,
        elemento: habilidad.elemento,
      });
      registrar(
        objetivo.nombre + " recibe " + habilidad.nombre + ".",
        habilidad.elemento === "oscuro" ? "peligro" : "magia"
      );
      await esperar(500);
    } else if (habilidad.tipo === "buff") {
      aplicarEfecto(heroe, habilidad.estado, habilidad.valor, habilidad.turnos);
      emitir("fx", {
        tipo: "buff",
        objetivoUid: heroe.uid,
        estado: habilidad.estado,
        elemento: habilidad.elemento,
      });
      registrar(heroe.nombre + " entra en " + habilidad.nombre + ".", "exito");
      await esperar(550);
    } else if (habilidad.tipo === "sacrificio") {
      const coste = Math.min(habilidad.hpCosto, heroe.hp - 1);
      heroe.hp -= coste;
      heroe.mp = Math.min(heroe.mpMax, heroe.mp + habilidad.mpRecupera);
      emitir("fx", {
        tipo: "sacrificio",
        objetivoUid: heroe.uid,
        valor: coste,
      });
      registrar(
        heroe.nombre + " sacrifica " + coste + " PV y recupera " + habilidad.mpRecupera + " PM.",
        "peligro"
      );
      notificar();
      await esperar(550);
    } else if (habilidad.tipo === "resurreccion") {
      objetivo.vivo = true;
      objetivo.hp = Math.max(1, Math.round(objetivo.hpMax * habilidad.poder));
      objetivo.mp = Math.max(objetivo.mp, 0);
      objetivo.actuado = true;
      objetivo.defendiendo = false;
      objetivo.efectos = {};
      emitir("fx", {
        tipo: "resurreccion",
        objetivoUid: objetivo.uid,
        elemento: habilidad.elemento,
      });
      registrar(objetivo.nombre + " regresa al combate entre alas de luz.", "exito");
      notificar();
      await esperar(700);
    } else if (habilidad.tipo === "contrahechizo") {
      heroe.contrahechizoPreparado = true;
      estado.contrahechizoUsado = true;
      emitir("fx", {
        tipo: "preparacion",
        origenUid: heroe.uid,
        elemento: "arcano",
        contrahechizo: true,
      });
      registrar(
        heroe.nombre + " prepara un contrahechizo. El próximo hechizo enemigo será anulado.",
        "magia"
      );
      notificar();
      await esperar(550);
    } else if (habilidad.tipo === "invocacion") {
      await resolverInvocacion(heroe, habilidad, token);
    } else {
      return { ok: false, motivo: "Esa habilidad todavía no está disponible." };
    }

    if (token !== version) {
      return { ok: false, motivo: "Acción cancelada." };
    }
    await finalizarAccionHeroe(heroe, token);
    return { ok: true };
  }

  async function resolverInvocacion(heroe, habilidad, token) {
    const idInvocacion = "invocacion-demonio";
    const existente = buscarHeroe(idInvocacion);
    if (existente && estaVivo(existente)) {
      registrar("El demonio invocado ya acecha en el campo.", "info");
      await esperar(350);
      return;
    }

    const base = {
      id: idInvocacion,
      nombre: "Demonio menor",
      clase: "Sirviente del vacío",
      rol: "Invocación temporal",
      elemento: "NEGRO",
      nivel: Math.max(1, estado.nivelEquipo || 1),
      color: "#b777ff",
      colorOscuro: "#32154a",
      glow: "rgba(183, 119, 255, 0.36)",
      sprite: "img/enemigos/raras/lord-of-the-pit.png",
      ataqueBasico: { nombre: "Garra abisal", icono: "skull", elemento: "oscuro", poder: 6 },
      habilidades: ["drenar-vida"],
      especial: "drenar-vida",
      descripcion: "Un sirviente arrancado del pozo.",
      frase: "El demonio menor ruge desde la grieta.",
      hpMax: 70 + (estado.nivelEquipo || 1) * 10,
      mpMax: 24,
      ataque: 16 + (estado.nivelEquipo || 1) * 2,
      defensa: 8,
      magia: 14 + (estado.nivelEquipo || 1),
      velocidad: 9,
    };
    const invocado = clonarHeroe(base);
    invocado.actuado = true;
    invocado.uid = idInvocacion;

    if (existente) {
      const indice = estado.heroes.indexOf(existente);
      estado.heroes.splice(indice, 1, invocado);
    } else {
      estado.heroes.push(invocado);
    }

    emitir("fx", {
      tipo: "hechizo",
      origenUid: heroe.uid,
      objetivoUid: invocado.uid,
      elemento: "oscuro",
      nombre: habilidad.nombre,
    });
    registrar(heroe.nombre + " abre una grieta. Un demonio menor irrumpe en la batalla.", "magia");
    notificar();
    await esperar(650);
    if (token !== version) {
      return;
    }
  }

  async function resolverDanioDeHabilidad(heroe, habilidad, objetivo, token) {
    const esFisico = habilidad.elemento === "fisico";
    const objetivos =
      habilidad.objetivo === "todos-enemigos" ? enemigosVivos().slice() : [objetivo];

    let danioTotal = 0;
    objetivos.forEach(function (enemigo) {
      if (!enemigo || !estaVivo(enemigo)) {
        return;
      }
      const resultado = esFisico
        ? calcularDanioFisico(heroe, enemigo, habilidad.poder)
        : calcularDanioMagico(heroe, enemigo, habilidad.poder);

      emitir("fx", {
        tipo: "hechizo",
        origenUid: heroe.uid,
        objetivoUid: enemigo.uid,
        elemento: habilidad.elemento,
        nombre: habilidad.nombre,
      });

      const aplicado = aplicarDanio(enemigo, resultado.valor, {
        origenUid: heroe.uid,
        elemento: habilidad.elemento,
        critico: resultado.critico,
      });
      danioTotal += aplicado;
    });

    if (habilidad.drenaje && danioTotal > 0) {
      const curacion = Math.round(danioTotal * habilidad.drenaje);
      curar(heroe, curacion, heroe.uid);
    }

    await esperar(650);
    if (token !== version) {
      return;
    }
  }

  function gastarMana(heroe, cantidad) {
    heroe.mp = Math.max(0, heroe.mp - cantidad);
  }

  async function defender() {
    const permiso = puedeActuar();
    if (!permiso.ok) {
      return permiso;
    }
    const token = version;
    const heroe = permiso.heroe;
    estado.fase = "resolviendo";
    heroe.defendiendo = true;
    heroe.mp = Math.min(heroe.mpMax, heroe.mp + 4);
    registrar(heroe.nombre + " adopta una postura defensiva y recupera 4 PM.", "info");
    emitir("fx", { tipo: "defensa", objetivoUid: heroe.uid });
    notificar();
    await esperar(480);
    if (token !== version) {
      return { ok: false, motivo: "Acción cancelada." };
    }
    await finalizarAccionHeroe(heroe, token);
    return { ok: true };
  }

  async function esperarTurno() {
    const permiso = puedeActuar();
    if (!permiso.ok) {
      return permiso;
    }
    const token = version;
    const heroe = permiso.heroe;
    estado.fase = "resolviendo";
    heroe.mp = Math.min(heroe.mpMax, heroe.mp + 7);
    registrar(heroe.nombre + " respira y recupera 7 PM.", "info");
    notificar();
    await esperar(420);
    if (token !== version) {
      return { ok: false, motivo: "Acción cancelada." };
    }
    await finalizarAccionHeroe(heroe, token);
    return { ok: true };
  }

  function aplicarObjeto(objeto, objetivo, usuario) {
    const efecto = objeto.efecto || {};
    if (efecto.hp) {
      curar(objetivo, efecto.hp, usuario.uid);
    }
    if (efecto.mp) {
      const antes = objetivo.mp;
      objetivo.mp = Math.min(objetivo.mpMax, objetivo.mp + Math.round(efecto.mp));
      const real = objetivo.mp - antes;
      if (real > 0) {
        registrar(objetivo.nombre + " recupera " + real + " PM.", "exito");
      }
    }
    if (efecto.efecto) {
      aplicarEfecto(objetivo, efecto.efecto, efecto.valor, efecto.turnos);
      emitir("fx", {
        tipo: efecto.efecto === "escudo" ? "escudo" : "buff",
        objetivoUid: objetivo.uid,
        estado: efecto.efecto,
      });
    }
    notificar();
  }

  async function usarObjeto(idObjeto, uidObjetivo) {
    const permiso = puedeUsarObjeto(idObjeto);
    if (!permiso.ok) {
      return permiso;
    }
    const objetivo = buscarHeroe(uidObjetivo);
    if (!objetivo || !estaVivo(objetivo)) {
      return { ok: false, motivo: "Selecciona un aliado válido." };
    }

    const token = version;
    const heroe = permiso.heroe;
    const objeto = permiso.objeto;
    const objetoId = permiso.objetoId;
    estado.fase = "resolviendo";
    emitir("fx", {
      tipo: "animacion-heroe",
      origenUid: heroe.uid,
      animacion: "magia",
    });
    heroe.inventario[objetoId] -= 1;
    if (heroe.inventario[objetoId] <= 0) {
      delete heroe.inventario[objetoId];
    }
    registrar(heroe.nombre + " usa " + objeto.nombre + " sobre " + objetivo.nombre + ".", "exito");
    aplicarObjeto(objeto, objetivo, heroe);
    await esperar(500);
    if (token !== version) {
      return { ok: false, motivo: "Acción cancelada." };
    }
    await finalizarAccionHeroe(heroe, token);
    return { ok: true };
  }

  /* ------------------------------------------------------------------ */
  /* CONTRAHECHIZO                                                      */
  /* ------------------------------------------------------------------ */

  function establecerManejadorReaccion(manejador) {
    manejadorReaccion = manejador;
  }

  function buscarContrahechizo() {
    for (let i = 0; i < estado.heroes.length; i += 1) {
      const heroe = estado.heroes[i];
      if (!estaVivo(heroe) || tieneEfecto(heroe, "silencio")) {
        continue;
      }
      const ids = (heroe.habilidades || []).slice();
      if (heroe.especial) {
        ids.push(heroe.especial);
      }
      for (let j = 0; j < ids.length; j += 1) {
        const habilidad = Juego.obtenerHabilidad(ids[j]);
        if (
          habilidad &&
          habilidad.tipo === "contrahechizo" &&
          (!habilidad.nivel || habilidad.nivel <= estado.nivelEquipo)
        ) {
          return { heroe: heroe, habilidad: habilidad };
        }
      }
    }
    return null;
  }

  async function intentarContrahechizo(enemigo, hechizo, token) {
    const contra = buscarContrahechizo();
    if (!contra) {
      return false;
    }
    const counter = contra.heroe;
    const habilidad = contra.habilidad;

    if (counter.mp < habilidad.costo) {
      return false;
    }

    if (counter.contrahechizoPreparado) {
      counter.contrahechizoPreparado = false;
      estado.reaccionManualUsada = true;
      resolverContrahechizo(counter, enemigo, hechizo);
      await esperar(780);
      return true;
    }

    if (
      estado.contrahechizoUsado ||
      estado.reaccionManualUsada ||
      typeof manejadorReaccion !== "function"
    ) {
      return false;
    }

    estado.reaccionManualUsada = true;
    estado.fase = "reaccion";
    notificar();

    let usar = false;
    try {
      usar = await manejadorReaccion({
        enemigo: enemigo,
        hechizo: hechizo,
        coste: habilidad.costo,
        counter: counter,
      });
    } catch (error) {
      console.error("Error al resolver la reacción de Contrahechizo:", error);
      usar = false;
    }

    if (token !== version) {
      return false;
    }
    estado.fase = "enemigo";
    notificar();
    if (!usar) {
      return false;
    }

    gastarMana(counter, habilidad.costo);
    resolverContrahechizo(counter, enemigo, hechizo);
    await esperar(780);
    return true;
  }

  function resolverContrahechizo(counter, enemigo, hechizo) {
    estado.contrahechizoUsado = true;
    estado.estadisticas.contrahechizos += 1;
    registrar(
      "¡" + counter.nombre + " anula " + hechizo.nombre + " de " + enemigo.nombre + "!",
      "magia"
    );
    emitir("fx", {
      tipo: "contrahechizo",
      origenUid: enemigo.uid,
      contraUid: counter.uid,
      hechizo: hechizo.nombre,
    });
    notificar();
  }

  /* ------------------------------------------------------------------ */
  /* FIN DEL COMBATE                                                    */
  /* ------------------------------------------------------------------ */

  function declararVictoria(token) {
    if (token !== version || estado.fase === "victoria") {
      return;
    }
    estado.fase = "victoria";
    estado.heroeActivoId = null;
    estado.resultado = {
      victoria: true,
      ronda: estado.ronda,
      heroesVivos: heroesVivos().length,
      heroesTotales: estado.heroes.length,
      estadisticas: Object.assign({}, estado.estadisticas),
      texto: TEXTOS.victoria,
    };
    registrar("¡VICTORIA! La cripta queda en silencio.", "exito");
    notificar();
    emitir("fin", estado.resultado);
  }

  function declararDerrota(token) {
    if (token !== version || estado.fase === "derrota") {
      return;
    }
    estado.fase = "derrota";
    estado.heroeActivoId = null;
    estado.resultado = {
      victoria: false,
      ronda: estado.ronda,
      heroesVivos: heroesVivos().length,
      heroesTotales: estado.heroes.length,
      estadisticas: Object.assign({}, estado.estadisticas),
      texto: TEXTOS.derrota,
    };
    registrar("El grupo ha caído. La cripta reclama su éter.", "peligro");
    notificar();
    emitir("fin", estado.resultado);
  }

  /* ------------------------------------------------------------------ */
  /* API PÚBLICA                                                        */
  /* ------------------------------------------------------------------ */

  Juego.Combate = {
    on: on,
    iniciar: iniciar,
    reiniciar: reiniciar,
    obtenerEstado: obtenerEstado,
    obtenerHeroeActivo: obtenerHeroeActivo,
    obtenerHeroe: obtenerHeroe,
    obtenerEnemigo: obtenerEnemigo,
    puedeActuar: puedeActuar,
    puedeUsarHabilidad: puedeUsarHabilidad,
    puedeUsarObjeto: puedeUsarObjeto,
    seleccionarHeroe: seleccionarHeroe,
    atacar: atacar,
    usarHabilidad: usarHabilidad,
    defender: defender,
    esperarTurno: esperarTurno,
    usarObjeto: usarObjeto,
    establecerManejadorReaccion: establecerManejadorReaccion,
  };
})();

