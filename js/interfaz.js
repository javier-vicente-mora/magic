/* ==========================================================================
   INTERFAZ DE BATALLA
   Convierte el estado de Juego.Combate en fichas, menús, objetivos y efectos.
   Se comunica con la lógica únicamente mediante la API y los eventos públicos.
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  /* Paleta de efectos por elemento. */
  const COLORES = {
    fisico: "#f6dc91",
    arcano: "#7fdcff",
    fuego: "#ff7a3c",
    oscuro: "#cf8bff",
    luz: "#ffe9a6",
  };

  const ETIQUETAS_ESTADO = {
    furia: "FURIA",
    escudo: "ESCUDO",
    maldicion: "MALDICIÓN",
    silencio: "SILENCIO",
    veneno: "VENENO",
    aturdimiento: "PARÁLISIS",
  };

  /* Traduce el objetivo declarado por una habilidad a un texto corto. */
  const ETIQUETAS_OBJETIVO = {
    enemigo: "1 enemigo",
    "todos-enemigos": "todos",
    aliado: "1 aliado",
    "aliado-caido": "caído",
    yo: "propio",
  };

  let refs = {};
  let heroRefs = new Map();
  let enemyRefs = new Map();
  let versionConstruida = null;
  let modoPanel = "raiz";
  let objetivoPendiente = null;
  let ultimoHeroeId = null;
  let heroeFrenteId = null;
  let resolverReaccion = null;
  let temporizadorResultado = null;
  let iniciado = false;

  /* ------------------------------------------------------------------ */
  /* UTILIDADES BÁSICAS                                                 */
  /* ------------------------------------------------------------------ */

  function $(id) {
    return document.getElementById(id);
  }

  /* Escapa texto para insertarlo con innerHTML sin romper el marcado. */
  function esc(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function icono(nombre) {
    return '<svg><use href="#icon-' + nombre + '"></use></svg>';
  }

  function iconoObjetoCatalogo(objeto) {
    if (objeto && objeto.imagen) {
      return '<img class="item-icon-image" src="' + objeto.imagen + '" alt="">';
    }
    return icono((objeto && objeto.icono) || "potion");
  }

  function sonido(nombre) {
    if (window.Juego && Juego.Audio && typeof Juego.Audio.reproducir === "function") {
      Juego.Audio.reproducir(nombre);
    }
  }

  function estadoActual() {
    return Juego.Combate.obtenerEstado();
  }

  function porcentaje(valor, maximo) {
    if (!maximo) {
      return 0;
    }
    return Math.max(0, Math.min(100, (valor / maximo) * 100));
  }

  /* ------------------------------------------------------------------ */
  /* PLANILLAS DE DOM                                                   */
  /* ------------------------------------------------------------------ */

  function spriteHeroeHTML(heroe) {
    if (heroe.spriteCombate) {
      var estilo = 'background-image:url(&quot;' + esc(heroe.spriteCombate) + '&quot;)';
      if (heroe.spriteCombateRatio) {
        estilo += ';--hero-sheet-ratio:' + esc(heroe.spriteCombateRatio);
      }
      return (
        '<div class="hero-sprite hero-sprite-sheet" role="img" aria-label="' + esc(heroe.nombre) + '"' +
        ' style="' + estilo + '"></div>'
      );
    }
    return (
      '<img class="hero-sprite" src="' + esc(heroe.sprite) + '" alt="' + esc(heroe.nombre) + '" draggable="false">'
    );
  }

  function spriteEnemigoHTML(enemigo) {
    if (enemigo.spriteCombate) {
      return (
        '<div class="enemy-sprite enemy-sprite-sheet" role="img" aria-label="' + esc(enemigo.nombre) + '"' +
        ' style="background-image:url(&quot;' + esc(enemigo.spriteCombate) + '&quot;)"></div>'
      );
    }
    return (
      '<img class="enemy-sprite" src="' + esc(enemigo.sprite) + '" alt="' + esc(enemigo.nombre) + '" draggable="false">'
    );
  }

  function plantillaHeroe(heroe) {
    return (
      '<article class="hero-card" data-id="' + esc(heroe.id) + '" role="button" tabindex="0"' +
      ' style="--hero-color:' + esc(heroe.color) + ';--hero-glow:' + esc(heroe.glow) + '">' +
      '<span class="hero-select-mark"></span>' +
      '<span class="hero-buffs"></span>' +
      '<div class="hero-meta">' +
      '<h3 class="hero-name">' + esc(heroe.nombre) + "</h3>" +
      '<p class="hero-class"></p>' +
      "</div>" +
      '<div class="hero-bars">' +
      '<div class="stat-row is-hp">' +
      '<svg class="stat-icon"><use href="#icon-heart"></use></svg>' +
      '<div class="stat-track"><div class="stat-fill"></div></div>' +
      '<span class="stat-values"></span>' +
      "</div>" +
      '<div class="stat-row is-mp">' +
      '<svg class="stat-icon"><use href="#icon-mana"></use></svg>' +
      '<div class="stat-track"><div class="stat-fill"></div></div>' +
      '<span class="stat-values"></span>' +
      "</div>" +
      "</div>" +
      '<div class="hero-sprite-stage">' +
      '<span class="hero-sprite-glow"></span>' +
      '<span class="hero-rune-ring"></span>' +
      spriteHeroeHTML(heroe) +
      "</div>" +
      '<div class="hero-state"></div>' +
      "</article>"
    );
  }

  function plantillaEnemigo(enemigo) {
    const esJefeFinal = Boolean(enemigo.esJefe) || enemigo.rareza === "jefe";
    const ancho = esJefeFinal ? enemigo.ancho : Math.round(enemigo.ancho * 1.25 * 1.05);
    return (
      '<article class="enemy-unit' + (esJefeFinal ? " is-boss" : "") + '" data-uid="' + esc(enemigo.uid) + '" role="button" tabindex="0"' +
      ' style="left:' + enemigo.posicion.x + "%;bottom:" + enemigo.posicion.bottom +
      "px;--enemy-width:" + ancho + 'px">' +
      '<div class="enemy-sprite-box">' +
      spriteEnemigoHTML(enemigo) +
      '<span class="enemy-reticle"></span>' +
      '<span class="enemy-statuses"></span>' +
      "</div>" +
      '<div class="enemy-nameplate">' +
      '<div class="enemy-name-row">' +
      '<span class="enemy-name">' + esc(enemigo.nombre) + "</span>" +
      '<span class="enemy-level">NV ' + enemigo.nivel + "</span>" +
      "</div>" +
      '<div class="enemy-hp-track">' +
      '<div class="enemy-hp-fill"></div>' +
      "</div>" +
      '<span class="enemy-hp-text"></span>' +
      "</div>" +
      "</article>"
    );
  }

  /* ------------------------------------------------------------------ */
  /* CONSTRUCCIÓN Y ACTUALIZACIÓN DE UNIDADES                           */
  /* ------------------------------------------------------------------ */

  function construir(estado) {
    refs.teamGrid.innerHTML = estado.heroes.map(plantillaHeroe).join("");
    refs.enemiesLayer.innerHTML = estado.enemigos.map(plantillaEnemigo).join("");

    heroRefs.clear();
    enemyRefs.clear();

    estado.heroes.forEach(function (heroe) {
      const root = refs.teamGrid.querySelector('.hero-card[data-id="' + heroe.id + '"]');
      if (!root) {
        return;
      }
      const rellenos = root.querySelectorAll(".stat-fill");
      const valores = root.querySelectorAll(".stat-values");
      heroRefs.set(heroe.id, {
        root: root,
        hpFill: rellenos[0],
        mpFill: rellenos[1],
        hpText: valores[0],
        mpText: valores[1],
        state: root.querySelector(".hero-state"),
        buffs: root.querySelector(".hero-buffs"),
      });
    });

    estado.enemigos.forEach(function (enemigo) {
      const root = refs.enemiesLayer.querySelector('.enemy-unit[data-uid="' + enemigo.uid + '"]');
      if (!root) {
        return;
      }
      enemyRefs.set(enemigo.uid, {
        root: root,
        hpFill: root.querySelector(".enemy-hp-fill"),
        hpText: root.querySelector(".enemy-hp-text"),
        statuses: root.querySelector(".enemy-statuses"),
      });
    });

    versionConstruida = estado.version;
  }

  function pintarEstadoHeroe(referencia, clase, iconoNombre, texto) {
    referencia.state.className = "hero-state" + (clase ? " " + clase : "");
    referencia.state.innerHTML =
      '<span class="hero-state-icon">' + icono(iconoNombre) + "</span>" +
      '<span class="hero-state-label">' + texto + "</span>";
  }

  function pintarEfectosHeroe(referencia, heroe) {
    const letras = {
      furia: ["F", "", "Furia"],
      escudo: ["E", "is-guard", "Escudo"],
      maldicion: ["M", "is-curse", "Maldición"],
      silencio: ["S", "", "Silencio"],
      veneno: ["V", "is-curse", "Veneno"],
      aturdimiento: ["P", "is-curse", "Parálisis"],
    };
    const efectos = heroe.efectos || {};
    referencia.buffs.innerHTML = Object.keys(efectos)
      .filter(function (clave) {
        return Boolean(letras[clave]);
      })
      .map(function (clave) {
        const datos = letras[clave];
        return (
          '<span class="hero-buff ' + datos[1] + '" title="' + datos[2] + '">' + datos[0] + "</span>"
        );
      })
      .join("");
  }

  function actualizarUnidades(estado) {
    estado.heroes.forEach(function (heroe) {
      const referencia = heroRefs.get(heroe.id);
      if (!referencia) {
        return;
      }
      const activo = estado.fase === "jugador" && estado.heroeActivoId === heroe.id;

      referencia.hpFill.style.width = porcentaje(heroe.hp, heroe.hpMax) + "%";
      referencia.mpFill.style.width = porcentaje(heroe.mp, heroe.mpMax) + "%";
      referencia.hpText.innerHTML =
        heroe.hp + '<span class="stat-max">/' + heroe.hpMax + "</span>";
      referencia.mpText.innerHTML =
        heroe.mp + '<span class="stat-max">/' + heroe.mpMax + "</span>";

      referencia.root.classList.toggle("is-selected", activo);
      referencia.root.classList.toggle("is-dead", !heroe.vivo);
      referencia.root.classList.toggle("is-done", Boolean(heroe.vivo && heroe.actuado));
      referencia.root.classList.toggle("is-front", heroeFrenteId === heroe.id);

      if (!heroe.vivo) {
        pintarEstadoHeroe(referencia, "is-dead", "skull", "CAÍDO");
      } else if (heroe.actuado) {
        pintarEstadoHeroe(referencia, "is-done", "hourglass", "FINALIZADO");
      } else if (activo) {
        pintarEstadoHeroe(referencia, "is-ready", "spark", "ACTUANDO");
      } else {
        pintarEstadoHeroe(referencia, "", "sword", "LISTO");
      }

      pintarEfectosHeroe(referencia, heroe);
      referencia.root.setAttribute(
        "aria-label",
        heroe.nombre + ", " + heroe.hp + " de " + heroe.hpMax + " PV, " + heroe.mp + " de " + heroe.mpMax + " PM"
      );
    });

    estado.enemigos.forEach(function (enemigo) {
      const referencia = enemyRefs.get(enemigo.uid);
      if (!referencia) {
        return;
      }
      if (enemigo.vivo) {
        referencia.root.classList.remove("is-defeated", "is-dying-enemy");
      } else if (!referencia.root.classList.contains("is-dying-enemy")) {
        referencia.root.classList.add("is-defeated");
      }
      referencia.root.classList.toggle("is-casting", Boolean(enemigo.conjurando && enemigo.vivo));
      referencia.hpFill.style.width = porcentaje(enemigo.hp, enemigo.hpMax) + "%";
      referencia.hpText.textContent = enemigo.hp + "/" + enemigo.hpMax;

      const efectos = enemigo.efectos || {};
      referencia.statuses.innerHTML = Object.keys(efectos)
        .filter(function (clave) {
          return ETIQUETAS_ESTADO[clave];
        })
        .map(function (clave) {
          return (
            '<span class="enemy-status" title="' + ETIQUETAS_ESTADO[clave] + '">' +
            ETIQUETAS_ESTADO[clave].charAt(0) +
            "</span>"
          );
        })
        .join("");

      referencia.root.setAttribute(
        "aria-label",
        enemigo.nombre + ", " + enemigo.hp + " de " + enemigo.hpMax + " PV"
      );
    });
  }

  /* ------------------------------------------------------------------ */
  /* BARRA SUPERIOR Y PISTAS DE TURNO                                   */
  /* ------------------------------------------------------------------ */

  function actualizarBarra(estado) {
    refs.roundNumber.textContent = String(estado.ronda || 1).padStart(2, "0");

    refs.turnPips.innerHTML = estado.heroes
      .map(function (heroe) {
        const clase = !heroe.vivo ? "is-dead" : heroe.actuado ? "is-done" : "";
        return '<span class="turn-pip ' + clase + '"></span>';
      })
      .join("");

    refs.teamActionPips.innerHTML = estado.heroes
      .map(function (heroe) {
        const clase = !heroe.vivo ? "is-dead" : heroe.actuado ? "is-done" : "";
        return '<span class="' + clase + '"></span>';
      })
      .join("");

    const hechos = estado.heroes.filter(function (heroe) {
      return heroe.actuado || !heroe.vivo;
    }).length;
    refs.actionsCounter.textContent = hechos + " / " + estado.heroes.length + " ACCIONES";

    let etiqueta = "EN ESPERA";
    let claseFase = "";
    if (estado.fase === "jugador") {
      etiqueta = "TURNO DEL EQUIPO";
    } else if (estado.fase === "resolviendo") {
      etiqueta = "RESOLVIENDO ACCIÓN";
      claseFase = "is-resolution";
    } else if (estado.fase === "enemigo") {
      etiqueta = "TURNO ENEMIGO";
      claseFase = "is-enemy";
    } else if (estado.fase === "reaccion") {
      etiqueta = "INTERRUPCIÓN";
      claseFase = "is-enemy";
    } else if (estado.fase === "victoria") {
      etiqueta = "VICTORIA";
      claseFase = "is-resolution";
    } else if (estado.fase === "derrota") {
      etiqueta = "DERROTA";
      claseFase = "is-enemy";
    }
    refs.phaseLabel.textContent = etiqueta;
    refs.phaseFlag.classList.toggle("is-enemy", claseFase === "is-enemy");
    refs.phaseFlag.classList.toggle("is-resolution", claseFase === "is-resolution");

    let pista = "ELIGE UN ALIADO PARA ACTUAR";
    const heroe = Juego.Combate.obtenerHeroeActivo();
    if (estado.fase === "jugador" && heroe) {
      pista = heroe.actuado
        ? "ELIGE OTRO ALIADO"
        : "ELIGE UNA ACCIÓN PARA " + heroe.nombre.toUpperCase();
    } else if (estado.fase === "enemigo") {
      pista = "TURNO DE LOS ENEMIGOS";
    } else if (estado.fase === "resolviendo") {
      pista = "RESOLVIENDO...";
    } else if (estado.fase === "reaccion") {
      pista = "INTERRUPCIÓN DISPONIBLE";
    } else if (estado.fase === "victoria") {
      pista = "COMBATE SUPERADO";
    } else if (estado.fase === "derrota") {
      pista = "EL GRUPO HA CAÍDO";
    }
    refs.teamHint.textContent = pista;

    const hayCaidos = estado.heroes.some(function (portador) {
      return !portador.vivo;
    });
    refs.teamHint.classList.toggle(
      "is-warning",
      hayCaidos && (estado.fase === "jugador" || estado.fase === "derrota")
    );
  }

  /* ------------------------------------------------------------------ */
  /* PANEL DE ACCIONES                                                  */
  /* ------------------------------------------------------------------ */

  function subcabecera(titulo, mana) {
    return (
      '<div class="action-subheader">' +
      '<span class="action-subtitle">' + esc(titulo) +
      (typeof mana === "number" ? " · " + mana + " PM" : "") +
      "</span>" +
      '<button type="button" class="action-back" data-accion="volver">' +
      icono("arrow-left") + "<span>VOLVER</span></button>" +
      "</div>"
    );
  }

  function metaHabilidad(habilidad) {
    let texto = "";
    if (habilidad.tipo === "danio") {
      texto = habilidad.poder + " daño";
    } else if (habilidad.tipo === "curacion") {
      texto = "+" + habilidad.poder + " PV";
    } else if (habilidad.tipo === "recurso") {
      texto = "+" + habilidad.poder + " PM";
    } else if (habilidad.tipo === "escudo") {
      texto = "-" + Math.round(habilidad.valor * 100) + "% daño";
    } else if (habilidad.tipo === "estado" || habilidad.tipo === "buff") {
      texto = ETIQUETAS_ESTADO[habilidad.estado] || "Estado";
    } else if (habilidad.tipo === "sacrificio") {
      texto = "-" + habilidad.hpCosto + " PV / +" + habilidad.mpRecupera + " PM";
    } else if (habilidad.tipo === "resurreccion") {
      texto = Math.round(habilidad.poder * 100) + "% PV";
    } else if (habilidad.tipo === "contrahechizo") {
      texto = Juego.Combate.obtenerEstado().contrahechizoUsado ? "USADO" : "PREPARAR";
    } else if (habilidad.tipo === "invocacion") {
      texto = "INVOCAR";
    }
    const objetivo = ETIQUETAS_OBJETIVO[habilidad.objetivo] || "";
    return texto + (objetivo ? " · " + objetivo : "");
  }

  function filaHabilidad(habilidad, heroe) {
    const estado = Juego.Combate.obtenerEstado();
    const permiso = Juego.Combate.puedeUsarHabilidad(habilidad.id);
    const bloqueada = !permiso.ok;
    const manaBajo = heroe.mp < habilidad.costo;
    const nivelBloqueado = habilidad.nivel && habilidad.nivel > estado.nivelEquipo;
    const insigniaFase =
      habilidad.fase && habilidad.fase > 1
        ? ' <span class="spell-badge">FASE ' + habilidad.fase + "</span>"
        : "";
    const insigniaNivel = nivelBloqueado
      ? ' <span class="spell-badge is-level">NV ' + habilidad.nivel + "</span>"
      : "";
    const coste =
      '<span class="spell-cost' + (manaBajo ? " is-low" : "") + '">' +
      icono("mana") + habilidad.costo + "</span>";

    return (
      '<button type="button" class="spell-row' + (bloqueada ? " is-locked" : "") +
      (nivelBloqueado ? " is-level-locked" : "") +
      '" data-habilidad="' + esc(habilidad.id) + '">' +
      '<span class="spell-icon">' + icono(habilidad.icono || "spark") + "</span>" +
      '<span class="spell-copy">' +
      '<span class="spell-name">' + esc(habilidad.nombre) + "</span>" +
      '<span class="spell-meta">' + esc(metaHabilidad(habilidad)) + insigniaFase + insigniaNivel + "</span>" +
      "</span>" +
      coste +
      "</button>"
    );
  }

  function listaHabilidades(heroe, ids, titulo) {
    const filas = ids
      .map(function (id) {
        return Juego.obtenerHabilidad(id);
      })
      .filter(Boolean)
      .map(function (habilidad) {
        return filaHabilidad(habilidad, heroe);
      })
      .join("");

    return (
      subcabecera(titulo, heroe.mp) +
      '<div class="action-list">' + filas + "</div>"
    );
  }

  function filaObjetoDeHeroe(heroe, id, puedeUsar) {
    const inventario = heroe.inventario || {};
    const objeto = (Juego.obtenerObjeto && Juego.obtenerObjeto(id)) || {
      id: id,
      nombre: id,
      uso: "Usar",
      icono: "potion",
      color: "#7dd38c",
    };
    const color = objeto.color || "#7dd38c";
    const cantidad = Number(inventario[id]) || 0;
    return (
      '<button type="button" class="spell-row' + (!puedeUsar ? " is-locked" : "") +
      '" data-objeto="' + esc(id) + '" data-heroe="' + esc(heroe.id) +
      '" style="--item-color:' + color + '">' +
      '<span class="spell-icon is-item" style="color:' + color + '">' + iconoObjetoCatalogo(objeto) + "</span>" +
      '<span class="spell-copy">' +
      '<span class="spell-name">' + esc(objeto.nombre) + "</span>" +
      '<span class="spell-meta">' + esc(objeto.uso || objeto.descripcion || "") + "</span>" +
      "</span>" +
      '<span class="spell-badge">x' + cantidad + "</span>" +
      "</button>"
    );
  }

  function listaObjetos(estado) {
    const heroes = (estado && estado.heroes ? estado.heroes : []).filter(function (heroe) {
      return heroe.vivo !== false;
    });
    const activo = Juego.Combate.obtenerHeroeActivo(estado);
    const enTurno = Boolean(estado && estado.fase === "jugador");

    if (!heroes.length) {
      return (
        subcabecera("INVENTARIO DEL EQUIPO", null) +
        '<p class="action-empty">No queda nadie en pie.</p>'
      );
    }

    const bloques = heroes.map(function (heroe) {
      const inventario = heroe.inventario || {};
      const puedeUsar = enTurno && !heroe.actuado;
      const ids = Object.keys(inventario)
        .filter(function (id) {
          return (Number(inventario[id]) || 0) > 0;
        })
        .sort(function (a, b) {
          const oa = (Juego.obtenerObjeto && Juego.obtenerObjeto(a)) || { nombre: a };
          const ob = (Juego.obtenerObjeto && Juego.obtenerObjeto(b)) || { nombre: b };
          return oa.nombre.localeCompare(ob.nombre, "es");
        });
      const filas = ids.map(function (id) {
        return filaObjetoDeHeroe(heroe, id, puedeUsar);
      }).join("");
      const esActivo = activo && activo.id === heroe.id;
      return (
        '<div class="inventory-hero-head' + (esActivo ? " is-active" : "") + '">' +
        '<span class="inventory-hero-name">' + esc(heroe.nombre) + "</span>" +
        (esActivo ? '<span class="inventory-hero-tag">TURNO</span>' : "") +
        "</div>" +
        '<div class="action-list">' +
        (filas || '<p class="action-empty">' + esc(heroe.nombre) + " no lleva objetos.</p>") +
        "</div>"
      );
    }).join("");

    return (
      subcabecera("INVENTARIO DEL EQUIPO", null) +
      '<div class="inventory-team">' + bloques + "</div>"
    );
  }

  function rejillaRaiz() {
    const acciones = [
      { id: "atacar", icono: "sword", etiqueta: "ATACAR" },
      { id: "magia", icono: "spark", etiqueta: "MAGIA" },
      { id: "especial", icono: "rune", etiqueta: "ESPECIAL" },
      { id: "defender", icono: "shield", etiqueta: "DEFENDER" },
      { id: "esperar", icono: "hourglass", etiqueta: "ESPERAR" },
      { id: "objetos", icono: "potion", etiqueta: "OBJETOS" },
    ];
    return (
      '<div class="action-grid">' +
      acciones
        .map(function (accion) {
          return (
            '<button type="button" class="action-button" data-accion="' + accion.id + '">' +
            icono(accion.icono) +
            "<span>" + accion.etiqueta + "</span>" +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

  function mensajeFase(estado) {
    let iconoNombre = "hourglass";
    let titulo = "RESOLVIENDO";
    let texto = "El éter se ordena antes del siguiente movimiento.";
    if (estado.fase === "enemigo") {
      iconoNombre = "skull";
      titulo = "TURNO ENEMIGO";
      texto = "Las criaturas se mueven entre la niebla. Prepárate.";
    } else if (estado.fase === "reaccion") {
      iconoNombre = "spark";
      titulo = "INTERRUPCIÓN";
      texto = "Un hechizo enemigo busca romper la formación.";
    } else if (estado.fase === "victoria") {
      iconoNombre = "shield";
      titulo = "VICTORIA";
      texto = "La cripta vuelve a respirar.";
    } else if (estado.fase === "derrota") {
      iconoNombre = "skull";
      titulo = "DERROTA";
      texto = "La última chispa de éter se apaga.";
    } else if (estado.fase === "inactivo") {
      iconoNombre = "rune";
      titulo = "EN ESPERA";
      texto = "La cripta contiene la respiración.";
    }
    return (
      '<div class="enemy-turn-message">' +
      icono(iconoNombre) +
      "<strong>" + titulo + "</strong>" +
      "<span>" + texto + "</span>" +
      "</div>"
    );
  }

  function detalleHabilidadHTML(habilidad) {
    const coste =
      habilidad.costo > 0
        ? ' <span class="cost-note">Coste: ' + habilidad.costo + " PM.</span>"
        : "";
    const nivel =
      habilidad.nivel > 1
        ? ' <span class="cost-note">Se desbloquea en el nivel ' + habilidad.nivel + " del equipo.</span>"
        : "";
    return esc(habilidad.descripcion) + coste + nivel;
  }

  function detallePorDefecto(estado) {
    const heroe = Juego.Combate.obtenerHeroeActivo();
    if (!heroe || estado.fase !== "jugador") {
      refs.actionDetail.innerHTML = "La cripta contiene la respiración. Espera el próximo turno.";
      return;
    }
    if (modoPanel === "magia") {
      refs.actionDetail.innerHTML =
        'Selecciona un conjuro. Maná disponible: <span class="cost-note">' +
        heroe.mp + " PM</span>.";
    } else if (modoPanel === "especial") {
      const habilidad = Juego.obtenerHabilidad(heroe.especial);
      refs.actionDetail.innerHTML = habilidad
        ? esc(habilidad.descripcion)
        : "Habilidad única del portador.";
    } else if (modoPanel === "objetos") {
      const heroes = (estado && estado.heroes ? estado.heroes : []).filter(function (aliado) {
        return aliado.vivo !== false;
      });
      const total = heroes.reduce(function (suma, aliado) {
        const inventario = aliado.inventario || {};
        return suma + Object.keys(inventario).reduce(function (parcial, id) {
          return parcial + (Number(inventario[id]) || 0);
        }, 0);
      }, 0);
      refs.actionDetail.innerHTML = total
        ? "Objetos del equipo: <b>" + total + "</b>. Elige la pócima de cada portador para usarla."
        : "El equipo no lleva objetos. Abre cofres o transfierelos desde la ficha en el mapa.";
    } else {
      refs.actionDetail.innerHTML =
        "Elige una acción para <b>" + esc(heroe.nombre) + "</b>.";
    }
  }

  function cuerpoPanel(heroe, estado) {
    if (modoPanel === "magia") {
      return listaHabilidades(heroe, heroe.habilidades, "CONJUROS");
    }
    if (modoPanel === "especial") {
      return listaHabilidades(heroe, [heroe.especial], "HABILIDAD ESPECIAL");
    }
    if (modoPanel === "objetos") {
      return listaObjetos(estado);
    }
    modoPanel = "raiz";
    return rejillaRaiz();
  }

  function actualizarPanel(estado) {
    const heroe = Juego.Combate.obtenerHeroeActivo();
    if (heroe && !heroeFrenteId) heroeFrenteId = heroe.id;
    const turnoEnemigo =
      estado.fase === "enemigo" ||
      estado.fase === "reaccion" ||
      estado.fase === "resolviendo" ||
      estado.fase === "victoria" ||
      estado.fase === "derrota" ||
      estado.fase === "inactivo";
    refs.panel.classList.toggle("is-enemy", turnoEnemigo);

    if (heroe) {
      refs.actionName.textContent = heroe.nombre.toUpperCase();
      refs.actionElement.textContent = heroe.elemento;
      refs.actionPortrait.style.backgroundImage = 'url("' + (heroe.sprite || Juego.arte(heroe.id)) + '")';
      refs.actionEyebrow.textContent = "TURNO DEL ALIADO";
    } else {
      refs.actionName.textContent = "—";
      refs.actionElement.textContent = "—";
      refs.actionPortrait.style.backgroundImage = "none";
      refs.actionEyebrow.textContent = "LABERINTO DE LOS MOXES";
    }

    if (estado.fase === "jugador" && heroe) {
      refs.actionBody.innerHTML = cuerpoPanel(heroe, estado);
    } else {
      refs.actionBody.innerHTML = mensajeFase(estado);
    }
    detallePorDefecto(estado);
  }

  function renderizarPanelActual() {
    const estado = estadoActual();
    actualizarPanel(estado);
    aplicarObjetivos(estado);
  }

  /* ------------------------------------------------------------------ */
  /* OBJETIVOS                                                          */
  /* ------------------------------------------------------------------ */

  function quitarMarcaObjetivos() {
    heroRefs.forEach(function (referencia) {
      referencia.root.classList.remove("is-targetable");
    });
    enemyRefs.forEach(function (referencia) {
      referencia.root.classList.remove("is-targetable");
    });
  }

  function aplicarObjetivos(estado) {
    if (!objetivoPendiente) {
      refs.targetPrompt.classList.add("is-hidden");
      quitarMarcaObjetivos();
      return;
    }

    refs.targetPrompt.classList.remove("is-hidden");
    refs.targetText.textContent = objetivoPendiente.etiqueta;

    const tipo = objetivoPendiente.tipo;
    enemyRefs.forEach(function (referencia, uid) {
      const enemigo = estado.enemigos.find(function (criatura) {
        return criatura.uid === uid;
      });
      referencia.root.classList.toggle(
        "is-targetable",
        tipo === "enemigo" && Boolean(enemigo && enemigo.vivo)
      );
    });

    heroRefs.forEach(function (referencia, id) {
      const heroe = estado.heroes.find(function (portador) {
        return portador.id === id;
      });
      let valido = false;
      if (tipo === "aliado") {
        valido = Boolean(heroe && heroe.vivo);
      } else if (tipo === "aliado-caido") {
        valido = Boolean(heroe && !heroe.vivo);
      }
      referencia.root.classList.toggle("is-targetable", valido);
    });
  }

  function iniciarObjetivo(objetivo) {
    const estado = estadoActual();
    let hayObjetivos = false;
    if (objetivo.tipo === "enemigo") {
      hayObjetivos = estado.enemigos.some(function (enemigo) {
        return enemigo.vivo;
      });
    } else if (objetivo.tipo === "aliado") {
      hayObjetivos = estado.heroes.some(function (heroe) {
        return heroe.vivo;
      });
    } else if (objetivo.tipo === "aliado-caido") {
      hayObjetivos = estado.heroes.some(function (heroe) {
        return !heroe.vivo;
      });
    }
    if (!hayObjetivos) {
      mostrarToast("No hay objetivos válidos para esa acción.", "danger");
      return;
    }
    objetivoPendiente = objetivo;
    aplicarObjetivos(estado);
    sonido("seleccion");
  }

  function ejecutarObjetivo(uid) {
    const objetivo = objetivoPendiente;
    if (!objetivo) {
      return;
    }
    objetivoPendiente = null;
    quitarMarcaObjetivos();
    refs.targetPrompt.classList.add("is-hidden");
    modoPanel = "raiz";

    const estado = estadoActual();
    actualizarPanel(estado);
    sonido("seleccion");

    if (objetivo.modo === "atacar") {
      Juego.Combate.atacar(uid);
    } else if (objetivo.modo === "habilidad") {
      Juego.Combate.usarHabilidad(objetivo.idHabilidad, uid);
    } else if (objetivo.modo === "objeto") {
      Juego.Combate.usarObjeto(objetivo.idObjeto, uid);
    }
  }

  /* ------------------------------------------------------------------ */
  /* ACCIONES DEL JUGADOR                                               */
  /* ------------------------------------------------------------------ */

  function accionRaiz(accion, estado) {
    if (accion === "volver") {
      modoPanel = "raiz";
      renderizarPanelActual();
      sonido("click");
      return;
    }

    if (accion === "magia") {
      modoPanel = "magia";
      renderizarPanelActual();
      sonido("click");
      return;
    }
    if (accion === "especial") {
      modoPanel = "especial";
      renderizarPanelActual();
      sonido("click");
      return;
    }
    if (accion === "objetos") {
      modoPanel = "objetos";
      renderizarPanelActual();
      sonido("click");
      return;
    }

    const permiso = Juego.Combate.puedeActuar();
    if (!permiso.ok) {
      mostrarToast(permiso.motivo, "danger");
      return;
    }

    if (accion === "atacar") {
      iniciarObjetivo({
        modo: "atacar",
        tipo: "enemigo",
        etiqueta: "Elige un enemigo para atacar.",
      });
    } else if (accion === "defender") {
      modoPanel = "raiz";
      objetivoPendiente = null;
      refs.targetPrompt.classList.add("is-hidden");
      renderizarPanelActual();
      sonido("defend");
      Juego.Combate.defender();
    } else if (accion === "esperar") {
      modoPanel = "raiz";
      objetivoPendiente = null;
      refs.targetPrompt.classList.add("is-hidden");
      renderizarPanelActual();
      sonido("click");
      Juego.Combate.esperarTurno();
    }
  }

  function etiquetaObjetivoHabilidad(habilidad) {
    if (habilidad.objetivo === "enemigo") {
      return "Elige un enemigo para " + habilidad.nombre + ".";
    }
    if (habilidad.objetivo === "aliado") {
      return "Elige un aliado para " + habilidad.nombre + ".";
    }
    if (habilidad.objetivo === "aliado-caido") {
      return "Elige un compañero caído para " + habilidad.nombre + ".";
    }
    return "Selecciona un objetivo.";
  }

  function lanzarHabilidad(idHabilidad) {
    const permiso = Juego.Combate.puedeUsarHabilidad(idHabilidad);
    if (!permiso.ok) {
      mostrarToast(permiso.motivo, "danger");
      return;
    }
    const habilidad = permiso.habilidad;
    const requiereObjetivo =
      habilidad.objetivo === "enemigo" ||
      habilidad.objetivo === "aliado" ||
      habilidad.objetivo === "aliado-caido";

    if (requiereObjetivo) {
      iniciarObjetivo({
        modo: "habilidad",
        idHabilidad: idHabilidad,
        tipo: habilidad.objetivo,
        etiqueta: etiquetaObjetivoHabilidad(habilidad),
      });
      return;
    }

    objetivoPendiente = null;
    modoPanel = "raiz";
    renderizarPanelActual();
    sonido("magia");
    Juego.Combate.usarHabilidad(idHabilidad, null);
  }

  function prepararObjeto(idObjeto, idHeroe) {
    const estado = estadoActual();
    if (!estado || estado.fase !== "jugador") {
      mostrarToast("No es el turno de los aliados.", "danger");
      return;
    }
    if (idHeroe) {
      const portador = (estado.heroes || []).find(function (heroe) {
        return heroe.id === idHeroe;
      });
      if (!portador || portador.vivo === false) {
        mostrarToast("Ese portador no puede usar objetos ahora.", "danger");
        return;
      }
      if (portador.actuado) {
        mostrarToast(portador.nombre + " ya ha actuado esta ronda.", "danger");
        return;
      }
    }
    const activo = Juego.Combate.obtenerHeroeActivo();
    if (idHeroe && (!activo || activo.id !== idHeroe)) {
      const cambio = Juego.Combate.seleccionarHeroe(idHeroe);
      if (!cambio || !cambio.ok) {
        mostrarToast((cambio && cambio.motivo) || "No puedes usar ese objeto ahora.", "danger");
        return;
      }
    }
    const permiso = Juego.Combate.puedeUsarObjeto(idObjeto);
    if (!permiso.ok) {
      mostrarToast(permiso.motivo, "danger");
      return;
    }
    const objeto = permiso.objeto || (Juego.obtenerObjeto && Juego.obtenerObjeto(idObjeto)) || { nombre: "objeto" };
    const heroe = permiso.heroe;
    if (heroe && heroe.vivo) {
      objetivoPendiente = null;
      modoPanel = "raiz";
      refs.targetPrompt.classList.add("is-hidden");
      renderizarPanelActual();
      sonido("item");
      Juego.Combate.usarObjeto(permiso.objetoId || idObjeto, heroe.uid);
      return;
    }
    iniciarObjetivo({
      modo: "objeto",
      idObjeto: permiso.objetoId || idObjeto,
      tipo: "aliado",
      etiqueta: "Elige un aliado para usar " + objeto.nombre + ".",
    });
  }

  function alClicHeroe(id) {
    const estado = estadoActual();
    if (!estado.iniciado) {
      return;
    }

    if (objetivoPendiente) {
      const tipo = objetivoPendiente.tipo;
      if (tipo === "aliado" || tipo === "aliado-caido") {
        const heroe = estado.heroes.find(function (portador) {
          return portador.id === id;
        });
        const valido = heroe && (tipo === "aliado" ? heroe.vivo : !heroe.vivo);
        if (valido) {
          ejecutarObjetivo(id);
        } else {
          mostrarToast(
            tipo === "aliado-caido" ? "Ese portador sigue en pie." : "Ese portador ha caído.",
            "danger"
          );
        }
      }
      return;
    }

    if (estado.fase !== "jugador") {
      return;
    }
    const heroe = estado.heroes.find(function (portador) {
      return portador.id === id;
    });
    if (!heroe) {
      return;
    }
    if (!heroe.vivo) {
      mostrarToast("Ese portador ha caído.", "danger");
      return;
    }
    if (heroe.actuado) {
      mostrarToast("Ese portador ya ha actuado esta ronda.", "danger");
      return;
    }

    heroeFrenteId = id;
    const resultado = Juego.Combate.seleccionarHeroe(id);
    if (!resultado.ok) {
      mostrarToast(resultado.motivo, "danger");
      return;
    }
    modoPanel = "raiz";
    ultimoHeroeId = id;
    renderizarPanelActual();
    sonido("seleccion");
  }

  function alClicEnemigo(uid) {
    const estado = estadoActual();
    if (!objetivoPendiente || objetivoPendiente.tipo !== "enemigo") {
      return;
    }
    const enemigo = estado.enemigos.find(function (criatura) {
      return criatura.uid === uid;
    });
    if (!enemigo || !enemigo.vivo) {
      mostrarToast("Ese enemigo ya ha caído.", "danger");
      return;
    }
    ejecutarObjetivo(uid);
  }

  /* ------------------------------------------------------------------ */
  /* REACCIÓN DE CONTRAHECHIZO                                          */
  /* ------------------------------------------------------------------ */

  function manejarReaccion(datos) {
    return new Promise(function (resolver) {
      resolverReaccion = resolver;
      refs.reactionText.textContent =
        datos.enemigo.nombre + " comienza a lanzar " + datos.hechizo.nombre + ".";
      if (refs.reactionCost) {
        refs.reactionCost.innerHTML =
          '<svg><use href="#icon-mana"></use></svg> COSTE: <b>' + datos.coste +
          " PM</b> · " + esc(datos.counter.nombre).toUpperCase();
      }
      refs.reactionModal.classList.remove("is-hidden");
      sonido("contrahechizo");
      window.setTimeout(function () {
        refs.counterYes.focus();
      }, 60);
    });
  }

  function responderReaccion(usar) {
    if (!resolverReaccion) {
      return;
    }
    const resolver = resolverReaccion;
    resolverReaccion = null;
    refs.reactionModal.classList.add("is-hidden");
    sonido(usar ? "contrahechizo" : "click");
    if (usar) {
      mostrarToast("¡Contrahechizo listo! El hechizo será anulado.", "magic");
    }
    resolver(Boolean(usar));
  }

  /* ------------------------------------------------------------------ */
  /* EFECTOS VISUALES                                                   */
  /* ------------------------------------------------------------------ */

  function posicionEnCampo(elemento) {
    if (!elemento || !refs.battlefield) {
      return null;
    }
    const caja = elemento.getBoundingClientRect();
    const campo = refs.battlefield.getBoundingClientRect();
    if (!caja.width || !campo.width) {
      return { x: 512, y: 220 };
    }
    const escala = campo.width / 1024 || 1;
    return {
      x: (caja.left + caja.width / 2 - campo.left) / escala,
      y: (caja.top + caja.height * 0.35 - campo.top) / escala,
    };
  }

  function crearFlotante(contenedor, x, y, texto, clase) {
    if (!contenedor) {
      return;
    }
    const nodo = document.createElement("span");
    nodo.className = "fx-float" + (clase ? " " + clase : "");
    nodo.textContent = texto;
    nodo.style.left = x === null || x === undefined ? "50%" : x + "px";
    nodo.style.top = y === null || y === undefined ? "32%" : y + "px";
    contenedor.appendChild(nodo);
    window.setTimeout(function () {
      nodo.remove();
    }, 1150);
  }

  function crearAnillo(contenedor, x, y, color) {
    if (!contenedor) {
      return;
    }
    const nodo = document.createElement("span");
    nodo.className = "fx-ring";
    nodo.style.setProperty("--fx-color", color || COLORES.fisico);
    nodo.style.left = x === null || x === undefined ? "50%" : x + "px";
    nodo.style.top = y === null || y === undefined ? "42%" : y + "px";
    contenedor.appendChild(nodo);
    window.setTimeout(function () {
      nodo.remove();
    }, 700);
  }

  function crearChispa(x, y, color) {
    const nodo = document.createElement("span");
    nodo.className = "fx-spark";
    nodo.style.setProperty("--fx-color", color || COLORES.fisico);
    nodo.style.left = x + "px";
    nodo.style.top = y + "px";
    refs.fxLayer.appendChild(nodo);
    window.setTimeout(function () {
      nodo.remove();
    }, 580);
  }

  function crearTajo(x, y, color) {
    const nodo = document.createElement("span");
    nodo.className = "fx-slash";
    nodo.style.setProperty("--fx-color", color || COLORES.fisico);
    nodo.style.setProperty("--slash-rot", (Math.random() * 40 - 20).toFixed(1) + "deg");
    nodo.style.left = x + "px";
    nodo.style.top = y + "px";
    refs.fxLayer.appendChild(nodo);
    window.setTimeout(function () {
      nodo.remove();
    }, 360);
  }

  function crearEtiqueta(x, y, texto, clase) {
    const nodo = document.createElement("span");
    nodo.className = clase || "fx-label";
    nodo.textContent = texto;
    nodo.style.left = x + "px";
    nodo.style.top = y + "px";
    refs.fxLayer.appendChild(nodo);
    window.setTimeout(function () {
      nodo.remove();
    }, 1100);
  }

  function crearProyectil(x0, y0, x1, y1, color) {
    const nodo = document.createElement("span");
    nodo.className = "fx-projectile";
    nodo.style.setProperty("--fx-color", color || COLORES.arcano);
    nodo.style.left = x0 + "px";
    nodo.style.top = y0 + "px";
    refs.fxLayer.appendChild(nodo);

    const limpiar = function () {
      nodo.remove();
      crearChispa(x1, y1, color);
    };

    if (typeof nodo.animate === "function") {
      const animacion = nodo.animate(
        [
          { left: x0 + "px", top: y0 + "px", opacity: 0 },
          { opacity: 1, offset: 0.2 },
          { left: x1 + "px", top: y1 + "px", opacity: 1 },
        ],
        { duration: 380, easing: "cubic-bezier(0.3, 0.7, 0.4, 1)", fill: "forwards" }
      );
      animacion.onfinish = limpiar;
    } else {
      window.setTimeout(limpiar, 380);
    }
  }

  function destello(color, fuerza) {
    const nodo = document.createElement("span");
    nodo.className = "fx-flash";
    nodo.style.setProperty("--flash-color", color || COLORES.fisico);
    nodo.style.opacity = String(fuerza || 0.24);
    refs.fxLayer.appendChild(nodo);
    window.setTimeout(function () {
      nodo.remove();
    }, 480);
  }

  function referenciaUnidad(uid) {
    if (heroRefs.has(uid)) {
      return { tipo: "heroe", ref: heroRefs.get(uid) };
    }
    if (enemyRefs.has(uid)) {
      return { tipo: "enemigo", ref: enemyRefs.get(uid) };
    }
    return null;
  }

  function flotanteEn(uid, texto, clase) {
    const unidad = referenciaUnidad(uid);
    if (!unidad) {
      return;
    }
    if (unidad.tipo === "heroe") {
      crearFlotante(unidad.ref.root, null, null, texto, clase);
    } else {
      const punto = posicionEnCampo(unidad.ref.root);
      if (punto) {
        crearFlotante(refs.fxLayer, punto.x, punto.y, texto, clase);
      }
    }
  }

  function anilloEn(uid, color) {
    const unidad = referenciaUnidad(uid);
    if (!unidad) {
      return;
    }
    if (unidad.tipo === "heroe") {
      crearAnillo(unidad.ref.root, null, null, color);
    } else {
      const punto = posicionEnCampo(unidad.ref.root);
      if (punto) {
        crearAnillo(refs.fxLayer, punto.x, punto.y, color);
      }
    }
  }

  function golpeVisual(uid) {
    const unidad = referenciaUnidad(uid);
    if (!unidad) {
      return;
    }
    const raiz = unidad.ref.root;
    raiz.classList.remove("is-hit");
    void raiz.offsetWidth;
    raiz.classList.add("is-hit");
    window.setTimeout(function () {
      raiz.classList.remove("is-hit");
    }, 430);
  }

  function colorElemento(elemento) {
    return COLORES[elemento] || COLORES.fisico;
  }

  function fxDanio(datos) {
    const unidad = referenciaUnidad(datos.objetivoUid);
    if (!unidad) {
      return;
    }
    const color = colorElemento(datos.elemento);
    golpeVisual(datos.objetivoUid);

    let clase = "";
    if (datos.elemento === "oscuro") {
      clase = "is-dark";
    } else if (datos.elemento === "arcano" || datos.elemento === "luz") {
      clase = "is-magic";
    }
    flotanteEn(datos.objetivoUid, "-" + datos.valor + (datos.critico ? "!" : ""), clase);

    if (unidad.tipo === "enemigo") {
      const punto = posicionEnCampo(unidad.ref.root);
      if (punto) {
        if (datos.elemento === "fisico") {
          crearTajo(punto.x, punto.y, color);
        } else {
          crearChispa(punto.x, punto.y, color);
        }
        crearAnillo(refs.fxLayer, punto.x, punto.y, color);
        if (datos.critico) {
          destello(color, 0.3);
        }
      }
    } else if (datos.critico) {
      destello(color, 0.18);
    }

    if (datos.critico) {
      sonido("critico");
    } else if (datos.elemento === "fisico") {
      sonido("espada");
    } else if (datos.elemento === "fuego") {
      sonido("fuego");
    } else if (datos.elemento === "oscuro") {
      sonido("oscuridad");
    } else {
      sonido("arcano");
    }
  }

  function fxCuracion(datos) {
    if (datos.tipo === "recurso") {
      flotanteEn(datos.objetivoUid, "+" + datos.valor + " PM", "is-magic");
      anilloEn(datos.objetivoUid, "#9bd4ff");
      sonido("magia");
      return;
    }
    flotanteEn(datos.objetivoUid, "+" + datos.valor, "is-heal");
    anilloEn(datos.objetivoUid, "#9aef87");
    sonido("curacion");
  }

  function fxMuerte(datos) {
    const unidad = referenciaUnidad(datos.objetivoUid);
    if (unidad && unidad.tipo === "heroe") {
      animarSpriteHeroe(datos.objetivoUid, "is-dying", 820);
    }
    if (unidad && unidad.tipo === "enemigo") {
      const raiz = unidad.ref.root;
      if (raiz.querySelector(".enemy-sprite-sheet")) {
        raiz.classList.remove("is-dying-enemy");
        void raiz.offsetWidth;
        raiz.classList.add("is-dying-enemy");
        window.setTimeout(function () {
          raiz.classList.remove("is-dying-enemy");
          raiz.classList.add("is-defeated");
        }, 820);
      }
      const punto = posicionEnCampo(raiz);
      if (punto) {
        crearChispa(punto.x, punto.y, COLORES.oscuro);
        crearAnillo(refs.fxLayer, punto.x, punto.y, COLORES.oscuro);
        crearEtiqueta(punto.x, punto.y - 30, "CAÍDO");
      }
    } else {
      flotanteEn(datos.objetivoUid, "CAÍDO", "is-status");
    }
    sonido("muerte");
  }

  function fxPreparacion(datos) {
    const unidad = referenciaUnidad(datos.origenUid);
    if (!unidad) {
      return;
    }
    if (datos.contrahechizo) {
      anilloEn(datos.origenUid, COLORES.arcano);
      flotanteEn(datos.origenUid, "PREPARADO", "is-magic");
    } else if (unidad.tipo === "enemigo") {
      animarSpriteEnemigo(datos.origenUid, "is-casting-sheet", 780);
      const punto = posicionEnCampo(unidad.ref.root);
      if (punto) {
        crearAnillo(refs.fxLayer, punto.x, punto.y, colorElemento(datos.elemento));
      }
      sonido("enemigo");
    }
  }

  function fxEnemigoAtaca(datos) {
    const unidad = referenciaUnidad(datos.origenUid);
    if (!unidad || unidad.tipo !== "enemigo") {
      return;
    }
    const raiz = unidad.ref.root;
    raiz.classList.remove("is-attacking");
    void raiz.offsetWidth;
    raiz.classList.add("is-attacking");
    window.setTimeout(function () {
      raiz.classList.remove("is-attacking");
    }, 660);
    sonido("enemigo");
  }

  function animarSpriteHeroe(uid, clase, duracion) {
    const unidad = referenciaUnidad(uid);
    if (!unidad || unidad.tipo !== "heroe" || !unidad.ref.root.querySelector(".hero-sprite-sheet")) {
      return;
    }
    const raiz = unidad.ref.root;
    raiz.classList.remove(clase);
    void raiz.offsetWidth;
    raiz.classList.add(clase);
    window.setTimeout(function () {
      raiz.classList.remove(clase);
    }, duracion);
  }

  function animarSpriteEnemigo(uid, clase, duracion) {
    const unidad = referenciaUnidad(uid);
    if (!unidad || unidad.tipo !== "enemigo" || !unidad.ref.root.querySelector(".enemy-sprite-sheet")) {
      return false;
    }
    const raiz = unidad.ref.root;
    raiz.classList.remove(clase);
    void raiz.offsetWidth;
    raiz.classList.add(clase);
    window.setTimeout(function () {
      raiz.classList.remove(clase);
    }, duracion);
    return true;
  }

  function fxAtaqueHeroe(datos) {
    animarSpriteHeroe(datos.origenUid, "is-attacking", 640);
    anilloEn(datos.origenUid, colorElemento(datos.elemento));
    sonido("espadazo");
  }

  function fxHechizo(datos) {
    const color = colorElemento(datos.elemento);
    const origen = referenciaUnidad(datos.origenUid);
    const destino = referenciaUnidad(datos.objetivoUid);
    if (!destino) {
      return;
    }

    let inicio = { x: 150, y: 400 };
    if (origen && origen.tipo === "enemigo") {
      const puntoOrigen = posicionEnCampo(origen.ref.root);
      if (puntoOrigen) {
        inicio = puntoOrigen;
      }
    }

    const fin =
      destino.tipo === "enemigo"
        ? posicionEnCampo(destino.ref.root)
        : posicionEnCampo(refs.battlefield);
    if (!fin) {
      return;
    }
    crearProyectil(inicio.x, inicio.y, fin.x, fin.y, color);
    crearAnillo(refs.fxLayer, fin.x, fin.y, color);
    if (datos.elemento === "fuego") {
      sonido("fuego");
    } else if (datos.elemento === "oscuro") {
      sonido("oscuridad");
    } else if (datos.elemento === "luz") {
      sonido("luz");
    } else if (datos.elemento === "fisico") {
      sonido("espada");
    } else {
      sonido("arcano");
    }
  }

  function fxEtiquetaUnidad(uid, texto, clase) {
    flotanteEn(uid, texto, clase);
    anilloEn(uid, COLORES.fisico);
    sonido("click");
  }

  function fxSacrificio(datos) {
    flotanteEn(datos.objetivoUid, "-" + datos.valor + " PV", "is-dark");
    anilloEn(datos.objetivoUid, COLORES.oscuro);
    sonido("muerte");
  }

  function fxResurreccion(datos) {
    flotanteEn(datos.objetivoUid, "REVIVE", "is-heal");
    anilloEn(datos.objetivoUid, COLORES.luz);
    sonido("curacion");
  }

  function fxContrahechizo(datos) {
    const unidad = referenciaUnidad(datos.origenUid);
    if (unidad && unidad.tipo === "enemigo") {
      const punto = posicionEnCampo(unidad.ref.root);
      if (punto) {
        crearEtiqueta(punto.x, punto.y - 34, "¡CONTRAHECHIZO!");
        crearAnillo(refs.fxLayer, punto.x, punto.y, COLORES.arcano);
        crearChispa(punto.x, punto.y, COLORES.arcano);
      }
    }
    destello(COLORES.arcano, 0.28);
    mostrarToast("¡El hechizo enemigo ha sido anulado!", "magic");
    sonido("contrahechizo");
  }

  function manejarFx(datos) {
    if (!datos) {
      return;
    }
    switch (datos.tipo) {
      case "danio":
        fxDanio(datos);
        break;
      case "curacion":
        fxCuracion(datos);
        break;
      case "recurso":
        fxCuracion(datos);
        break;
      case "muerte":
        fxMuerte(datos);
        break;
      case "preparacion":
        fxPreparacion(datos);
        break;
      case "enemigo-ataca":
        fxEnemigoAtaca(datos);
        break;
      case "ataque-heroe":
        fxAtaqueHeroe(datos);
        break;
      case "animacion-heroe":
        animarSpriteHeroe(
          datos.origenUid,
          datos.animacion === "magia" ? "is-casting-hero" : "is-" + datos.animacion,
          datos.duracion || 760
        );
        break;
      case "hechizo":
        fxHechizo(datos);
        break;
      case "escudo":
        fxEtiquetaUnidad(datos.objetivoUid, "ESCUDO", "is-status");
        break;
      case "estado":
        fxEtiquetaUnidad(
          datos.objetivoUid,
          ETIQUETAS_ESTADO[datos.estado] || "ESTADO",
          "is-status"
        );
        break;
      case "fase":
        fxEtiquetaUnidad(
          datos.objetivoUid,
          datos.texto || "FASE",
          "is-status"
        );
        break;
      case "buff":
        fxEtiquetaUnidad(
          datos.objetivoUid,
          ETIQUETAS_ESTADO[datos.estado] || "MEJORA",
          "is-status"
        );
        break;
      case "sacrificio":
        fxSacrificio(datos);
        break;
      case "resurreccion":
        fxResurreccion(datos);
        break;
      case "defensa":
        fxEtiquetaUnidad(datos.objetivoUid, "DEFENSA", "is-status");
        break;
      case "contrahechizo":
        fxContrahechizo(datos);
        break;
      default:
        break;
    }
  }

  /* ------------------------------------------------------------------ */
  /* AVISOS FLOTANTES                                                   */
  /* ------------------------------------------------------------------ */

  function mostrarToast(texto, tono) {
    if (!refs.toastStack) {
      return;
    }
    const nodo = document.createElement("div");
    nodo.className =
      "toast" + (tono === "danger" ? " is-danger" : tono === "magic" ? " is-magic" : "");
    nodo.textContent = texto;
    refs.toastStack.appendChild(nodo);

    while (refs.toastStack.children.length > 3) {
      refs.toastStack.removeChild(refs.toastStack.firstElementChild);
    }

    window.setTimeout(function () {
      nodo.classList.add("is-leaving");
      window.setTimeout(function () {
        nodo.remove();
      }, 280);
    }, 2400);
  }

  /* ------------------------------------------------------------------ */
  /* FIN DEL COMBATE                                                    */
  /* ------------------------------------------------------------------ */

  function mostrarResultado(resultado) {
    refs.overlay.classList.toggle("is-defeat", !resultado.victoria);
    refs.resultEyebrow.textContent = resultado.victoria
      ? "EL GUARDIÁN HA CAÍDO"
      : "EL ÉTER SE EXTINGUE";
    refs.resultTitle.textContent = resultado.victoria ? "VICTORIA" : "DERROTA";
    refs.resultText.textContent = resultado.texto;

    const estadisticas = resultado.estadisticas || {};
    const datos = [
      { valor: estadisticas.danioInfligido || 0, etiqueta: "DAÑO INFLIGIDO" },
      { valor: estadisticas.danioRecibido || 0, etiqueta: "DAÑO RECIBIDO" },
      { valor: estadisticas.contrahechizos || 0, etiqueta: "CONTRAHECHIZOS" },
    ];
    refs.resultStats.innerHTML = datos
      .map(function (dato) {
        return (
          '<div class="result-stat"><b>' + dato.valor + "</b><span>" + dato.etiqueta + "</span></div>"
        );
      })
      .join("");

    if (refs.resultStats) {
      refs.resultStats.classList.toggle("is-hidden", Boolean(resultado.victoria));
    }
    if (refs.resultPrimary) {
      refs.resultPrimary.textContent = resultado.victoria
        ? "VOLVER AL MAPA"
        : "REINTENTAR";
    }
    if (refs.resultMap) {
      refs.resultMap.classList.toggle("is-hidden", Boolean(resultado.victoria));
    }
    if (refs.returnMenu) {
      refs.returnMenu.classList.toggle("is-hidden", Boolean(resultado.victoria));
    }

    refs.overlay.classList.remove("is-hidden");
    sonido(resultado.victoria ? "victoria" : "derrota");
  }

  function alTerminar(resultado) {
    if (!resultado) {
      return;
    }
    window.clearTimeout(temporizadorResultado);
    const version = Juego.Combate.obtenerEstado().version;
    temporizadorResultado = window.setTimeout(function () {
      const estado = Juego.Combate.obtenerEstado();
      if (estado.version !== version) {
        return;
      }
      mostrarResultado(estado.resultado || resultado);
    }, 820);
  }

  /* ------------------------------------------------------------------ */
  /* SINCRONIZACIÓN GENERAL                                             */
  /* ------------------------------------------------------------------ */

  function sincronizar(estado) {
    if (!iniciado || !estado) {
      return;
    }

    if (
      estado.version !== versionConstruida ||
      heroRefs.size !== estado.heroes.length ||
      enemyRefs.size !== estado.enemigos.length
    ) {
      construir(estado);
    }

    if (estado.heroeActivoId !== ultimoHeroeId) {
      ultimoHeroeId = estado.heroeActivoId;
      modoPanel = "raiz";
      if (objetivoPendiente) {
        objetivoPendiente = null;
      }
    }

    actualizarUnidades(estado);
    actualizarBarra(estado);
    actualizarPanel(estado);
    aplicarObjetivos(estado);

    if (refs.ticker) {
      refs.ticker.textContent = estado.ultimoMensaje
        ? estado.ultimoMensaje.texto
        : "La cripta contiene la respiración...";
    }
  }

  function alIniciar(estado) {
    window.clearTimeout(temporizadorResultado);
    refs.overlay.classList.add("is-hidden");
    if (refs.resultReward) {
      refs.resultReward.classList.add("is-hidden");
      refs.resultReward.textContent = "";
    }
    refs.reactionModal.classList.add("is-hidden");
    refs.targetPrompt.classList.add("is-hidden");
    resolverReaccion = null;
    objetivoPendiente = null;
    modoPanel = "raiz";
    ultimoHeroeId = null;
    heroeFrenteId = null;
    refs.fxLayer.innerHTML = "";
    refs.toastStack.innerHTML = "";
    sincronizar(estado);
  }

  function cancelarSeleccion() {
    if (!refs.reactionModal.classList.contains("is-hidden")) {
      return false;
    }
    if (!refs.overlay.classList.contains("is-hidden")) {
      return false;
    }
    if (objetivoPendiente) {
      objetivoPendiente = null;
      refs.targetPrompt.classList.add("is-hidden");
      quitarMarcaObjetivos();
      modoPanel = "raiz";
      renderizarPanelActual();
      sonido("click");
      return true;
    }
    if (modoPanel !== "raiz") {
      modoPanel = "raiz";
      renderizarPanelActual();
      sonido("click");
      return true;
    }
    return false;
  }

  function alSalirDeBatalla() {
    window.clearTimeout(temporizadorResultado);
    if (resolverReaccion) {
      const resolver = resolverReaccion;
      resolverReaccion = null;
      refs.reactionModal.classList.add("is-hidden");
      resolver(false);
    }
    refs.overlay.classList.add("is-hidden");
    refs.targetPrompt.classList.add("is-hidden");
    objetivoPendiente = null;
    modoPanel = "raiz";
    quitarMarcaObjetivos();
    refs.fxLayer.innerHTML = "";
  }

  /* ------------------------------------------------------------------ */
  /* ARRANQUE DE LA INTERFAZ                                            */
  /* ------------------------------------------------------------------ */

  function iniciar() {
    if (iniciado) {
      return;
    }

    refs = {
      stage: $("stage"),
      battleScreen: $("battle-screen"),
      battlefield: $("battlefield"),
      enemiesLayer: $("enemies-layer"),
      fxLayer: $("fx-layer"),
      teamGrid: $("team-grid"),
      roundNumber: $("round-number"),
      turnPips: $("turn-pips"),
      teamActionPips: $("team-action-pips"),
      actionsCounter: $("actions-counter"),
      teamHint: $("team-hint"),
      ticker: $("ticker-text"),
      phaseFlag: $("phase-flag"),
      phaseLabel: $("phase-label"),
      panel: $("action-panel"),
      actionBody: $("action-body"),
      actionDetail: $("action-detail"),
      actionPortrait: $("action-portrait"),
      actionName: $("action-hero-name"),
      actionEyebrow: $("action-eyebrow"),
      actionElement: $("action-element"),
      targetPrompt: $("target-prompt"),
      targetText: $("target-text"),
      targetCancel: $("btn-cancel-target"),
      reactionModal: $("reaction-modal"),
      reactionText: $("reaction-text"),
      reactionCost: $("reaction-cost"),
      counterYes: $("btn-counter-yes"),
      counterNo: $("btn-counter-no"),
      overlay: $("battle-overlay"),
      resultEyebrow: $("result-eyebrow"),
      resultTitle: $("result-title"),
      resultText: $("result-text"),
      resultStats: $("result-stats"),
      resultReward: $("result-reward"),
      resultPrimary: $("btn-result-primary"),
      resultMap: $("btn-result-map"),
      returnMenu: $("btn-return-menu"),
      toastStack: $("toast-stack"),
    };

    iniciado = true;

    refs.enemiesLayer.addEventListener("click", function (evento) {
      const unidad = evento.target.closest(".enemy-unit");
      if (unidad) {
        alClicEnemigo(unidad.dataset.uid);
      }
    });

    refs.enemiesLayer.addEventListener("keydown", function (evento) {
      if (evento.key !== "Enter" && evento.key !== " ") {
        return;
      }
      const unidad = evento.target.closest(".enemy-unit");
      if (unidad) {
        evento.preventDefault();
        alClicEnemigo(unidad.dataset.uid);
      }
    });

    refs.teamGrid.addEventListener("click", function (evento) {
      const ficha = evento.target.closest(".hero-card");
      if (ficha) {
        alClicHeroe(ficha.dataset.id);
      }
    });

    refs.teamGrid.addEventListener("keydown", function (evento) {
      if (evento.key !== "Enter" && evento.key !== " ") {
        return;
      }
      const ficha = evento.target.closest(".hero-card");
      if (ficha) {
        evento.preventDefault();
        alClicHeroe(ficha.dataset.id);
      }
    });

    refs.actionBody.addEventListener("click", function (evento) {
      const boton = evento.target.closest("button");
      if (!boton) {
        return;
      }
      if (boton.dataset.accion) {
        accionRaiz(boton.dataset.accion, estadoActual());
      } else if (boton.dataset.habilidad) {
        lanzarHabilidad(boton.dataset.habilidad);
      } else if (boton.dataset.objeto) {
        prepararObjeto(boton.dataset.objeto, boton.dataset.heroe);
      }
    });

    refs.actionBody.addEventListener("mouseover", function (evento) {
      const fila = evento.target.closest("[data-habilidad],[data-objeto]");
      if (!fila) {
        return;
      }
      if (fila.dataset.habilidad) {
        const habilidad = Juego.obtenerHabilidad(fila.dataset.habilidad);
        if (habilidad) {
          refs.actionDetail.innerHTML = detalleHabilidadHTML(habilidad);
        }
      } else if (fila.dataset.objeto) {
        const objeto = Juego.obtenerObjeto && Juego.obtenerObjeto(fila.dataset.objeto);
        if (objeto) {
          refs.actionDetail.innerHTML =
            "<b>" + esc(objeto.nombre) + "</b><br>" + esc(objeto.descripcion || objeto.uso || "");
        }
      }
    });

    refs.actionBody.addEventListener("mouseleave", function () {
      detallePorDefecto(estadoActual());
    });

    refs.actionBody.addEventListener("focusin", function (evento) {
      const fila = evento.target.closest("[data-habilidad]");
      if (fila && fila.dataset.habilidad) {
        const habilidad = Juego.obtenerHabilidad(fila.dataset.habilidad);
        if (habilidad) {
          refs.actionDetail.innerHTML = detalleHabilidadHTML(habilidad);
        }
      }
    });

    refs.targetCancel.addEventListener("click", function () {
      cancelarSeleccion();
    });

    refs.counterYes.addEventListener("click", function () {
      responderReaccion(true);
    });

    refs.counterNo.addEventListener("click", function () {
      responderReaccion(false);
    });

    Juego.Combate.on("actualizar", sincronizar);
    Juego.Combate.on("mensaje", function (mensaje) {
      if (refs.ticker && mensaje) {
        refs.ticker.textContent = mensaje.texto;
      }
    });
    Juego.Combate.on("fx", manejarFx);
    Juego.Combate.on("inicio", alIniciar);
    Juego.Combate.on("fin", alTerminar);
    Juego.Combate.establecerManejadorReaccion(manejarReaccion);
  }

  Juego.Interfaz = {
    iniciar: iniciar,
    cancelarSeleccion: cancelarSeleccion,
    alSalirDeBatalla: alSalirDeBatalla,
    mostrarToast: mostrarToast,
  };
})();

