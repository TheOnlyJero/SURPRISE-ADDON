# Starfall · Lluvia de Estrellas

Add-on original para **Minecraft Bedrock 1.26.60** (última versión estable a 5 de diciembre de 2026).

> En las noches despejadas caen estrellas. Llega a ellas antes del amanecer,
> y antes de que las Polillas del Vacío se las coman, y convierte su luz en un
> jardín, compañeros y deseos.

**Descarga:** [`dist/Starfall.mcaddon`](dist/Starfall.mcaddon). Ábrelo con Minecraft
y activa los dos packs (comportamiento y recursos) en el mundo. No hace falta
activar ningún experimento.

**Versión 1.1** (expansión): metal estelar, cometas, una jefa, nuevos objetos mágicos,
bloques decorativos y 10 constelaciones (logros). Detalles en *Novedades de la 1.1*.

## Cómo se juega
1. **Cae la noche.** Las estrellas cruzan el cielo con una estela y se estrellan
   cerca de cada jugador. De cada estrella sube una columna de luz visible desde lejos.
2. **Corre a por ella.** Pica la *Estrella Caída* para conseguir *Fragmentos de Estrella*.
   Alrededor aparecen *Destellos* (espíritus amistosos) y a veces llega una
   *Polilla del Vacío* a devorarla.
3. **Amanece.** Las estrellas que queden en el suelo se enfrían y se vuelven
   *Piedra Estelar* (bloque de construcción, necesario para el Altar).
4. **Cultiva.** Fragmento → *Polvo de Estrellas* → *Semillas Estelares*. Las *Flores
   Estelares* solo crecen de noche a cielo abierto; los Destellos domesticados
   las hacen crecer más rápido.
5. **Pide deseos.** El *Altar de los Deseos* gasta fragmentos en 7 deseos, entre ellos
   invocar una lluvia de meteoros.

Cada jugador recibe el **Diario Estelar** al entrar por primera vez: es la guía
dentro del juego (en español e inglés).

## Contenido
| Tipo | Nombre | Qué hace |
|---|---|---|
| Bloque | Estrella Caída | Brilla (luz 15), animada, da 2–4 fragmentos. Se enfría al amanecer |
| Bloque | Piedra Estelar / Ladrillos | Bloques de construcción con destellos atrapados |
| Bloque | Flor Estelar | Cultivo de 4 fases que brilla más al crecer. Se alimenta con Polvo de Estrellas |
| Bloque | Farol Estelar | Fuente de luz con modelo propio |
| Bloque | Altar de los Deseos | Menú de 7 deseos |
| Ítem | Fragmento, Polvo, Semilla Estelar | Recursos |
| Ítem | Brújula Estelar | Indica dirección y distancia a la estrella más cercana |
| Ítem | Estrella Fugaz | Arrojadiza, 4 de daño (+8 a Polillas del Vacío) |
| Ítem | Diario Estelar | Guía con 11 capítulos y la página de constelaciones |
| Criatura | Destello | Volador, domesticable con Polvo de Estrellas, cuida Flores Estelares |
| Criatura | Polilla del Vacío | Hostil nocturna que atraviesa bloques y se come las estrellas. Si la matas, devuelve los fragmentos que se comió |

## Novedades de la 1.1
| Tipo | Nombre | Qué hace |
|---|---|---|
| Ítem | Lingote de Metal Estelar | Lingote de Hierro + Fragmento de Estrella |
| Equipo | Armadura de Metal Estelar (4 piezas) | Nivel diamante; el set completo da visión nocturna y velocidad de noche. Se repara con lingotes |
| Equipo | Espada de Metal Estelar | +3 de daño de noche |
| Equipo | Pico de Metal Estelar | Nivel diamante; a veces saca Polvo de Estrellas de la piedra |
| Evento | Cometas | A veces cae un cometa: sacude la cámara, abre un cráter de Piedra Estelar y deja un Núcleo de Cometa |
| Bloque | Núcleo de Cometa | Da un Núcleo Astral y 6–10 fragmentos; la Brújula también lo señala |
| Jefa | Matriarca del Vacío | Llega a medianoche en noches de lluvia de meteoros. 160 de vida, barra de jefe, invoca polillas, pulso de eclipse (Oscuridad y Lentitud, levitación cuando se enfurece) y se cura comiendo estrellas. Suelta un Corazón del Vacío |
| Ítem | Báculo Llamaestrellas | Gasta 1 Polvo de Estrellas y dispara un rayo estelar teledirigido (muy fuerte contra polillas) |
| Bloque | Telescopio | Muestra la fase lunar, avisa de lluvias de meteoros y una vez por noche hace caer una estrella |
| Comida | Galleta de Cometa, Tónico de Luz Estelar | Velocidad; visión nocturna larga, regeneración y quita la Oscuridad |
| Bloque | Piedra Estelar Pulida, Cincelada, Pilar, Cristal Estelar | Decoración (también con cortapiedras) |
| Criatura | Destello: 3 colores | Dorado, hielo y rosa, elegido al aparecer |
| Sistema | 10 Constelaciones | Logros con aviso en pantalla, 3 de Polvo de Estrellas cada uno y un Núcleo Astral al completarlos todos. Se ven en el Diario |

**Eventos:** unas 4 estrellas por jugador y noche; **lluvia de meteoros** las noches
de luna nueva (o con el deseo del Llamador de Estrellas), con unas 25.

## Comprobaciones realizadas
No he podido abrir Minecraft, así que **nada está probado dentro del juego**. Lo que sí he verificado:
- Versiones sacadas de fuentes oficiales: `Mojang/bedrock-samples` (1.26.60, `min_engine_version [1,26,60]`)
  y npm (`@minecraft/server` 2.11.0 y `@minecraft/server-ui` 2.3.0, publicados con 1.26.60).
- Los 18 módulos de script pasan `tsc --checkJs` contra los tipos oficiales de esas versiones, sin errores.
- 461 comprobaciones cruzadas propias (`tools/validate.py`): texturas, geometrías, animaciones,
  partículas, sonidos, tablas de botín, recetas, componentes personalizados registrados y todas
  las claves de idioma usadas por los scripts.
- Validación contra los esquemas JSON de Bedrock de la comunidad (Blockception): todo pasa salvo
  `hover_height` del Destello, que uso como array igual que el Allay oficial de 1.26.
- Texturas revisadas en hojas de vista previa (`docs/previews/`) junto a texturas vanilla de referencia.
- Las texturas de la 1.1 salen de referencias reales con Codixel: paletas medidas y detalles pixelados del
  Hubble eXtreme Deep Field y de una foto lunar (dominio público), más texturas vanilla. Detalle en
  `docs/DECISIONS.md` y `tools/refs/CREDITS.md`.

## Lo que no se pudo verificar
- Comportamiento real en el juego: vuelo de las criaturas, ritmo de caída de estrellas, equilibrio
  de daño y costes, y cómo se ven los modelos 3D y las partículas.
- El brillo de las criaturas usa `entity_emissive_alpha` (alfa bajo = brillo), según la documentación.
- La armadura usa los attachables y el render controller de armadura de vanilla; no he podido ver cómo
  queda puesta. El pilar rota con `transformation` según la cara donde se coloca, sin probar.
- El cráter de los cometas solo rompe bloques naturales (tierra, piedra, arena, hierba...), pero no
  he podido comprobar su tamaño en distintos terrenos.
- El equilibrio de la Matriarca (vida, daño, habilidades) es una estimación.
- Si el mundo ya está lloviendo al instalar el add-on, el script lo considera despejado hasta el
  siguiente cambio de clima.

## Estructura
- `packs/StarfallBP`, `packs/StarfallRP`: los dos packs.
- `tools/`: generadores de texturas (con el núcleo de Codixel), sonidos, partículas, textos y JSON,
  más `validate.py`, `schema_check.py` y `build.sh` para reconstruir el `.mcaddon`.
- `docs/DESIGN.md`, `docs/DECISIONS.md`: diseño y registro de decisiones.
