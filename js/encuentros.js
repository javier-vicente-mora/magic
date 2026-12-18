/* ==========================================================================
   ENCUENTROS PROGRESIVOS
   Genera combinaciones de enemigos por fase, escala sus estadísticas según su
   identidad y prepara fases especiales para los jefes. También concentra la
   selección táctica de objetivos y habilidades usado por el combate.
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  function normalizarRareza(valor) {
    const texto = String(valor || "").toLowerCase();
    if (texto.indexOf("com") === 0) {
      return "comun";
    }
    if (texto.indexOf("infrec") === 0) {
      return "infrecuente";
    }
    if (texto.indexOf("rar") === 0) {
      return "raro";
    }
    if (texto.indexOf("jefe") === 0) {
      return "jefe";
    }
    return texto;
  }

  const CATEGORIAS = {
    comun: [],
    infrecuente: [],
    raro: [],
    jefe: [],
  };

  (Juego.ENEMIGOS || []).forEach(function (enemigo) {
    const rareza = normalizarRareza(enemigo.rareza);
    if (CATEGORIAS[rareza]) {
      CATEGORIAS[rareza].push(enemigo.id);
    }
  });

  const PLANTILLAS = {
    1: [
      ["comun", "comun"],
      ["comun", "comun", "comun"],
    ],
    2: [
      ["comun", "comun"],
      ["comun", "comun", "infrecuente"],
      ["comun", "infrecuente"],
    ],
    3: [
      ["comun", "infrecuente", "raro"],
      ["comun", "comun", "infrecuente"],
      ["infrecuente", "infrecuente", "raro"],
    ],
    4: [
      ["infrecuente", "raro", "raro"],
      ["comun", "infrecuente", "raro"],
      ["raro", "raro", "infrecuente"],
    ],
    5: [
      ["raro", "raro", "raro"],
      ["raro", "infrecuente", "raro"],
      ["raro", "raro", "infrecuente"],
    ],
  };

  const POSICIONES = [
    { x: 47, bottom: 44 },
    { x: 91, bottom: 36 },
    { x: 69, bottom: 52 },
    { x: 54, bottom: 56 },
  ];

  const NUEVAS_HABILIDADES = {
    "lluvia-acida": {
      id: "lluvia-acida",
      nombre: "Lluvia ácida",
      tipo: "danio",
      objetivo: "todos-enemigos",
      elemento: "naturaleza",
      poder: 16,
      estado: "veneno",
      valor: 4,
      turnos: 3,
      descripcion: "La savia corrosiva empapa el campo de batalla.",
    },
    "azote-de-raices": {
      id: "azote-de-raices",
      nombre: "Azote de raíces",
      tipo: "danio",
      objetivo: "todos-enemigos",
      elemento: "naturaleza",
      poder: 19,
      estado: "veneno",
      valor: 5,
      turnos: 3,
      descripcion: "Raíces vivas golpean y envenenan a todos los héroes.",
    },
    "savia-vital": {
      id: "savia-vital",
      nombre: "Savia vital",
      tipo: "curacion",
      objetivo: "yo",
      elemento: "naturaleza",
      poder: 42,
      descripcion: "El bosque devuelve la vida a su guardián.",
    },
    "golpe-sismico": {
      id: "golpe-sismico",
      nombre: "Golpe sísmico",
      tipo: "danio",
      objetivo: "enemigo",
      elemento: "fisico",
      poder: 14,
      estado: "aturdimiento",
      valor: 1,
      turnos: 1,
      descripcion: "La tierra tiembla y deja al objetivo sin equilibrio.",
    },
    "espinas-venenosas": {
      id: "espinas-venenosas",
      nombre: "Espinas venenosas",
      tipo: "danio",
      objetivo: "enemigo",
      elemento: "fisico",
      poder: 13,
      estado: "veneno",
      valor: 4,
      turnos: 3,
      descripcion: "Un latigazo de espinas deja veneno en la herida.",
    },
    "maldicion-arcana": {
      id: "maldicion-arcana",
      nombre: "Maldición arcana",
      tipo: "estado",
      objetivo: "enemigo",
      elemento: "arcano",
      estado: "maldicion",
      valor: 0.7,
      turnos: 2,
      descripcion: "Un sello debilita el ataque y la defensa del objetivo.",
    },
    "barrera-arcana": {
      id: "barrera-arcana",
      nombre: "Barrera arcana",
      tipo: "escudo",
      objetivo: "aliado",
      elemento: "arcano",
      valor: 0.45,
      turnos: 2,
      descripcion: "Un escudo de maná protege a un aliado.",
    },
    "juicio-final": {
      id: "juicio-final",
      nombre: "Juicio final",
      tipo: "danio",
      objetivo: "todos-enemigos",
      elemento: "luz",
      poder: 24,
      estado: "silencio",
      valor: 1,
      turnos: 2,
      descripcion: "Una sentencia de luz que enmudece a todo el grupo.",
    },
    "muro-de-fe": {
      id: "muro-de-fe",
      nombre: "Muro de fe",
      tipo: "escudo",
      objetivo: "aliado",
      elemento: "luz",
      valor: 0.5,
      turnos: 2,
      descripcion: "La fe del avatar se vuelve un muro infranqueable.",
    },
    "perdon-de-luz": {
      id: "perdon-de-luz",
      nombre: "Perdón de luz",
      tipo: "curacion",
      objetivo: "aliado",
      elemento: "luz",
      poder: 48,
      descripcion: "Un destello restaura la carne de un aliado.",
    },
    "deseo-de-tormenta": {
      id: "deseo-de-tormenta",
      nombre: "Deseo de tormenta",
      tipo: "danio",
      objetivo: "todos-enemigos",
      elemento: "arcano",
      poder: 21,
      estado: "maldicion",
      valor: 0.75,
      turnos: 2,
      descripcion: "El efreet concede una tormenta que desgarra la voluntad.",
    },
    "marea-de-zafiros": {
      id: "marea-de-zafiros",
      nombre: "Marea de zafiros",
      tipo: "danio",
      objetivo: "todos-enemigos",
      elemento: "arcano",
      poder: 23,
      descripcion: "Una ola de energía azul arrastra a todo el grupo.",
    },
    "aliento-de-azufre": {
      id: "aliento-de-azufre",
      nombre: "Aliento de azufre",
      tipo: "danio",
      objetivo: "todos-enemigos",
      elemento: "fuego",
      poder: 18,
      estado: "veneno",
      valor: 4,
      turnos: 3,
      descripcion: "El dragón exhala un veneno ardiente sobre el grupo.",
    },
    "furia-de-la-forja": {
      id: "furia-de-la-forja",
      nombre: "Furia de la forja",
      tipo: "buff",
      objetivo: "yo",
      elemento: "fuego",
      estado: "furia",
      valor: 1.5,
      turnos: 3,
      descripcion: "El horno alimenta la furia del dragón.",
    },
    "abrazo-del-pozo": {
      id: "abrazo-del-pozo",
      nombre: "Abrazo del pozo",
      tipo: "danio",
      objetivo: "enemigo",
      elemento: "oscuro",
      poder: 26,
      drenaje: 0.5,
      estado: "maldicion",
      valor: 0.7,
      turnos: 2,
      descripcion: "El vacío atrae al héroe y devuelve vida a su dueño.",
    },
    "mandato-abisal": {
      id: "mandato-abisal",
      nombre: "Mandato abisal",
      tipo: "estado",
      objetivo: "enemigo",
      elemento: "oscuro",
      estado: "aturdimiento",
      valor: 1,
      turnos: 1,
      descripcion: "Una orden del pozo paraliza el cuerpo del objetivo.",
    },
    "hambre-de-almas": {
      id: "hambre-de-almas",
      nombre: "Hambre de almas",
      tipo: "danio",
      objetivo: "todos-enemigos",
      elemento: "oscuro",
      poder: 20,
      estado: "maldicion",
      valor: 0.7,
      turnos: 2,
      descripcion: "El abismo devora un poco de cada héroe.",
    },
  };

  Object.keys(NUEVAS_HABILIDADES).forEach(function (id) {
    if (!Juego.HABILIDADES_ENEMIGAS[id]) {
      Juego.HABILIDADES_ENEMIGAS[id] = NUEVAS_HABILIDADES[id];
    }
  });

  const FASES_JEFE = {
    "force-of-nature": [
      {
        umbral: 0.68,
        nombre: "La espesura despierta",
        habilidades: ["lluvia-acida", "savia-vital"],
        ataque: 1.08,
        defensa: 1.08,
        magia: 1.06,
        mensaje: "El jardín entero se vuelve veneno.",
      },
      {
        umbral: 0.34,
        nombre: "Corazón del bosque",
        habilidades: ["azote-de-raices", "corteza-antigua"],
        ataque: 1.16,
        defensa: 1.14,
        magia: 1.12,
        escudo: { valor: 0.35, turnos: 3 },
        extra: true,
        mensaje: "La corteza antigua se cierra y las raíces atacan dos veces.",
      },
    ],
    "personal-incarnation": [
      {
        umbral: 0.68,
        nombre: "El rostro se enciende",
        habilidades: ["juicio-final", "perdon-de-luz"],
        ataque: 1.06,
        defensa: 1.1,
        magia: 1.1,
        mensaje: "La luz juzga y perdona en el mismo aliento.",
      },
      {
        umbral: 0.34,
        nombre: "Juicio encarnado",
        habilidades: ["muro-de-fe", "juicio-celestial"],
        ataque: 1.14,
        defensa: 1.18,
        magia: 1.16,
        escudo: { valor: 0.4, turnos: 3 },
        extra: true,
        mensaje: "El avatar se protege y desata su sentencia.",
      },
    ],
    "serendib-efreet": [
      {
        umbral: 0.68,
        nombre: "Ojo de la tormenta",
        habilidades: ["deseo-de-tormenta", "barrera-arcana"],
        ataque: 1.08,
        defensa: 1.08,
        magia: 1.14,
        mensaje: "La tormenta obedece una voluntad más antigua.",
      },
      {
        umbral: 0.34,
        nombre: "Deseo prohibido",
        habilidades: ["marea-de-zafiros", "tormenta-de-sapphire"],
        ataque: 1.12,
        defensa: 1.12,
        magia: 1.2,
        escudo: { valor: 0.3, turnos: 3 },
        extra: true,
        mensaje: "El efreet concede una última marea.",
      },
    ],
    "shivan-dragon": [
      {
        umbral: 0.68,
        nombre: "La forja ruge",
        habilidades: ["aliento-de-azufre", "furia-de-la-forja"],
        ataque: 1.1,
        defensa: 1.08,
        magia: 1.12,
        mensaje: "El azufre llena la cámara.",
      },
      {
        umbral: 0.34,
        nombre: "Corazón de magma",
        habilidades: ["llama-infernal", "aliento-infernal"],
        ataque: 1.18,
        defensa: 1.14,
        magia: 1.18,
        escudo: { valor: 0.25, turnos: 3 },
        extra: true,
        mensaje: "Las escamas se vuelven magma y el dragón ataca sin pausa.",
      },
    ],
    "juzam-djinn": [
      {
        umbral: 0.68,
        nombre: "El pozo responde",
        habilidades: ["abrazo-del-pozo", "hambre-de-almas"],
        ataque: 1.08,
        defensa: 1.1,
        magia: 1.12,
        mensaje: "El abismo reclama su parte.",
      },
      {
        umbral: 0.34,
        nombre: "Condena de Juzam",
        habilidades: ["mandato-abisal", "marea-abisal"],
        ataque: 1.16,
        defensa: 1.14,
        magia: 1.18,
        escudo: { valor: 0.35, turnos: 3 },
        extra: true,
        mensaje: "El titán paraliza y devora sin descanso.",
      },
    ],
  };

  function limitar(valor, minimo, maximo) {
    return Math.max(minimo, Math.min(maximo, valor));
  }

  function semilla(texto) {
    const valor = String(texto || "");
    let numero = 0;
    for (let i = 0; i < valor.length; i += 1) {
      numero = (numero * 31 + valor.charCodeAt(i)) % 1000003;
    }
    return numero;
  }

  function copiarDescriptor(entrada) {
    const copia = Object.assign({}, entrada);
    if (entrada.posicion) {
      copia.posicion = Object.assign({}, entrada.posicion);
    }
    if (Array.isArray(entrada.habilidades)) {
      copia.habilidades = entrada.habilidades.slice();
    }
    if (Array.isArray(entrada.fasesJefe)) {
      copia.fasesJefe = entrada.fasesJefe.map(function (fase) {
        const nueva = Object.assign({}, fase);
        if (Array.isArray(fase.habilidades)) {
          nueva.habilidades = fase.habilidades.slice();
        }
        if (fase.escudo) {
          nueva.escudo = Object.assign({}, fase.escudo);
        }
        return nueva;
      });
    }
    return copia;
  }

  function categoriaDe(id) {
    const base = Juego.obtenerEnemigo(id);
    return base && base.rareza ? normalizarRareza(base.rareza) : "comun";
  }

  function esDeCategoria(id, categoria) {
    return categoriaDe(id) === categoria;
  }

  function idsGlobales(categoria) {
    return (CATEGORIAS[categoria] || []).slice();
  }

  function elegirDeCategoria(categoria, pool, indice, usados) {
    const candidatosPool = (pool || []).filter(function (id) {
      return esDeCategoria(id, categoria);
    });
    const candidatos = candidatosPool.length ? candidatosPool : idsGlobales(categoria);
    if (!candidatos.length) {
      return null;
    }
    const libres = candidatos.filter(function (id) {
      return usados.indexOf(id) === -1;
    });
    const lista = libres.length ? libres : candidatos;
    return lista[indice % lista.length];
  }

  function plantillaPara(fase, opciones) {
    const lista = PLANTILLAS[fase] || PLANTILLAS[1];
    const base = semilla(opciones.id + ":" + fase + ":" + (opciones.cantidad || 0));
    let indice = base % lista.length;
    if (opciones.jefeCercano && fase >= 2) {
      indice = (indice + 1) % lista.length;
    }
    return lista[indice].slice();
  }

  function ajustarCantidad(plantilla, cantidad) {
    if (!cantidad) {
      return plantilla;
    }
    const objetivo = limitar(cantidad, 1, 4);
    const resultado = plantilla.slice(0, objetivo);
    while (resultado.length < objetivo) {
      const ultimo = resultado[resultado.length - 1] || "comun";
      resultado.push(ultimo);
    }
    return resultado;
  }

  function perfilDe(base, categoria) {
    const perfil = {
      hp: 1,
      mp: 1,
      ataque: 1,
      defensa: 1,
      magia: 1,
      velocidad: 1,
    };
    if (categoria === "infrecuente") {
      perfil.hp *= 1.03;
      perfil.ataque *= 1.03;
      perfil.magia *= 1.03;
    } else if (categoria === "raro") {
      perfil.hp *= 1.08;
      perfil.ataque *= 1.07;
      perfil.defensa *= 1.06;
      perfil.magia *= 1.07;
    } else if (categoria === "jefe") {
      perfil.hp *= 1.2;
      perfil.ataque *= 1.1;
      perfil.defensa *= 1.08;
      perfil.magia *= 1.1;
    }
    if (base.tipoIA === "bruto") {
      perfil.hp *= 1.12;
      perfil.ataque *= 1.1;
      perfil.defensa *= 0.94;
      perfil.magia *= 0.8;
    } else if (base.tipoIA === "hechicero") {
      perfil.hp *= 0.95;
      perfil.ataque *= 0.92;
      perfil.magia *= 1.15;
    }
    if (Number(base.velocidad) >= 15) {
      perfil.velocidad *= 1.08;
    }
    if (Number(base.hpMax) >= 165 && Number(base.defensa) >= 13) {
      perfil.hp *= 1.08;
      perfil.defensa *= 1.1;
      perfil.ataque *= 0.96;
    }
    return perfil;
  }

  function habilidadesExtra(base, categoria, fase) {
    const extra = [];
    if (fase >= 4 && categoria === "raro") {
      if (base.tipoIA === "bruto") {
        extra.push("golpe-sismico");
      } else {
        extra.push("maldicion-arcana");
      }
    }
    if (fase >= 3 && categoria === "infrecuente" && base.tipoIA === "bruto") {
      extra.push("espinas-venenosas");
    }
    return extra.filter(function (id) {
      return (base.habilidades || []).indexOf(id) === -1;
    });
  }

  function construirEnemigo(id, categoria, opciones, indice) {
    const base = Juego.obtenerEnemigo(id);
    if (!base) {
      return null;
    }
    const fase = limitar(opciones.fase || 1, 1, 5);
    const nivelEquipo = limitar(opciones.nivelEquipo || 1, 1, 5);
    const factor =
      1 + (fase - 1) * 0.085 + (nivelEquipo - 1) * 0.035;
    const perfil = perfilDe(base, categoria);
    const habilidades = (base.habilidades || []).concat(
      habilidadesExtra(base, categoria, fase)
    );
    const posicion = POSICIONES[Math.min(indice, POSICIONES.length - 1)];
    return {
      id: base.id,
      nombre: base.nombre,
      nivel: Math.round(
        (base.nivel || 4) + (fase - 1) * 1.4 + (nivelEquipo - 1) * 0.8
      ),
      clase: base.clase,
      elemento: base.elemento,
      hpMax: Math.max(1, Math.round(base.hpMax * factor * perfil.hp)),
      mpMax: Math.max(0, Math.round((base.mpMax || 0) * factor * perfil.mp)),
      ataque: Math.max(1, Math.round(base.ataque * factor * perfil.ataque)),
      defensa: Math.max(0, Math.round(base.defensa * factor * perfil.defensa)),
      magia: base.magia
        ? Math.max(1, Math.round(base.magia * factor * perfil.magia))
        : base.magia,
      velocidad: Math.max(
        1,
        Math.round((base.velocidad || 8) * perfil.velocidad)
      ),
      sprite: base.sprite,
      ancho: Math.min(
        250,
        Math.round((base.ancho || 90) * (1 + (fase - 1) * 0.025))
      ),
      posicion: { x: posicion.x, bottom: posicion.bottom },
      tipoIA: base.tipoIA,
      habilidades: habilidades,
      recompensa: base.recompensa,
      descripcion: base.descripcion,
      rareza: base.rareza,
      fase: fase,
    };
  }

  function generar(opciones) {
    const datos = opciones || {};
    const faseBase = limitar(Number(datos.fase) || 1, 1, 5);
    const descanso = Number(datos.rachaDificil) >= 2;
    const fase = descanso ? Math.max(1, faseBase - 1) : faseBase;
    const plantilla = ajustarCantidad(
      plantillaPara(fase, datos),
      Number(datos.cantidad) || 0
    );
    const usados = [];
    const enemigos = [];
    plantilla.forEach(function (categoria, indice) {
      const id = elegirDeCategoria(categoria, datos.pool, indice, usados);
      if (!id) {
        return;
      }
      usados.push(id);
      const enemigo = construirEnemigo(id, categoria, {
        fase: fase,
        nivelEquipo: datos.nivelEquipo,
      }, indice);
      if (enemigo) {
        enemigos.push(enemigo);
      }
    });
    return enemigos;
  }

  function prepararJefeEncuentro(entrada, opciones) {
    const datos = opciones || {};
    const nivelEquipo = limitar(Number(datos.nivelEquipo) || 1, 1, 5);
    return (entrada || []).map(function (enemigoInicial) {
      const enemigo = copiarDescriptor(enemigoInicial);
      const esJefe =
        enemigo.rareza === "jefe" ||
        (CATEGORIAS.jefe || []).indexOf(enemigo.id) !== -1;
      if (esJefe) {
        enemigo.rareza = "jefe";
        enemigo.esJefe = true;
        enemigo.tipoIA = enemigo.tipoIA || "hechicero";
        enemigo.faseJefe = 1;
        enemigo.accionExtraPendiente = false;
        enemigo.hpMax = Math.max(
          1,
          Math.round(enemigo.hpMax * (1 + (nivelEquipo - 1) * 0.055))
        );
        enemigo.mpMax = Math.max(
          0,
          Math.round((enemigo.mpMax || 0) * (1 + (nivelEquipo - 1) * 0.04))
        );
        enemigo.fasesJefe = (FASES_JEFE[enemigo.id] || []).map(function (fase) {
          const nueva = Object.assign({}, fase);
          if (Array.isArray(fase.habilidades)) {
            nueva.habilidades = fase.habilidades.slice();
          }
          if (fase.escudo) {
            nueva.escudo = Object.assign({}, fase.escudo);
          }
          nueva.aplicada = false;
          return nueva;
        });
      } else {
        const escala = 1 + (nivelEquipo - 1) * 0.035;
        enemigo.hpMax = Math.max(1, Math.round(enemigo.hpMax * escala));
        enemigo.ataque = Math.max(1, Math.round(enemigo.ataque * escala));
        enemigo.defensa = Math.max(0, Math.round(enemigo.defensa * escala));
        if (enemigo.magia) {
          enemigo.magia = Math.max(1, Math.round(enemigo.magia * escala));
        }
      }
      return enemigo;
    });
  }

  function aplicarFasesJefe(unidad) {
    const aplicadas = [];
    if (!unidad || !Array.isArray(unidad.fasesJefe) || !unidad.hpMax) {
      return aplicadas;
    }
    const proporcion = unidad.hp / unidad.hpMax;
    unidad.fasesJefe.forEach(function (fase) {
      if (fase.aplicada || proporcion > fase.umbral) {
        return;
      }
      fase.aplicada = true;
      unidad.faseJefe = Math.max(unidad.faseJefe || 1, aplicadas.length + 2);
      unidad.ataque = Math.max(1, Math.round(unidad.ataque * (fase.ataque || 1)));
      unidad.defensa = Math.max(0, Math.round(unidad.defensa * (fase.defensa || 1)));
      if (unidad.magia) {
        unidad.magia = Math.max(1, Math.round(unidad.magia * (fase.magia || 1)));
      }
      (fase.habilidades || []).forEach(function (id) {
        if (unidad.habilidades.indexOf(id) === -1) {
          unidad.habilidades.push(id);
        }
      });
      aplicadas.push(fase);
    });
    return aplicadas;
  }

  function pesoRecompensa(enemigo) {
    const rareza = enemigo && enemigo.rareza
      ? normalizarRareza(enemigo.rareza)
      : "comun";
    if (rareza === "jefe") {
      return 6;
    }
    if (rareza === "raro") {
      return 3;
    }
    if (rareza === "infrecuente") {
      return 1.6;
    }
    return 1;
  }

  function recompensaEncuentro(enemigos, opciones) {
    const lista = Array.isArray(enemigos) ? enemigos : [];
    const datos = opciones || {};
    const fase = limitar(Number(datos.fase) || 1, 1, 5);
    const nivelEquipo = limitar(Number(datos.nivelEquipo) || 1, 1, 5);
    const esJefe =
      Boolean(datos.esJefe) ||
      lista.some(function (enemigo) {
        return enemigo && (enemigo.rareza === "jefe" || enemigo.esJefe);
      });
    const peso = lista.reduce(function (total, enemigo) {
      return total + pesoRecompensa(enemigo);
    }, 0);
    const base = 28 + fase * 16;
    const bruto = esJefe
      ? base * Math.max(1, peso) * 0.2 + 40
      : base * Math.max(1, peso) * 0.28 + 18;
    const diferencia = fase - nivelEquipo;
    let ajuste = 1;
    if (diferencia <= -2) {
      ajuste = 0.4;
    } else if (diferencia === -1) {
      ajuste = 0.7;
    } else if (diferencia >= 1) {
      ajuste = 1.12;
    }
    return {
      experiencia: Math.max(1, Math.round(bruto * ajuste)),
      oro: Math.max(1, Math.round(
        (esJefe ? 34 + fase * 18 : 10 + fase * 6) * ajuste
      )),
      fase: fase,
      esJefe: esJefe,
    };
  }

  function tieneEfecto(unidad, tipo) {
    return Boolean(unidad && unidad.efectos && unidad.efectos[tipo]);
  }

  function objetivoMasDebil(lista) {
    const vivos = (lista || []).filter(function (unidad) {
      return unidad && unidad.vivo && unidad.hp > 0;
    });
    if (!vivos.length) {
      return null;
    }
    return vivos.slice().sort(function (a, b) {
      const proporcionA = a.hp / Math.max(1, a.hpMax);
      const proporcionB = b.hp / Math.max(1, b.hpMax);
      if (proporcionA === proporcionB) {
        return a.hp - b.hp;
      }
      return proporcionA - proporcionB;
    })[0];
  }

  function objetivoDeHechizo(enemigo, hechizo, heroes, aliados) {
    if (hechizo.objetivo === "yo") {
      return enemigo;
    }
    if (hechizo.objetivo === "aliado") {
      return objetivoMasDebil(aliados) || enemigo;
    }
    if (hechizo.objetivo === "todos-enemigos") {
      return null;
    }
    return objetivoMasDebil(heroes);
  }

  function puntuarHechizo(enemigo, hechizo, objetivo, heroes, aliados) {
    let puntuacion = 10;
    if (hechizo.tipo === "curacion") {
      const ratio = objetivo ? objetivo.hp / Math.max(1, objetivo.hpMax) : 1;
      puntuacion = ratio < 0.75 ? 78 + (1 - ratio) * 65 : 0;
    } else if (hechizo.tipo === "escudo") {
      puntuacion = !tieneEfecto(objetivo, "escudo") ? 54 : 0;
    } else if (hechizo.tipo === "buff") {
      puntuacion = !tieneEfecto(objetivo, hechizo.estado || "furia") ? 48 : 0;
    } else if (hechizo.tipo === "estado") {
      puntuacion = !tieneEfecto(objetivo, hechizo.estado) ? 56 : 0;
      if (hechizo.estado === "aturdimiento") {
        puntuacion += 10;
      }
    } else if (hechizo.tipo === "danio") {
      if (hechizo.objetivo === "todos-enemigos") {
        puntuacion = 35 + heroes.length * 17 + (hechizo.estado ? 12 : 0);
      } else {
        puntuacion =
          24 +
          (hechizo.poder || 0) * 0.85 +
          (hechizo.drenaje ? 10 : 0) +
          (hechizo.estado ? 8 : 0);
      }
    } else {
      puntuacion = 30;
    }
    if (hechizo.drenaje && enemigo.hp < enemigo.hpMax * 0.6) {
      puntuacion += 16;
    }
    if (enemigo.faseJefe >= 2) {
      puntuacion += 6;
    }
    if (aliados.length > 1 && hechizo.tipo === "curacion") {
      puntuacion += 6;
    }
    return puntuacion + Math.random() * 5;
  }

  function elegirHechizo(enemigo, heroes, aliados) {
    const hechizos = (enemigo.habilidades || [])
      .map(function (id) {
        return Juego.obtenerHabilidadEnemiga(id);
      })
      .filter(function (habilidad) {
        return habilidad && habilidad.elemento !== "fisico";
      });
    if (!hechizos.length) {
      return null;
    }
    const opciones = hechizos.map(function (hechizo) {
      const objetivo = objetivoDeHechizo(enemigo, hechizo, heroes, aliados);
      return {
        hechizo: hechizo,
        objetivo: objetivo,
        puntuacion: puntuarHechizo(enemigo, hechizo, objetivo, heroes, aliados),
      };
    }).filter(function (opcion) {
      return opcion.puntuacion > 0;
    });
    if (!opciones.length) {
      return null;
    }
    opciones.sort(function (a, b) {
      return b.puntuacion - a.puntuacion;
    });
    return opciones[0];
  }

  function elegirFisica(enemigo, heroes) {
    const fisicas = (enemigo.habilidades || [])
      .map(function (id) {
        return Juego.obtenerHabilidadEnemiga(id);
      })
      .filter(function (habilidad) {
        return habilidad && habilidad.elemento === "fisico";
      });
    const objetivo = objetivoMasDebil(heroes);
    if (!fisicas.length) {
      return {
        tipo: "fisico",
        habilidad: { nombre: "ataque directo", poder: 0 },
        objetivo: objetivo,
      };
    }
    fisicas.sort(function (a, b) {
      const valorA = (a.poder || 0) + (a.estado ? 9 : 0);
      const valorB = (b.poder || 0) + (b.estado ? 9 : 0);
      return valorB - valorA;
    });
    return {
      tipo: "fisico",
      habilidad: fisicas[0],
      objetivo: objetivo,
    };
  }

  function elegirAccionEnemiga(enemigo, heroes, aliados) {
    if (!enemigo) {
      return null;
    }
    const heroesVivos = (heroes || []).filter(function (unidad) {
      return unidad && unidad.vivo && unidad.hp > 0;
    });
    const aliadosVivos = (aliados || []).filter(function (unidad) {
      return unidad && unidad.vivo && unidad.hp > 0;
    });
    if (!heroesVivos.length) {
      return null;
    }
    const silenciado = tieneEfecto(enemigo, "silencio");
    const hechizos = (enemigo.habilidades || []).some(function (id) {
      const habilidad = Juego.obtenerHabilidadEnemiga(id);
      return habilidad && habilidad.elemento !== "fisico";
    });
    const puedeLanzar =
      hechizos &&
      !silenciado &&
      enemigo.mp >= 8 &&
      (enemigo.esJefe || enemigo.tipoIA === "hechicero" || enemigo.faseJefe > 1);
    if (puedeLanzar) {
      const eleccion = elegirHechizo(enemigo, heroesVivos, aliadosVivos);
      if (eleccion) {
        return {
          tipo: "hechizo",
          habilidad: eleccion.hechizo,
          objetivo: eleccion.objetivo,
        };
      }
    }
    return elegirFisica(enemigo, heroesVivos);
  }

  Juego.Encuentros = {
    categorias: CATEGORIAS,
    generar: generar,
    prepararJefeEncuentro: prepararJefeEncuentro,
    aplicarFasesJefe: aplicarFasesJefe,
    recompensaEncuentro: recompensaEncuentro,
    elegirAccionEnemiga: elegirAccionEnemiga,
    objetivoMasDebil: objetivoMasDebil,
  };
})();
