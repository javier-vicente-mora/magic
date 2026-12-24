# Enemigos y jefes finales — Éterfall

Referencia de los 25 enemigos de `js/enemigos.js`, sus estadísticas de **ataque** (físico) y **magia** (hechizos), sus habilidades (qué hace cada ataque/hechizo) y dónde aparecen.

Cómo leerlo:
- **Ataque** se usa en golpes físicos (`elemento: "fisico"`); **magia** en hechizos (naturaleza, oscuro, arcano, fuego, luz) y en curaciones (`poder + magia * 0.6`).
- Los valores de la tabla maestra son los **base** de `js/enemigos.js`. En los nodos de jefe y en las emboscadas hay sobreescritos y escalados (secciones 4 y 5).
- Ninguna habilidad enemiga define `costo`: cada hechizo consume **8 PM** fijos y requiere `mp >= 8` (`js/combate.js:976`, `js/encuentros.js:891`).
- `tipoIA: "bruto"` solo lanza hechizos si es jefe o está en fase >= 2; si no, ataca físicamente. `tipoIA: "hechicero"` puede lanzar hechizos siempre que tenga PM y una habilidad no física.

---

## 1. Catálogo maestro

| # | ID | Nombre | Rareza | Niv | Ataque | Magia | HP | MP | Def | Vel | IA | Habilidades (IDs) |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| 1 | `llanowar-elves` | Llanowar Elves | común | 4 | 11 | 5 | 60 | 8 | 4 | 14 | hechicero | `latigo-raiz`, `paso-silvestre` |
| 2 | `dark-ritual` | Dark Ritual | común | 5 | 9 | 15 | 56 | 26 | 4 | 11 | hechicero | `descarga-oscura`, `sello-de-sangre` |
| 3 | `kird-ape` | Kird Ape | común | 6 | 14 | 0 | 68 | 0 | 6 | 13 | bruto | `golpe-simiesco`, `embestida-simiesca` |
| 4 | `amnesia` | Amnesia | común | 6 | 7 | 18 | 54 | 30 | 5 | 12 | hechicero | `vaciar-recuerdo`, `susurro-olvidado` |
| 5 | `giant-growth` | Giant Growth | común | 5 | 12 | 9 | 62 | 18 | 5 | 10 | bruto | `latigo-raiz`, `espinas-venenosas` |
| 6 | `earth-elemental` | Earth Elemental | común | 7 | 14 | 11 | 78 | 24 | 9 | 7 | bruto | `golpe-sismico`, `latigo-raiz` |
| 7 | `drugge-skeleton` | Drugge Skeleton | común | 5 | 11 | 8 | 61 | 16 | 7 | 11 | bruto | `golpe-oseo`, `toque-espectral` |
| 8 | `black-knight` | Black Knight | común | 6 | 13 | 9 | 66 | 20 | 8 | 10 | bruto | `golpe-oseo`, `descarga-oscura` |
| 9 | `craw-wurn` | Craw Wurn | común | 6 | 14 | 7 | 74 | 16 | 6 | 9 | bruto | `latigo-raiz`, `golpe-simiesco` |
| 10 | `counterspell` | Counterspell | infrecuente | 9 | 11 | 22 | 92 | 52 | 7 | 13 | hechicero | `tormenta-arcana`, `sello-de-negacion` |
| 11 | `hypnotic-specter` | Hypnotic Specter | infrecuente | 10 | 17 | 18 | 106 | 36 | 8 | 14 | hechicero | `mirada-hipnotica`, `toque-espectral` |
| 12 | `sengir-vampire` | Sengir Vampire | infrecuente | 11 | 19 | 12 | 120 | 24 | 9 | 12 | hechicero | `mordisco-vampirico`, `mordisco-sanguinario` |
| 13 | `serra-angel` | Serra Angel | infrecuente | 12 | 18 | 20 | 132 | 46 | 11 | 12 | hechicero | `filo-celestial`, `bendicion-de-serra` |
| 14 | `juggernaut` | Juggernaut | infrecuente | 11 | 21 | 5 | 138 | 0 | 12 | 8 | bruto | `embestida-titanica`, `golpe-sismico` |
| 15 | `illusionary-mask` | Illusionary Mask | infrecuente | 10 | 9 | 21 | 88 | 48 | 6 | 16 | hechicero | `maldicion-arcana`, `sello-de-negacion` |
| 16 | `sedge-troll` | Sedge Troll | raro | 15 | 23 | 10 | 172 | 28 | 15 | 8 | hechicero | `zarpazo-salvaje`, `regeneracion-troll` |
| 17 | `fastbond` | Fastbond | raro | 16 | 21 | 18 | 154 | 40 | 11 | 16 | hechicero | `embestida-titanica`, `aceleracion-verde` |
| 18 | `mahamoti-djinn` | Mahamoti Djinn | raro | 18 | 22 | 28 | 188 | 76 | 13 | 11 | hechicero | `rayo-de-mana`, `tormenta-de-mana` |
| 19 | `lord-of-the-pit` | Lord of the Pit | raro | 20 | 28 | 25 | 228 | 70 | 15 | 10 | hechicero | `drenaje-menor`, `grito-del-abismo` |
| 20 | `chaos-orb` | Chaos Orb | raro | 17 | 20 | 26 | 176 | 60 | 14 | 12 | hechicero | `tormenta-arcana`, `sello-de-negacion` |
| 21 | `force-of-nature` | **Force of Nature** | **jefe** | 15 | 31 | 22 | 330 | 50 | 18 | 8 | hechicero | `ira-del-bosque`, `corteza-antigua` (+ fases) |
| 22 | `personal-incarnation` | **Personal Incarnation** | **jefe** | 17 | 28 | 26 | 360 | 64 | 20 | 9 | hechicero | `juicio-celestial`, `gracia-incarnada` (+ fases) |
| 23 | `serendib-efreet` | **Serendib Efreet** | **jefe** | 19 | 29 | 32 | 344 | 90 | 17 | 12 | hechicero | `tormenta-de-sapphire`, `deseo-efreet` (+ fases) |
| 24 | `shivan-dragon` | **Shivan Dragon** | **jefe** | 21 | 35 | 28 | 390 | 66 | 16 | 11 | hechicero | `aliento-infernal`, `llama-infernal`, `furia-draconica` (+ fases) |
| 25 | `juzam-djinn` | **Juzam Djinn** | **jefe** | 23 | 38 | 30 | 420 | 96 | 21 | 10 | hechicero | `marea-abisal`, `condena-de-juzam` (+ fases) |

---

## 2. Ataques y magias: qué hace cada habilidad

`elemento: "fisico"` usa **ataque**; cualquier otro elemento usa **magia**. `poder` se suma al daño base. Fuente: `js/habilidades.js:471-856` y `js/encuentros.js:78-268`.

| ID | Nombre | Tipo | Elemento | Usa | Poder / efecto | Descripción |
|---|---|---|---|---|---|---|
| `golpe-oseo` | Golpe óseo | daño | físico | ataque | 9 | El esqueleto descarga el peso de su escudo. |
| `paso-silvestre` | Paso silvestre | daño | físico | ataque | 5 | El elfo golpea desde la maleza antes de desaparecer. |
| `golpe-simiesco` | Golpe simiesco | daño | físico | ataque | 9 | Un puño brutal parte la guardia del objetivo. |
| `embestida-simiesca` | Embestida simiesca | daño | físico | ataque | 13 | El simio carga con todo el peso de su cuerpo. |
| `toque-espectral` | Toque espectral | daño | físico | ataque | 10 | Una mano fría atraviesa la guardia y hiela los huesos. |
| `zarpazo-salvaje` | Zarpazo salvaje | daño | físico | ataque | 11 | Garras bestiales abren surcos profundos. |
| `filo-celestial` | Filo celestial | daño | físico | ataque | 12 | Un tajo de luz consagrada cae con peso divino. |
| `embestida-titanica` | Embestida titánica | daño | físico | ataque | 15 | La mole carga con todo su peso y parte el suelo. |
| `mordisco-sanguinario` | Mordisco sanguinario | daño | físico | ataque | 12 | El vampiro desgarra la carne y saborea la sangre. |
| `golpe-sismico` | Golpe sísmico | daño | físico | ataque | 14 + aturdimiento 1 turno | La tierra tiembla y deja al objetivo sin equilibrio. |
| `espinas-venenosas` | Espinas venenosas | daño | físico | ataque | 13 + veneno 4, 3 turnos | Un latigazo de espinas deja veneno en la herida. |
| `latigo-raiz` | Látigo de raíz | daño | naturaleza | magia | 8 | Una raíz afilada azota al intruso del bosque. |
| `descarga-oscura` | Descarga oscura | daño | oscuro | magia | 14 (contrahechizable) | Una aguja de vacío atraviesa el campo. |
| `vaciar-recuerdo` | Vaciar recuerdo | daño | arcano | magia | 10 + silencio 1 turno | Arranca un nombre de la memoria y sella la magia. |
| `susurro-olvidado` | Susurro olvidado | daño | oscuro | magia | 9 + drenaje 0.3 | Un susurro bebe parte del éter del enemigo. |
| `drenaje-menor` | Drenaje de éter | daño | oscuro | magia | 10 + drenaje 0.4 | Roba maná para recomponer su carne marchita. |
| `mordisco-vampirico` | Mordisco vampírico | daño | oscuro | magia | 15 + drenaje 0.45 | Mordida oscura que devuelve parte del daño como vida. |
| `tormenta-arcana` | Tormenta arcana | daño | arcano | magia | 16 | Descargas de éter revientan sobre el objetivo. |
| `mirada-hipnotica` | Mirada hipnótica | daño | oscuro | magia | 16 + maldición 0.75, 2 turnos | La mirada del espectro quiebra la voluntad. |
| `rayo-de-mana` | Rayo de maná | daño | arcano | magia | 20 | Un relámpago de éter puro atraviesa al enemigo. |
| `tormenta-de-mana` | Tormenta de maná | daño | arcano | magia | 16 a todo el grupo | Una tempestad de éter descarga sobre todo el grupo. |
| `aliento-infernal` | Aliento infernal | daño | fuego | magia | 16 | Una columna de fuego líquido escupe sobre el enemigo. |
| `llama-infernal` | Llama infernal | daño | fuego | magia | 18 | El fuego primigenio del dragón consume todo. |
| `juicio-celestial` | Juicio celestial | daño | luz | magia | 17 | Un veredicto de luz condena desde el cielo. |
| `marea-abisal` | Marea abisal | daño | oscuro | magia | 19 | La oscuridad del pozo se vierte sobre el enemigo. |
| `condena-de-juzam` | Condena de Juzam | daño | oscuro | magia | 28 + drenaje 0.35 | El djinn cobra una deuda de sangre y se cura. |
| `ira-del-bosque` | Ira del bosque | daño | naturaleza | magia | 18 a todo el grupo | Raíces y espinas golpean a todo el grupo. |
| `tormenta-de-sapphire` | Tormenta de zafiro | daño | arcano | magia | 22 a todo el grupo | El efreet desata una tormenta azul sobre el grupo. |
| `sello-de-sangre` | Sello de sangre | estado | oscuro | magia | maldición 0.8, 2 turnos | Marca ritual que debilita carne y acero. |
| `sello-de-negacion` | Sello de negación | daño | arcano | magia | 17 + silencio 1 turno | Sello azul que clausura el siguiente conjuro. |
| `maldicion-arcana` | Maldición arcana | estado | arcano | magia | maldición 0.7, 2 turnos | Sello que debilita ataque y defensa. |
| `grito-del-abismo` | Grito del abismo | estado | oscuro | magia | maldición 0.65, 2 turnos | Reduce la fuerza y defensa del enemigo. |
| `deseo-efreet` | Deseo del efreet | estado | arcano | magia | maldición 0.6, 2 turnos | Deseo retorcido que debilita 2 rondas. |
| `bendicion-de-serra` | Bendición de Serra | curación | luz | magia | 30 + `magia * 0.6` | El ángel cierra sus propias heridas. |
| `regeneracion-troll` | Regeneración troll | curación | naturaleza | magia | 35 + `magia * 0.6` | La carne del trol se recompone con savia y piedra. |
| `gracia-incarnada` | Gracia encarnada | curación | luz | magia | 45 + `magia * 0.6` | La luz antigua restaura mucha vida al avatar. |
| `corteza-antigua` | Corteza antigua | escudo | naturaleza | magia | 0.4, 2 turnos | Coraza de corteza que reduce el daño recibido. |
| `aceleracion-verde` | Aceleración verde | buff | naturaleza | magia | furia 1.35, 3 turnos | Acelera sus golpes durante 3 rondas. |
| `furia-draconica` | Furia draconica | buff | fuego | magia | furia 1.4, 3 turnos | Aumenta su ataque físico durante 3 rondas. |

---

## 3. Dónde sale cada enemigo (resumen por ID)

Los jefes **solo** aparecen en su nodo; nunca entran en `pool` de emboscadas. Los demás salen en las emboscadas (`eco-*`) de su región, más los sobreescritos de los nodos.

| Enemigo | Emboscadas (región / encounter) | Nodo (escolta o jefe) |
|---|---|---|
| `llanowar-elves` | verde: `eco-verde-1`, `eco-verde-2`, `eco-verde-4`; fallback en azul `eco-azul-1`, `eco-azul-3` y rojo `eco-rojo-1`, `eco-rojo-3` | Escolta de `foso-esmeralda` («Elfos de la raíz») |
| `dark-ritual` | verde: `eco-verde-2`, `eco-verde-3`; fallback en azul `eco-azul-1`, `eco-azul-3` | Escolta de `foso-esmeralda` («Ritual errante») |
| `kird-ape` | verde: `eco-verde-1..4`; blanco: `eco-blanco-1`, `eco-blanco-2`, `eco-blanco-4`; fallback en azul `eco-azul-1`, `eco-azul-3` | Escolta de `camara-perla` |
| `amnesia` | blanco: `eco-blanco-1`, `eco-blanco-2`, `eco-blanco-3` | Escolta de `camara-perla` («Velo blanco») |
| `giant-growth` | verde: `eco-verde-1`, `eco-verde-3` | — |
| `earth-elemental` | verde: `eco-verde-2`, `eco-verde-4` | — |
| `drugge-skeleton` | blanco: `eco-blanco-1`, `eco-blanco-3`; en negro `eco-negro-1`, `eco-negro-3` está en el pool pero **no se sortea** (fase 5 pide raros) | — |
| `black-knight` | blanco: `eco-blanco-2`, `eco-blanco-4`; en negro `eco-negro-2`, `eco-negro-4` está en el pool pero **no se sortea** | — |
| `craw-wurn` | verde: `eco-verde-1`, `eco-verde-4` | — |
| `counterspell` | azul: `eco-azul-1`, `eco-azul-2`, `eco-azul-3` | Escolta de `cripta-zafiro` («Sello inverso») |
| `hypnotic-specter` | azul: `eco-azul-1..4`; fallback en blanco `eco-blanco-1` y rojo `eco-rojo-1`, `eco-rojo-3` | Escolta de `cripta-zafiro` («Espectro de niebla») |
| `sengir-vampire` | Pool de negro `eco-negro-1..4` (no se sortea en fase 5); fallback infrecuente en rojo `eco-rojo-2`, `eco-rojo-4` | — |
| `serra-angel` | blanco: `eco-blanco-3` (y pool de `eco-blanco-2`, `eco-blanco-4` donde no se sortea) | — |
| `juggernaut` | azul: `eco-azul-1`, `eco-azul-2`, `eco-azul-3`, `eco-azul-4` | — |
| `illusionary-mask` | azul: `eco-azul-2`, `eco-azul-4` | — |
| `sedge-troll` | rojo: `eco-rojo-1..4`; pool de negro `eco-negro-2`, `eco-negro-3` | Escolta de `forja-rubi` («Trol de ceniza») |
| `fastbond` | rojo: `eco-rojo-1..4` | Escolta de `forja-rubi` («Lazo de ceniza») |
| `mahamoti-djinn` | azul: `eco-azul-2`, `eco-azul-4`; negro: `eco-negro-1`, `eco-negro-2`, `eco-negro-4` | Escolta de `abismo-azabache` («Tormenta del pozo») |
| `lord-of-the-pit` | negro: `eco-negro-1..4` | Escolta de `abismo-azabache` («Señor del pozo») |
| `chaos-orb` | azul: `eco-azul-2`, `eco-azul-4`; negro: `eco-negro-1`, `eco-negro-2` | — |
| `force-of-nature` | — | **Jefe** `foso-esmeralda` / Mox Emerald |
| `personal-incarnation` | — | **Jefe** `camara-perla` / Mox Pearl |
| `serendib-efreet` | — | **Jefe** `cripta-zafiro` / Mox Sapphire |
| `shivan-dragon` | — | **Jefe** `forja-rubi` / Mox Ruby |
| `juzam-djinn` | — | **Jefe** `abismo-azabache` / Mox Jet |

Nota: `Juego.ENCUENTRO_INICIAL = ["llanowar-elves", "dark-ritual", "force-of-nature"]` (`js/enemigos.js:596`) está declarado pero **no se usa** en ningún sitio.

---

## 4. Jefes finales: nodos, stats y fases

Cada nodo (`js/exploracion.js:26-122`) tiene 3 unidades: 2 escoltas con **stats sobreescritos** y el jefe (idéntico a base salvo ancho/posición en el mapa). La escala de combate sube además `hpMax` del jefe `×(1 + (nivelEquipo-1)*0.055)` y `mpMax` `×(1 + (nivelEquipo-1)*0.04)`; a los escoltas `×(1 + (nivelEquipo-1)*0.035)` en HP/ataque/defensa/magia (`js/encuentros.js:614-658`).

| Nodo / Región | Jefe (ataque / magia / HP) | Mox | Escoltas (sobreescrito vs base) |
|---|---|---|---|
| `foso-esmeralda` · verde · NIVEL I · INICIACIÓN | `force-of-nature` · 31 / 22 / 330 | Mox Emerald | `llanowar-elves` nv5 HP62 ATQ12 DEF5 (base nv4 HP60 ATQ11 DEF4 MAG5); `dark-ritual` nv6 HP58 MP28 MAG16 (base nv5 HP56 MP26 MAG15 ATQ9 DEF4) |
| `camara-perla` · blanco · NIVEL II · AVANZADO | `personal-incarnation` · 28 / 26 / 360 | Mox Pearl | `kird-ape` nv8 HP78 ATQ15 DEF7 (base nv6 HP68 ATQ14 DEF6); `amnesia` «Velo blanco» nv8 HP64 MP34 MAG19 (base nv6 HP54 MP30 MAG18 ATQ7 DEF5) |
| `cripta-zafiro` · azul · NIVEL III · EXPERTO | `serendib-efreet` · 29 / 32 / 344 | Mox Sapphire | `counterspell` «Sello inverso» nv11 HP104 MP56 MAG23 (base nv9 HP92 MP52 MAG22 ATQ11 DEF7); `hypnotic-specter` «Espectro de niebla» nv12 HP118 ATQ18 DEF9 MAG19 (base nv10 HP106 ATQ17 DEF8 MAG18) |
| `forja-rubi` · rojo · NIVEL IV · PESADILLA | `shivan-dragon` · 35 / 28 / 390 | Mox Ruby | `sedge-troll` «Trol de ceniza» nv15 **HP160 ATQ22 DEF12** MAG10 (base **HP172 ATQ23 DEF15** → más débil); `fastbond` «Lazo de ceniza» nv16 HP154 ATQ21 DEF11 MAG18 (igual a base) |
| `abismo-azabache` · negro · NIVEL V · ÚLTIMO SELLO | `juzam-djinn` · 38 / 30 / 420 | Mox Jet | `lord-of-the-pit` «Señor del pozo» nv20 **HP210 ATQ26 DEF14 MAG24** (base **HP228 ATQ28 DEF15 MAG25** → más débil); `mahamoti-djinn` «Tormenta del pozo» nv19 **HP196 ATQ23 DEF14 MAG29** (base **HP188 ATQ22 DEF13 MAG28** → más fuerte) |

### Habilidades por fase de jefe (`js/encuentros.js:276-387`)

| Jefe | Fase 2 (<= 68 % HP) | Fase 3 (<= 34 % HP) |
|---|---|---|
| `force-of-nature` | «La espesura despierta»: +`lluvia-acida` (16 + veneno 4, 3t, área), +`savia-vital` (cura 42); ATQ×1.08 DEF×1.08 MAG×1.06 | «Corazón del bosque»: +`azote-de-raices` (19 + veneno 5, 3t, área), +`corteza-antigua`; ATQ×1.16 DEF×1.14 MAG×1.12, escudo 0.35/3t |
| `personal-incarnation` | «El rostro se enciende»: +`juicio-final` (24 + silencio 2t, área), +`perdon-de-luz` (cura 48); ATQ×1.06 DEF×1.1 MAG×1.1 | «Juicio encarnado»: +`muro-de-fe` (escudo 0.5/2t), +`juicio-celestial`; ATQ×1.14 DEF×1.18 MAG×1.16, escudo 0.4/3t |
| `serendib-efreet` | «Ojo de la tormenta»: +`deseo-de-tormenta` (21 + maldición 0.75, 2t, área), +`barrera-arcana` (escudo 0.45/2t); ATQ×1.08 DEF×1.08 MAG×1.14 | «Deseo prohibido»: +`marea-de-zafiros` (23, área), +`tormenta-de-sapphire`; ATQ×1.12 DEF×1.12 MAG×1.2, escudo 0.3/3t |
| `shivan-dragon` | «La forja ruge»: +`aliento-de-azufre` (18 + veneno 4, 3t, área), +`furia-de-la-forja` (furia 1.5/3t); ATQ×1.1 DEF×1.08 MAG×1.12 | «Corazón de magma»: +`llama-infernal`, +`aliento-infernal`; ATQ×1.18 DEF×1.14 MAG×1.18, escudo 0.25/3t |
| `juzam-djinn` | «El pozo responde»: +`abrazo-del-pozo` (26 + drenaje 0.5 + maldición 0.7/2t), +`hambre-de-almas` (20 + maldición 0.7/2t, área); ATQ×1.08 DEF×1.1 MAG×1.12 | «Condena de Juzam»: +`mandato-abisal` (aturdimiento 1t), +`marea-abisal`; ATQ×1.16 DEF×1.14 MAG×1.18, escudo 0.35/3t |

---

## 5. Emboscadas por región (`js/mazmorra.js:101-325`)

La categoría de cada slot (común / infrecuente / raro) la decide la plantilla de la fase (`js/encuentros.js:44-69`). Si el `pool` no contiene ningún ID de esa categoría, cae al listado global de esa rareza (**fallback**). Resultado determinista con `rachaDificil < 2`:

### Región verde — Foso Esmeralda (fase 1)
| Encuentro | Coords | Cant. | Pool | Spawn real |
|---|---|---|---|---|
| `eco-verde-1` Ecos de la Raíz | (44,44) | 2 | `giant-growth`, `llanowar-elves`, `kird-ape`, `craw-wurn` | `giant-growth`, `kird-ape` |
| `eco-verde-2` Guardia de Espinas | (18,36) | 3 | `earth-elemental`, `llanowar-elves`, `dark-ritual`, `kird-ape` | `earth-elemental`, `dark-ritual`, `llanowar-elves` |
| `eco-verde-3` Enjambre de Musgo | (23,16) | 2 | `giant-growth`, `kird-ape`, `dark-ritual` | `giant-growth`, `dark-ritual` |
| `eco-verde-4` Bestias del Jardín | (25,32) | 3 | `craw-wurn`, `earth-elemental`, `llanowar-elves`, `kird-ape` | `craw-wurn`, `llanowar-elves`, `earth-elemental` |

### Región blanco — Cámara de Perla (fase 2)
| Encuentro | Coords | Cant. | Pool | Spawn real |
|---|---|---|---|---|
| `eco-blanco-1` Estatuas Vigilantes | (116,33) | 2 | `drugge-skeleton`, `amnesia`, `kird-ape` | `drugge-skeleton`, `hypnotic-specter` (**fallback infrecuente**) |
| `eco-blanco-2` Coro de Perla | (146,32) | 3 | `black-knight`, `kird-ape`, `serra-angel`, `amnesia` | `black-knight`, `amnesia`, `kird-ape` (`serra-angel` no sale) |
| `eco-blanco-3` Velos de Luz | (152,38) | 2 | `drugge-skeleton`, `amnesia`, `serra-angel` | `drugge-skeleton`, `serra-angel` |
| `eco-blanco-4` Guardia del Claustro | (150,11) | 3 | `black-knight`, `kird-ape`, `serra-angel` | `black-knight`, `kird-ape`, `black-knight` (`serra-angel` no sale) |

### Región azul — Cripta Zafiro (fase 3)
| Encuentro | Coords | Cant. | Pool | Spawn real |
|---|---|---|---|---|
| `eco-azul-1` Marea Errante | (122,68) | 2 | `juggernaut`, `counterspell`, `hypnotic-specter` | `llanowar-elves`, `kird-ape` (**fallback común ×2**) |
| `eco-azul-2` Sellos Inversos | (146,68) | 3 | `juggernaut`, `illusionary-mask`, `counterspell`, `mahamoti-djinn`, `hypnotic-specter`, `chaos-orb` | `juggernaut`, `counterspell`, `mahamoti-djinn` |
| `eco-azul-3` Espectros de Niebla | (154,78) | 2 | `juggernaut`, `hypnotic-specter`, `counterspell` | `llanowar-elves`, `kird-ape` (**fallback común ×2**) |
| `eco-azul-4` Tormenta Ahogada | (116,95) | 3 | `chaos-orb`, `illusionary-mask`, `juggernaut`, `mahamoti-djinn`, `hypnotic-specter` | `illusionary-mask`, `hypnotic-specter`, `chaos-orb` |

### Región rojo — Forja Rubí (fase 4)
| Encuentro | Coords | Cant. | Pool | Spawn real |
|---|---|---|---|---|
| `eco-rojo-1` Chispas de la Forja | (40,111) | 2 | `sedge-troll`, `fastbond` | `llanowar-elves`, `hypnotic-specter` (**fallback ×2**) |
| `eco-rojo-2` Guardia de Ceniza | (62,119) | 3 | `sedge-troll`, `fastbond` | `sedge-troll`, `fastbond`, `sengir-vampire` (**3º fallback infrecuente**) |
| `eco-rojo-3` Gargantas de Fuego | (20,108) | 2 | `fastbond`, `sedge-troll` | `llanowar-elves`, `hypnotic-specter` (**fallback ×2**) |
| `eco-rojo-4` Yunques Vivos | (58,108) | 3 | `sedge-troll`, `fastbond` | `sedge-troll`, `fastbond`, `sengir-vampire` (**3º fallback infrecuente**) |

### Región negro — Abismo de Azabache (fase 5)
| Encuentro | Coords | Cant. | Pool | Spawn real |
|---|---|---|---|---|
| `eco-negro-1` Susurros del Pozo | (96,111) | 2 | `chaos-orb`, `drugge-skeleton`, `sengir-vampire`, `lord-of-the-pit`, `mahamoti-djinn` | `chaos-orb`, `mahamoti-djinn` |
| `eco-negro-2` Ecos de Azabache | (122,113) | 3 | `black-knight`, `sengir-vampire`, `lord-of-the-pit`, `chaos-orb`, `mahamoti-djinn`, `sedge-troll` | `lord-of-the-pit`, `mahamoti-djinn`, `chaos-orb` |
| `eco-negro-3` Osamenta Errante | (146,118) | 2 | `drugge-skeleton`, `sengir-vampire`, `lord-of-the-pit`, `sedge-troll` | `lord-of-the-pit`, `sedge-troll` |
| `eco-negro-4` Hambre del Abismo | (150,112) | 3 | `black-knight`, `sengir-vampire`, `lord-of-the-pit`, `mahamoti-djinn` | `lord-of-the-pit`, `mahamoti-djinn`, `lord-of-the-pit` |

### Escalado de emboscadas (`js/encuentros.js:476-584`)
`factor = 1 + (fase-1)*0.085 + (nivelEquipo-1)*0.035`, más `perfilDe`:
- `infrecuente`: HP/ATQ/MAG ×1.03.
- `raro`: HP ×1.08, ATQ ×1.07, DEF ×1.06, MAG ×1.07.
- `bruto`: HP ×1.12, ATQ ×1.1, DEF ×0.94, MAG ×0.8.
- `hechicero`: HP ×0.95, ATQ ×0.92, MAG ×1.15.
- Vel >= 15: ×1.08; `hpMax>=165 && defensa>=13`: HP ×1.08, DEF ×1.1, ATQ ×0.96.
- `habilidadesExtra`: desde fase >= 4, raros ganan `golpe-sismico` (bruto) o `maldicion-arcana`; desde fase >= 3, infrecuentes brutos ganan `espinas-venenosas`.

---

## 6. Puntos a revisar para posibles cambios

1. **Pools desalineados con la fase**: `eco-azul-1` y `eco-azul-3` (fase 3 pide comunes) solo tienen infrecuentes en el pool, así que salen `llanowar-elves` y `kird-ape` por fallback global. Igual en `eco-rojo-1`/`eco-rojo-3` (fase 4 pide común+infrecuente y el pool solo tiene raros). Los pools de `eco-blanco-1`, `eco-rojo-2/4` y `eco-negro-*` también incluyen IDs que nunca se sacan por su rareza.
2. **Escoltas de nodo más débiles que su base**: `sedge-troll` en `forja-rubi` (HP 160 vs 172, ATQ 22 vs 23, DEF 12 vs 15) y `lord-of-the-pit` en `abismo-azabache` (HP 210 vs 228, ATQ 26 vs 28, DEF 14 vs 15, MAG 24 vs 25); `mahamoti-djinn` en `abismo-azabache` está subido (HP 196 vs 188, etc.).
3. **Repetición dentro de un encuentro**: `eco-blanco-4` y `eco-negro-4` pueden generar el mismo ID dos veces (`black-knight`, `black-knight` / `lord-of-the-pit`, `lord-of-the-pit`).
4. **Sin referencia a `ENCUENTRO_INICIAL`**: definido en `js/enemigos.js:596` pero no usado.
5. **Habilidades legacy sin uso**: `garra-sucia`, `punalada-trapera`, `tajo-oxidado`, `aliento-acido` en `js/habilidades.js:472-619` no las usa ningún enemigo.
