/* ==========================================================================
   ARRANQUE DEL JUEGO
   Escalado del escenario 1024 × 768, navegación entre pantallas, ayuda y
   audio procedural. No contiene lógica de combate: solo conecta la interfaz.
   ========================================================================== */

(function () {
  "use strict";

  window.Juego = window.Juego || {};

  function $(id) {
    return document.getElementById(id);
  }

  let enBatalla = false;
  let enMapa = false;
  let iniciando = false;
  let combateActual = null;

  const EQUIPO_FIJO = (Juego.obtenerEquipoFijo && Juego.obtenerEquipoFijo()) || [
    "erhnam-djinn",
    "balance",
    "ancestral-recall",
    "demonic-tutor",
  ];

  const ELEMENTOS = [
    { clave: "NEGRO", nombre: "PANTANO", icono: "pantano", color: "#b777ff", glow: "rgba(183, 119, 255, 0.36)" },
    { clave: "AZUL", nombre: "ISLA", icono: "isla", color: "#6fb5ff", glow: "rgba(111, 181, 255, 0.36)" },
    { clave: "ROJO", nombre: "MONTAÑA", icono: "montana", color: "#ff7448", glow: "rgba(255, 99, 47, 0.34)" },
    { clave: "BLANCO", nombre: "LLANURA", icono: "llanura", color: "#ffe28a", glow: "rgba(255, 224, 138, 0.3)" },
    { clave: "VERDE", nombre: "BOSQUE", icono: "bosque", color: "#8ee06e", glow: "rgba(142, 224, 110, 0.34)" },
  ];
  let seleccionEquipo = EQUIPO_FIJO.slice();
  let colorEquipo = "NEGRO";

  /* ------------------------------------------------------------------ */
  /* ESCALADO DEL ESCENARIO                                             */
  /* ------------------------------------------------------------------ */

  function ajustarEscala() {
    const esTactil =
      window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
    const anchoPantalla = screen.width || window.innerWidth;
    const altoPantalla = screen.height || window.innerHeight;
    const horizontal =
      (screen.orientation && screen.orientation.type.indexOf("landscape") === 0) ||
      Math.abs(window.orientation || 0) === 90 ||
      window.innerWidth > window.innerHeight;
    const ancho = esTactil && horizontal
      ? Math.max(anchoPantalla, altoPantalla)
      : esTactil
        ? Math.min(anchoPantalla, altoPantalla)
        : window.innerWidth;
    const alto = esTactil && horizontal
      ? Math.min(anchoPantalla, altoPantalla)
      : esTactil
        ? Math.max(anchoPantalla, altoPantalla)
        : window.innerHeight;
    const vertical = esTactil && !horizontal;
    const escala = vertical ? ancho / 1024 : Math.min(ancho / 1024, alto / 768);
    const anchoLogico = vertical ? 1024 : Math.max(1024, Math.round(ancho / escala));
    const altoLogico = vertical ? Math.max(768, Math.round(alto / escala)) : 768;
    document.documentElement.style.setProperty("--game-scale", String(escala));
    document.documentElement.style.setProperty("--stage-ancho", `${anchoLogico}px`);
    document.documentElement.style.setProperty("--stage-alto", `${altoLogico}px`);
    document.documentElement.style.setProperty("--vv-ancho", `${ancho}px`);
    document.documentElement.style.setProperty("--vv-alto", `${alto}px`);
    document.documentElement.classList.toggle("es-tactil", esTactil);
    document.documentElement.classList.toggle("es-vertical", vertical || (!esTactil && alto > ancho));
  }

  /* ------------------------------------------------------------------ */
  /* AUDIO PROCEDURAL (Web Audio API)                                   */
  /* ------------------------------------------------------------------ */

  function crearAudio() {
    let contexto = null;
    let activo = true;
    let temaMusica = "menu";
    let pistaActual = null;

    const PISTAS = {
      menu: { src: "musica/menu.wav", volumen: 0.3 },
      mazmorra: { src: "musica/mazmorra.wav", volumen: 0.24 },
      batalla: { src: "musica/combate.wav", volumen: 0.2 },
      victoria: { src: "musica/victoria.wav", volumen: 0.28, loop: false },
    };

    function obtenerPista(tema) {
      const def = PISTAS[tema] || PISTAS.menu;
      if (pistaActual && pistaActual.dataset.tema === tema) return pistaActual;
      if (pistaActual) {
        pistaActual.pause();
        pistaActual.currentTime = 0;
      }
      const audio = new window.Audio(def.src);
      audio.loop = def.loop !== false;
      audio.preload = "auto";
      audio.volume = def.volumen;
      audio.dataset.tema = tema;
      pistaActual = audio;
      return pistaActual;
    }

    function detenerMusica() {
      if (pistaActual) {
        pistaActual.pause();
        pistaActual.currentTime = 0;
      }
    }

    function arrancarMusica() {
      if (!activo || !temaMusica) return;
      const audio = obtenerPista(temaMusica);
      audio.volume = (PISTAS[temaMusica] || PISTAS.menu).volumen;
      const p = audio.play();
      if (p && p.catch) p.catch(function () {});
    }

    function iniciarMusica(tema) {
      const siguiente = tema || "menu";
      if (temaMusica === siguiente && pistaActual && !pistaActual.paused) return;
      temaMusica = siguiente;
      if (activo) arrancarMusica();
    }

    /* Evita crear el contexto hasta que exista una interacción real del usuario. */
    function hayActivacion() {
      const activacion = navigator.userActivation;
      if (!activacion || typeof activacion.hasBeenActive !== "boolean") {
        return true;
      }
      return activacion.hasBeenActive;
    }

    function asegurarContexto() {
      if (!contexto) {
        if (!hayActivacion()) {
          return null;
        }
        const Constructor = window.AudioContext || window.webkitAudioContext;
        if (!Constructor) {
          return null;
        }
        contexto = new Constructor();
      }
      if (contexto.state === "suspended") {
        contexto.resume();
      }
      return contexto;
    }

    function desbloquear() {
      if (activo && temaMusica) arrancarMusica();
      const audio = asegurarContexto();
      if (audio && audio.state === "suspended") audio.resume();
    }

    function nota(frecuencia, duracion, tipo, volumen, deslizamiento, retraso) {
      const audio = asegurarContexto();
      if (!audio) {
        return;
      }
      const inicio = audio.currentTime + (retraso || 0);
      const oscilador = audio.createOscillator();
      const ganancia = audio.createGain();

      oscilador.type = tipo || "square";
      oscilador.frequency.setValueAtTime(frecuencia, inicio);
      if (deslizamiento) {
        oscilador.frequency.exponentialRampToValueAtTime(
          Math.max(30, deslizamiento),
          inicio + duracion
        );
      }

      const volumenFinal = volumen || 0.04;
      ganancia.gain.setValueAtTime(0.0001, inicio);
      ganancia.gain.exponentialRampToValueAtTime(volumenFinal, inicio + 0.012);
      ganancia.gain.exponentialRampToValueAtTime(0.0001, inicio + duracion);

      oscilador.connect(ganancia);
      ganancia.connect(audio.destination);
      oscilador.start(inicio);
      oscilador.stop(inicio + duracion + 0.03);
    }

    function ruido(duracion, volumen, corte) {
      const audio = asegurarContexto();
      if (!audio) return;
      const muestras = Math.floor(audio.sampleRate * duracion);
      const buffer = audio.createBuffer(1, muestras, audio.sampleRate);
      const datos = buffer.getChannelData(0);
      for (let i = 0; i < muestras; i += 1) datos[i] = (Math.random() * 2 - 1) * (1 - i / muestras);
      const fuente = audio.createBufferSource();
      fuente.buffer = buffer;
      const filtro = audio.createBiquadFilter();
      filtro.type = "lowpass";
      filtro.frequency.value = corte || 1200;
      const ganancia = audio.createGain();
      ganancia.gain.value = volumen || 0.05;
      fuente.connect(filtro);
      filtro.connect(ganancia);
      ganancia.connect(audio.destination);
      fuente.start();
    }

    function arpegio(notas, tipo) {
      notas.forEach(function (frecuencia, indice) {
        nota(frecuencia, 0.18, tipo || "triangle", 0.035, null, indice * 0.09);
      });
    }

    const efectos = {
      click: function () {
        nota(520, 0.05, "square", 0.02);
      },
      seleccion: function () {
        nota(680, 0.07, "square", 0.025);
      },
      enemigo: function () {
        nota(180, 0.12, "sawtooth", 0.03, 95);
      },
      danio: function () {
        ruido(0.14, 0.06, 1000);
        nota(160, 0.12, "sawtooth", 0.04, 70);
      },
      critico: function () {
        ruido(0.2, 0.08, 1600);
        nota(320, 0.18, "sawtooth", 0.05, 90);
      },
      curacion: function () {
        arpegio([523, 659, 784], "sine");
      },
      magia: function () {
        nota(240, 0.22, "sine", 0.04, 900);
        nota(700, 0.18, "triangle", 0.03, 1400, 0.05);
      },
      paso: function () {
        ruido(0.055, 0.016, 480);
        nota(88, 0.055, "triangle", 0.012, 60);
      },
      espada: function () {
        ruido(0.17, 0.042, 2400);
        nota(420, 0.13, "sawtooth", 0.022, 120);
      },
      espadazo: function () {
        ruido(0.13, 0.03, 3200);
        nota(720, 0.09, "triangle", 0.012, 260);
      },
      fuego: function () {
        ruido(0.4, 0.055, 850);
        nota(150, 0.34, "sawtooth", 0.042, 52);
        nota(340, 0.2, "triangle", 0.022, 90, 0.06);
      },
      arcano: function () {
        nota(320, 0.22, "sine", 0.032, 1100);
        nota(880, 0.2, "triangle", 0.022, 1600, 0.06);
        nota(1320, 0.16, "sine", 0.016, 2200, 0.12);
      },
      oscuridad: function () {
        nota(110, 0.38, "sawtooth", 0.046, 38);
        nota(220, 0.3, "sine", 0.024, 70, 0.06);
        ruido(0.3, 0.028, 700);
      },
      luz: function () {
        arpegio([659, 831, 988, 1319], "sine");
      },
      encuentro: function () {
        nota(98, 0.5, "sawtooth", 0.05, 46);
        nota(147, 0.42, "triangle", 0.032, 70, 0.12);
        ruido(0.5, 0.045, 900);
      },
      puerta: function () {
        ruido(0.32, 0.05, 520);
        nota(74, 0.32, "triangle", 0.035, 42);
      },
      contrahechizo: function () {
        nota(1200, 0.16, "triangle", 0.05, 320);
        nota(920, 0.22, "sine", 0.04, 1500, 0.05);
        ruido(0.24, 0.035, 5000);
      },
      muerte: function () {
        nota(180, 0.5, "sawtooth", 0.05, 40);
        ruido(0.4, 0.05, 600);
      },
      victoria: function () {
        arpegio([392, 523, 659, 784, 1047, 784, 1047], "triangle");
        nota(523, 0.5, "sine", 0.02, null, 0.62);
        nota(784, 0.5, "sine", 0.018, null, 0.62);
        nota(1047, 0.7, "triangle", 0.02, null, 0.62);
      },
      tesoro: function () {
        arpegio([784, 988, 1319], "sine");
      },
      golpe: function () {
        ruido(0.18, 0.06, 900);
        nota(120, 0.16, "sawtooth", 0.04, 60);
      },
      derrota: function () {
        arpegio([392, 330, 262, 196], "sawtooth");
      },
      defend: function () {
        nota(200, 0.08, "square", 0.03);
      },
    };

    function reproducir(nombre) {
      if (!activo) {
        return;
      }
      const audio = asegurarContexto();
      if (!audio) {
        return;
      }
      const efecto = efectos[nombre] || efectos.click;
      try {
        efecto();
      } catch (error) {
        console.warn("No se pudo reproducir el efecto de sonido:", error);
      }
    }

    function actualizarBotones() {
      document.querySelectorAll(".js-audio-on use").forEach(function (uso) {
        uso.setAttribute("href", activo ? "#icon-sound" : "#icon-sound-off");
      });
      document.querySelectorAll(".js-audio-label").forEach(function (etiqueta) {
        etiqueta.textContent = activo ? "SONIDO ACTIVADO" : "SONIDO SILENCIADO";
      });
      document.querySelectorAll("#btn-audio-start, #btn-audio-battle, #btn-audio-map").forEach(function (boton) {
        const texto = activo ? "Silenciar sonido" : "Activar sonido";
        boton.setAttribute("aria-label", texto);
        boton.setAttribute("title", texto);
      });
    }

    function alternar() {
      activo = !activo;
      actualizarBotones();
      if (activo) {
        if (contexto && contexto.state === "suspended") contexto.resume();
        arrancarMusica();
        reproducir("seleccion");
      } else {
        detenerMusica();
      }
      return activo;
    }

    return {
      reproducir: reproducir,
      alternar: alternar,
      actualizarBotones: actualizarBotones,
      desbloquear: desbloquear,
      iniciarMusica: iniciarMusica,
      detenerMusica: detenerMusica,
      temaActual: function () {
        return temaMusica;
      },
    };
  }

  const Audio = crearAudio();
  Juego.Audio = Audio;

  /* ------------------------------------------------------------------ */
  /* PANTALLAS Y CARGADOR                                               */
  /* ------------------------------------------------------------------ */

  function mostrarLoader(texto) {
    const cargador = $("screen-loader");
    const etiqueta = $("loader-text");
    if (etiqueta && texto) {
      etiqueta.textContent = texto;
    }
    if (cargador) {
      cargador.classList.remove("is-hidden");
    }
  }

  function ocultarLoader() {
    const cargador = $("screen-loader");
    if (cargador) {
      cargador.classList.add("is-hidden");
    }
  }

  function abrirAyuda() {
    const ayuda = $("help-modal");
    if (ayuda) {
      ayuda.classList.remove("is-hidden");
      Audio.reproducir("seleccion");
    }
  }

  function cerrarAyuda() {
    const ayuda = $("help-modal");
    if (ayuda) {
      ayuda.classList.add("is-hidden");
    }
  }

  function ayudaAbierta() {
    const ayuda = $("help-modal");
    return Boolean(ayuda && !ayuda.classList.contains("is-hidden"));
  }

  function abrirPrologo() {
    const prologo = $("prologue-modal");
    if (!prologo) {
      nuevaPartida(EQUIPO_FIJO.slice());
      return;
    }
    prologo.classList.remove("is-hidden");
    try { Audio.reproducir("seleccion"); } catch (e) {}
    try { if (Audio.iniciarMusica) Audio.iniciarMusica("menu"); } catch (e) {}
  }

  function cerrarPrologo() {
    const prologo = $("prologue-modal");
    if (prologo) prologo.classList.add("is-hidden");
    if (Audio.iniciarMusica) Audio.iniciarMusica("menu");
  }

  function prologoAbierto() {
    const prologo = $("prologue-modal");
    return Boolean(prologo && !prologo.classList.contains("is-hidden"));
  }

  function aviso(texto, tono) {
    if (Juego.Interfaz && typeof Juego.Interfaz.mostrarToast === "function") {
      Juego.Interfaz.mostrarToast(texto, tono);
    }
  }

  /* Equipo fijo: los cuatro personajes de img/personajes. */

  /* ------------------------------------------------------------------ */
  /* FLUJO DE PANTALLAS                                                 */
  /* ------------------------------------------------------------------ */

  function escapar(texto) {
    return String(texto == null ? "" : texto)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function prepararContinuar() {
    const boton = $("btn-continuar");
    const nota = $("continue-note");
    const disponible = Boolean(
      Juego.Exploracion && Juego.Exploracion.disponible()
    );
    if (boton) {
      boton.disabled = !disponible;
    }
    if (nota) {
      nota.textContent = disponible ? "PARTIDA GUARDADA" : "SIN PARTIDA";
    }
  }

  function actualizarCabeceraBatalla(nodo) {
    const ubicacion = $("battle-location");
    if (ubicacion && nodo) {
      ubicacion.innerHTML =
        escapar(nodo.nombre.toUpperCase()) + " <span>· " + escapar(nodo.piso) + "</span>";
    }
  }

  function mostrarMapa(opciones) {
    const config = opciones || {};
    const inicio = $("start-screen");
    const batalla = $("battle-screen");
    if (inicio) {
      inicio.classList.add("is-hidden");
    }
    if (batalla) {
      batalla.classList.add("is-hidden");
    }
    enBatalla = false;
    enMapa = true;
    if (config.reiniciarPosicion && Juego.Mapa) {
      Juego.Mapa.reiniciarPosicion();
    }
    if (Juego.Mapa) {
      Juego.Mapa.mostrar({ llegadaTorbellino: Boolean(config.llegadaTorbellino) });
    }
    if (Juego.Audio && Juego.Audio.iniciarMusica) {
      Juego.Audio.iniciarMusica("mazmorra");
    }
    prepararContinuar();
  }

  function nuevaPartida(equipoElegido) {
    if (iniciando || enBatalla) {
      return;
    }
    iniciando = true;
    Audio.reproducir("seleccion");
    mostrarLoader("ABRIENDO LOS LABERINTOS...");

    window.setTimeout(function () {
      const estado = Juego.Exploracion.nuevaPartida(equipoElegido);
      seleccionEquipo = (estado.equipoSeleccionado || seleccionEquipo).slice();
      combateActual = null;
      mostrarMapa({ reiniciarPosicion: true, llegadaTorbellino: true });
      ocultarLoader();
      iniciando = false;
      Audio.reproducir("puerta");
      aviso("Cuatro aliados. Cinco laberintos. Una única salida.", "magic");
    }, 780);
  }

  function continuarPartida() {
    if (iniciando || enBatalla || !Juego.Exploracion.disponible()) {
      return;
    }
    iniciando = true;
    Audio.reproducir("seleccion");
    mostrarLoader("RECUPERANDO EL SENDERO...");

  window.setTimeout(function () {
    combateActual = null;
    mostrarMapa();
    const estado = Juego.Exploracion.obtenerEstado();
    if (estado.posicionMapa && Juego.Mapa && Juego.Mapa.establecerPosicion) {
      Juego.Mapa.establecerPosicion(estado.posicionMapa);
    }
    ocultarLoader();
    iniciando = false;
    aviso("El \u00E9ter recuerda vuestros pasos.", "magic");
  }, 620);
  }

  function fondoBatalla(salida) {
    var region = (salida && (salida.regionId || (salida.encuentro && salida.encuentro.regionId))) || "";
    if (!region && salida && salida.nodo && salida.nodo.id) {
      var mapa = {
        "foso-esmeralda": "verde",
        "camara-perla": "blanco",
        "cripta-zafiro": "azul",
        "forja-rubi": "rojo",
        "abismo-azabache": "negro"
      };
      region = mapa[salida.nodo.id] || "";
    }
    if (!region) {
      region = "negro";
    }
    var jefe = Boolean(salida && salida.tipo === "jefe");
    return "img/escenarios/" + (jefe ? "jefe-" : "combate-") + region + ".png";
  }

  function aplicarFondoBatalla(salida) {
    var fondo = document.querySelector(".scene-bg");
    if (fondo) {
      fondo.style.backgroundImage = 'url("' + fondoBatalla(salida) + '")';
    }
  }

  function entrarCombate(salida) {
    if (!salida || !salida.nodo || !salida.nodo.enemigos.length) {
      aviso("Ese nodo no contiene un encuentro válido.", "danger");
      return;
    }
    if (Juego.Mapa) {
      Juego.Mapa.ocultar();
    }
    const mapa = $("map-screen");
    const batalla = $("battle-screen");
    if (mapa) {
      mapa.classList.add("is-hidden");
    }
    if (batalla) {
      batalla.classList.remove("is-hidden");
    }
    enMapa = false;
    enBatalla = true;
    combateActual = salida;
    actualizarCabeceraBatalla(salida.nodo);
    aplicarFondoBatalla(salida);

    Juego.Combate.iniciar(salida.idsHeroes, salida.enemigos, salida.config);
    if (Juego.Audio && Juego.Audio.iniciarMusica) {
      Juego.Audio.iniciarMusica("batalla");
    }
    Audio.reproducir("puerta");
    aviso(
      salida.nodo.nombre + " · " + salida.enemigos.length + " criaturas",
      "danger"
    );
  }

  function volverAlMapa() {
    if (Juego.Interfaz && typeof Juego.Interfaz.alSalirDeBatalla === "function") {
      Juego.Interfaz.alSalirDeBatalla();
    }
    const batalla = $("battle-screen");
    if (batalla) {
      batalla.classList.add("is-hidden");
    }
    mostrarMapa();
    Audio.reproducir("seleccion");
  }

  function volverAlMenu() {
    if (Juego.Interfaz && typeof Juego.Interfaz.alSalirDeBatalla === "function") {
      Juego.Interfaz.alSalirDeBatalla();
    }
    if (Juego.Mapa) {
      Juego.Mapa.ocultar();
    }
    cerrarAyuda();
    const inicio = $("start-screen");
    const batalla = $("battle-screen");
    if (batalla) {
      batalla.classList.add("is-hidden");
    }
    if (inicio) {
      inicio.classList.remove("is-hidden");
    }
    enBatalla = false;
    enMapa = false;
    combateActual = null;
    seleccionEquipo = EQUIPO_FIJO.slice();
    if (Juego.Audio && Juego.Audio.iniciarMusica) {
      Juego.Audio.iniciarMusica("menu");
    }
    prepararContinuar();
    Audio.reproducir("click");
  }

  function reintentar() {
    if (!Juego.Combate.obtenerEstado().iniciado) {
      return;
    }
    if (Juego.Interfaz && typeof Juego.Interfaz.alSalirDeBatalla === "function") {
      Juego.Interfaz.alSalirDeBatalla();
    }
    Audio.reproducir("seleccion");
    Juego.Combate.reiniciar();
    if (Juego.Audio && Juego.Audio.iniciarMusica) {
      Juego.Audio.iniciarMusica("batalla");
    }
    aviso("El éter se recompone. Nueva oportunidad.", "magic");
  }

  function alTerminarCombate(resultado) {
    if (!resultado) {
      return;
    }
    const recompensa = $("result-reward");
    const contexto = combateActual;
    if (Juego.Audio && Juego.Audio.detenerMusica) {
      Juego.Audio.detenerMusica();
    }
    if (resultado.victoria) {
      Audio.iniciarMusica("victoria");
      const resumen = Juego.Exploracion.registrarVictoria(
        Juego.Combate.obtenerEstado(),
        contexto
      );
      if (contexto && contexto.tipo === "aleatorio" && Juego.Mapa) {
        Juego.Mapa.resolverCombate(true);
      }
      if (recompensa && resumen) {
        const partes = [];
        if (resumen.tipo === "aleatorio") {
          partes.push("EMBOSCADA SUPERADA");
        }
        if (resumen.moxGanado && resumen.mox) {
          partes.push("MOX " + resumen.mox.nombre.replace(/^Mox\s+/i, "").toUpperCase() + " CONSEGUIDO");
        }
        (resumen.objetosGanados || []).forEach(function (entrada) {
          const objeto = typeof Juego.obtenerObjeto === "function"
            ? Juego.obtenerObjeto(entrada.id)
            : null;
          const nombre = (objeto ? objeto.nombre : entrada.id).toUpperCase();
          partes.push(
            "+" + (entrada.cantidad || 1) + " " + (nombre || "OBJETO")
          );
        });
        if (resumen.experienciaGanada) {
          partes.push("+" + resumen.experienciaGanada + " XP");
        }
        if (resumen.oroGanado) {
          partes.push("+" + resumen.oroGanado + " ORO");
        }
        if (resumen.subioNivel) {
          partes.push("NIVEL " + resumen.nivelEquipo + " DEL EQUIPO");
        }
        if (resumen.desbloqueadas && resumen.desbloqueadas.length) {
          const nombres = resumen.desbloqueadas.slice(0, 2).map(function (datos) {
            return datos.nombre.toUpperCase();
          });
          const extra = resumen.desbloqueadas.length > 2
            ? " +" + (resumen.desbloqueadas.length - 2)
            : "";
          partes.push("DESBLOQUEADO: " + nombres.join(" / ") + extra);
        }

        if (resumen.tipo === "aleatorio") {
          recompensa.textContent = partes.join(" · ");
        } else {
          recompensa.textContent = partes.length
            ? "RECOMPENSA · " + partes.join(" · ")
            : "MOX YA RECLAMADO";
          if (resumen.siguiente) {
            recompensa.textContent += " · SIGUIENTE: NIVEL " +
              resumen.siguiente.nivel + " · " + resumen.siguiente.nombre.toUpperCase();
          }
          if (resumen.escapeAbierto) {
            recompensa.textContent += " · LOS CINCO MOXES BRILLAN · ESCAPE ABIERTO";
          }
        }
        recompensa.classList.remove("is-hidden");
      }
      prepararContinuar();
    } else {
      Juego.Exploracion.registrarDerrota();
      if (recompensa) {
        recompensa.textContent = "EL PROGRESO DEL EQUIPO SE CONSERVA";
        recompensa.classList.remove("is-hidden");
      }
    }
  }

  /* ------------------------------------------------------------------ */
  /* EVENTOS DE INTERFAZ                                                */
  /* ------------------------------------------------------------------ */

  function moverAyudaAlEscenario() {
    const ayuda = $("help-modal");
    const escenario = $("stage");
    if (ayuda && escenario && ayuda.parentElement !== escenario) {
      escenario.appendChild(ayuda);
    }
  }

  function conectarEventos() {
    document.querySelectorAll(".main-menu [data-accion]").forEach(function (boton) {
      boton.addEventListener("click", function () {
        if (boton.disabled) {
          return;
        }
        const accion = boton.dataset.accion;
        try {
          if (accion === "nueva") {
            abrirPrologo();
          } else if (accion === "continuar") {
            continuarPartida();
          } else if (accion === "ayuda") {
            abrirAyuda();
          }
        } catch (e) {
          console.error("Error accion menu:", e);
          alert("Error: " + (e && e.message ? e.message : e));
        }
      });
    });

    const mapaAcciones = $("btn-map-actions");
    const mapaAccionesMenu = $("map-actions-menu");
    const cerrarMapaAcciones = function () {
      if (mapaAccionesMenu) {
        mapaAccionesMenu.classList.add("is-hidden");
      }
      if (mapaAcciones) {
        mapaAcciones.setAttribute("aria-expanded", "false");
      }
    };
    if (mapaAcciones && mapaAccionesMenu) {
      mapaAcciones.addEventListener("click", function (evento) {
        evento.stopPropagation();
        const abierto = !mapaAccionesMenu.classList.contains("is-hidden");
        mapaAccionesMenu.classList.toggle("is-hidden", abierto);
        mapaAcciones.setAttribute("aria-expanded", String(!abierto));
        Audio.reproducir("click");
      });
      document.addEventListener("click", function (evento) {
        if (
          mapaAccionesMenu.classList.contains("is-hidden") ||
          mapaAcciones.contains(evento.target) ||
          mapaAccionesMenu.contains(evento.target)
        ) {
          return;
        }
        cerrarMapaAcciones();
      });
      document.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") {
          cerrarMapaAcciones();
        }
      });
    }

    const guardarMapa = $("btn-map-save");
    if (guardarMapa) {
      guardarMapa.addEventListener("click", function () {
        cerrarMapaAcciones();
        const guardado = Boolean(
          Juego.Exploracion && Juego.Exploracion.guardar && Juego.Exploracion.guardar()
        );
        aviso(
          guardado ? "Progreso guardado. Puedes continuar desde aquí." : "No se pudo guardar el progreso.",
          guardado ? "magic" : "danger"
        );
        Audio.reproducir(guardado ? "seleccion" : "click");
      });
    }

    const mapaPrincipal = $("btn-map-main-menu");
    if (mapaPrincipal) {
      mapaPrincipal.addEventListener("click", function () {
        cerrarMapaAcciones();
        volverAlMenu();
      });
    }

    const btnPrologo = $("btn-prologue-start");
    if (btnPrologo) {
      btnPrologo.addEventListener("click", function () {
        try {
          const prologo = $("prologue-modal");
          if (prologo) prologo.classList.add("is-hidden");
          nuevaPartida(EQUIPO_FIJO.slice());
        } catch (e) {
          console.error("Error iniciar:", e);
          alert("Error: " + (e && e.message ? e.message : e));
        }
      });
    }

    const prologo = $("prologue-modal");
    if (prologo) {
      prologo.addEventListener("click", function (evento) {
        if (evento.target === prologo) cerrarPrologo();
      });
    }

    const ayudaBattle = $("btn-help-battle");
    if (ayudaBattle) {
      ayudaBattle.addEventListener("click", abrirAyuda);
    }

    const ayudaMapa = $("btn-help-map");
    if (ayudaMapa) {
      ayudaMapa.addEventListener("click", abrirAyuda);
    }

    const ayudaCerrar = $("btn-help-close");
    if (ayudaCerrar) {
      ayudaCerrar.addEventListener("click", cerrarAyuda);
    }

    const ayuda = $("help-modal");
    if (ayuda) {
      ayuda.addEventListener("click", function (evento) {
        if (evento.target === ayuda) {
          cerrarAyuda();
        }
      });
    }

    const botonesAudio = [
      $("btn-audio-start"),
      $("btn-audio-battle"),
      $("btn-audio-map"),
    ];
    botonesAudio.forEach(function (boton) {
      if (boton) {
        boton.addEventListener("click", function () {
          Audio.alternar();
        });
      }
    });

    const menuBatalla = $("btn-menu-battle");
    if (menuBatalla) {
      menuBatalla.addEventListener("click", volverAlMenu);
    }

    const menuMapa = $("btn-map-menu");
    if (menuMapa) {
      menuMapa.addEventListener("click", volverAlMenu);
    }

    const resultadoPrimario = $("btn-result-primary");
    if (resultadoPrimario) {
      resultadoPrimario.addEventListener("click", function () {
        const estado = Juego.Combate.obtenerEstado();
        const victoria = estado.resultado && estado.resultado.victoria;
        if (victoria) {
          volverAlMapa();
        } else {
          reintentar();
        }
      });
    }

    const resultadoMapa = $("btn-result-map");
    if (resultadoMapa) {
      resultadoMapa.addEventListener("click", volverAlMapa);
    }

    const volverMenu = $("btn-return-menu");
    if (volverMenu) {
      volverMenu.addEventListener("click", volverAlMenu);
    }

    document.addEventListener("keydown", function (evento) {
      if (evento.key !== "Escape") {
        return;
      }
      if (prologoAbierto()) {
        cerrarPrologo();
        return;
      }
      if (ayudaAbierta()) {
        cerrarAyuda();
        return;
      }
      if (Juego.Interfaz && typeof Juego.Interfaz.cancelarSeleccion === "function") {
        Juego.Interfaz.cancelarSeleccion();
      }
    });

    const ayudaTeclado = $("help-modal");
    if (ayudaTeclado) {
      ayudaTeclado.addEventListener("keydown", function (evento) {
        if (evento.key === "Escape") {
          cerrarAyuda();
        }
      });
    }
  }

  /* ------------------------------------------------------------------ */
  /* ARRANQUE                                                           */
  /* ------------------------------------------------------------------ */

  function arrancar() {
    try {
      ajustarEscala();
      window.addEventListener("resize", ajustarEscala);
      window.addEventListener("orientationchange", function () {
        ajustarEscala();
        setTimeout(ajustarEscala, 120);
        setTimeout(ajustarEscala, 400);
        setTimeout(ajustarEscala, 900);
      });
      const orientacion = window.matchMedia("(orientation: landscape)");
      if (orientacion.addEventListener) {
        orientacion.addEventListener("change", ajustarEscala);
      }
      window.addEventListener("pageshow", ajustarEscala);
      setInterval(ajustarEscala, 500);
      document.addEventListener("gesturestart", function (evento) { evento.preventDefault(); }, { passive: false });
      if (window.visualViewport && window.visualViewport.addEventListener) {
        window.visualViewport.addEventListener("resize", ajustarEscala);
        window.visualViewport.addEventListener("scroll", ajustarEscala);
      }
      moverAyudaAlEscenario();
      const desbloquearAudio = function () { try { Audio.desbloquear(); } catch (e) {} };
      window.addEventListener("pointerdown", desbloquearAudio, { once: true });
      window.addEventListener("keydown", desbloquearAudio, { once: true });
      if (Juego.Interfaz && typeof Juego.Interfaz.iniciar === "function") Juego.Interfaz.iniciar();
      if (Juego.Mapa) { Juego.Mapa.iniciar(); Juego.Mapa.establecerManejadorEncuentro(entrarCombate); }
      if (Juego.Combate && Juego.Combate.on) Juego.Combate.on("fin", alTerminarCombate);
      Audio.actualizarBotones();
      try { Audio.iniciarMusica("menu"); } catch (e) {}
      prepararContinuar();
      conectarEventos();
    } catch (e) {
      console.error("Error arranque:", e);
      alert("Error al iniciar: " + (e && e.message ? e.message : e));
    }
    ocultarLoader();
  }

  arrancar();
})();

