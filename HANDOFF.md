# HANDOFF · Web de Algo (Taller 2 Web, Elisava)

Actualizado: 07/12/2026 (2.ª vuelta)

## 1. OBJETIVO
Web experimental sobre «Algo», un algoritmo de Instagram hecho peluche. Se hace en HTML, CSS y JS, sin librerías, y se publica con GitHub Pages:
- Web: https://manuelatadeoparrado.github.io/ejercicio1/
- Repo: `manuelatadeoparrado/ejercicio1`

**Resultado esperado:** que quien entre se dé cuenta de lo que Instagram saca de lo que hace. Algo le enseña su casa, juega con él (versión algoritmo frente a versión real) y luego le dice quién «es».

No confundir con el curso de Figma de Tona y Carla. Carla dio feedback sobre esta web el 07/12, pero es otra asignatura.

## 2. DÓNDE ME QUEDÉ
**Estado:** V3 hecha y probada en local el 07/12. Todavía **no está subida a GitHub**: Manuela la sube a mano.

**Última tarea:** rediseño tras la sesión con Carla.
- Entrada rápida (3 s): Algo llega a su casa y se presenta.
- La casa de Algo con 4 juegos (coche, perro, vestirse y maqueta), cada uno en modo algoritmo y modo real.
- Chat sobre el visitante, que se rompe a la 3.ª pregunta.
- Todo cabe en una pantalla.

**2.ª vuelta (07/12):** coche en primera persona (pseudo 3D en canvas); vestirse con aspecto de tienda de moda en modo algoritmo y de armario en modo real; sin logo en la barra. Versión de caché `?v=8`. Manuela lo va a probar en el ordenador y dará más apuntes.

**3.ª vuelta (09/12), tras probarla Manuela:** no le gusta: no se entiende, los juegos están mal hechos, la ropa no le gusta, todo tiene la misma estética, Algo no se mueve como un avatar y el chat habla en tercera persona.
- Hecho: fuera el póster y la caja de pienso dibujados encima («no añadas nada»). Cada juego se abre desde un solo objeto del cuarto real (coche: Lego rosa; perro: Julio; ropa: la ropa; maqueta: los planos). Dentro de cada juego hay un interruptor algoritmo/real. El chat habla de tú («te gustan los coches»), sin «/a». Caché `?v=9`.
- Esperando imágenes de Gemini (prompts dados en el chat del 09/12): Algo con cada prenda puesta, fotogramas de Algo andando/hablando, y fotos para anuncios y posts. Ella NO quiere usar capturas de su Instagram.
- Luego: rehacer el modo algoritmo con la interfaz real de Instagram (cabecera, «Patrocinado», botón azul, iconos) y fotos; vestir arrastrando la ropa a Algo en el centro; estéticas distintas para cada modo.

**09/12, poses nuevas de Algo:** de las hojas de Gemini que pasó Manuela se han recortado 10 poses nuevas (`img/pose-14…23`): corre, de lado, baila, brinco, sentado saludando, dormido, señala, se tapa los ojos, de espaldas saludando y de lado (izquierda). Algo anda alternando corre/lado, señala el objeto antes de cada juego, baila en modo real, se sienta a los 8 s sin tocar nada y se duerme a los 17 s (se despierta al tocar el cuarto). Caché `?v=10`. Siguen faltando: Algo con cada prenda puesta y fotos para los anuncios.

**09/12, que se entienda sola:** pasos fijos arriba (1 Juega en su casa 0/4 · 2 Habla con Algo · 3 Encuentra su cuaderno) con el actual marcado y ✓ en los hechos; texto de qué es Algo en la portada; la casa empieza en modo real; los 4 juegos siempre marcados con ✦ y un latido; interruptor «como lo ve instagram / de verdad»; pantalla de antes de cada juego (cómo se juega, cuánto dura, qué versión es) con botón «empezar»; al acabar, botón «hablar con algo →»; el cuaderno se marca con ✦ cuando ya has hablado. Caché `?v=11`.

**09/12 (tarde), tras probarla subida:**
- La casa empieza en modo Instagram.
- Hay 3 juegos, marcados igual en las dos habitaciones. Coche: maleta / Lego rosa. Vístete: perchero / ropa. Maqueta: láminas / planos.
- **El juego del perro se ha quitado**, porque no tenía finalidad. Julio solo habla.
- Para salir del juego: botón grande «← volver a la casa», la tecla ESC o, en el cuaderno, hacer clic fuera.
- **Chat rehecho con lógica:** Algo saluda y te pide permiso. Te cuenta 3 cosas, cada una con su prueba («en el coche cerraste 6 cosas… así que…»), y tú dices sí o no. Luego le preguntas tú: «¿cómo lo sabes?», «¿para qué lo quieres?», «¿me conoces de verdad?». Con la última se rompe y admite «no te conozco», y sale la ficha con tus sí/no.
- Fuera el texto libre, el Algo que saltaba por las letras y el cambio de cara a cada letra (se veía con fallos).
- Caché `?v=12`.

**Pendiente:** calidad de Algo. Las poses salen de hojas pequeñas de Gemini ampliadas, por eso se ven borrosas. Se han pedido vídeos de Gemini (fondo blanco) para el chat y poses sueltas en alta resolución.

**09/12, Algo en alta calidad:** Manuela hizo con Gemini 4 imágenes iguales de Algo (base, habla, parpadea, ríe). Recortadas en `img/algo-base|habla|parpadea|rie.png`. Algo usa solo estas en la entrada, en la casa, en el chat y en el final de los juegos: mueve la boca cambiando entre base y habla mientras dice algo, parpadea solo y anda balanceándose como un peluche (CSS `anadear`). Las poses antiguas (`pose-N.png`) solo se usan en los clones de cuando se rompe y en el juego de vestirse. Caché `?v=14`. Norma de Manuela: no hacer nada innecesario, para no gastar uso.

**Otros pendientes:**
- Algo más real: Manuela va a pasar imágenes nuevas. Cambiarlas en `img/pose-N.png`, en el mismo lienzo de 560×540 y sin fondo.
- La foto del modo algoritmo no tiene pósters de coches ni perro. Por eso se dibujan encima con HTML (`.extra-poster` y `.extra-pienso`). Lo ideal es pedir a Gemini que los añada a la imagen.
- No se ha encontrado la carpeta «datos descargados» con el material de Carla. Preguntarle dónde está.
- Sigue pendiente meter las respuestas de «mi gente» (ya no se usan en la V3).

## 3. ARCHIVOS EN USO
| Archivo | Función | Estado |
|---|---|---|
| `index.html` | Las 3 escenas (entrada, habitación + juego, hablar) y el cuaderno. Enlaces con `?v=7` | V3, cambiado |
| `css/style.css` | Estilos. Todo a `100dvh` sin scroll. Al final, el bloque para móvil | V3, cambiado |
| `js/script.js` | Escenas, poses, intro, habitación, arranque de los juegos, chat y cuaderno. `huella` guarda lo que hace el visitante, solo en memoria | V3, cambiado |
| `js/juegos.js` | **Nuevo.** Los 4 juegos y `crearRuido()`, que genera lo de Instagram que tapa | V3, nuevo |
| `js/respuestas.js` | Textos: ENTRADA, OBJETOS (x/y en %, `juego`), JUEGOS (textos y dato real con fuente), RUIDO, ROPA, CALLES, RAPIDAS, PREGUNTA_ALGO y ROTO | V3, cambiado |
| `img/julio.png` | **Nuevo.** Julio recortado de `algo-perro.png` | Nuevo |
| `img/pose-1…13.png`, `img/habitacion-*.png` | Poses y habitaciones | Sin cambios |
| `memoria.html/.css/.js` | V1, «La investigación» | **No se toca** |
| `SOUL.md`, `CONTEXT.md`, `INSTRUCTIONS.md`, `LOG.md` | Método del curso. Actualizados con la V3 | Al día a 07/12 |
| `versiones/` | Capturas `V3-*.png` y `Algo_V3_recorrido.mp4` | Nuevo |

**Copia de la V2:** `index.html`, `css/style.css`, `js/script.js` y `js/respuestas.js` antiguos están en `v2-backup/` (fuera de la carpeta del proyecto, en las salidas de la sesión).

**Para subir a GitHub:** `index.html`, `css/style.css`, `js/script.js`, `js/juegos.js`, `js/respuestas.js`, `img/julio.png` y los cuatro `.md`. Opcional: `versiones/`. El vídeo pesa 4,8 MB.

## 4. QUÉ CAMBIÓ
- **07/12 · Orden nuevo: entrada → casa → hablar.** *Motivo (Carla):* la entrada era lenta y la conversación hablaba de Manuela.
- **07/12 · Algo con personalidad propia.** No dice el nombre de Manuela. *Motivo:* la interacción tiene que ir sobre quien entra.
- **07/12 · Cuatro juegos en lugar de objetos que solo hablan.** Se eligieron los 4 propuestos y la maqueta se sumó a las compras. *Motivo:* que el visitante haga algo y que Algo aprenda de eso.
- **07/12 · Modo algoritmo con «Instagram en general».** Posts, reels, comentarios, anuncios, avisos y lluvia de números. *Motivo:* que la gente se dé cuenta.
- **07/12 · Dato real con fuente al final de cada juego.** Instagram, «Instagram Ranking Explained»; Meta, resultados de 2025: 196.175 de 200.966 M$ salen de la publicidad, el 97,6 %. *Motivo:* no inventar.
- **07/12 · Chat que se rompe a la 3.ª pregunta.**
  - Algo salta por las letras mientras escribes.
  - Desde la 2.ª pregunta, se pone encima y sugiere el final de la frase.
  - En la 3.ª, mete palabras suyas.
- **07/12 · Se mantiene el permiso «¿me dejas apuntar?».** Si la respuesta es «no», no apunta nada y la ficha lo dice.
- **07/12 · Sin scroll y sin el mensaje de abajo** (`#voz-real` eliminado).
- **07/12 · Fuera el test de 5 preguntas.** Ahora Algo hace una sola pregunta tras la 1.ª respuesta. *Motivo:* más rápido.

## 5. QUÉ FALLÓ Y POR QUÉ
**Resueltos (07/12):**
- **La lluvia de números tapaba el juego entero.**
  - *Causa:* el canvas se pintaba con un fondo casi opaco que se iba acumulando.
  - *Solución:* borrar con `destination-out` para que el fondo quede transparente.
- **Maqueta con 0 pisos.**
  - *Causa:* la pieza empezaba fuera de la pantalla.
  - *Solución:* sale junto a la torre y rebota sobre ella.
- **Autocompletar ilegible a la 3.ª pregunta.**
  - *Causa:* metía palabras cada 6 letras, en mitad de las palabras.
  - *Solución:* solo tras un espacio y como mucho 2 veces.
- **Respuesta rara a «¿qué sabes de mí?»** («q hora de scroll»).
  - *Solución:* usa las dos deducciones más fuertes.
- **En el móvil, el armario no cabía.**
  - *Solución:* Algo más pequeño y prendas más compactas.

**Pendientes o de riesgo:**
- En el móvil en vertical, la habitación se ve pequeña porque la imagen es apaisada.
- Google Fonts no carga en las pruebas locales sin red. En la web publicada sí carga.
- Las cosas dibujadas encima del modo algoritmo (póster y pienso) son provisionales.

## 6. SIGUIENTE PASO
1. Manuela sube los archivos de la lista del apartado 3 por la web de GitHub (Add file → Upload files → Commit changes). Las carpetas `img/` y `versiones/` van dentro de su carpeta.
2. **Verifica:** abre la web en una **ventana privada** pasados 2–10 minutos y haz el recorrido:
   - entrada < 4 s;
   - 4 juegos en los dos modos;
   - chat con «sí» → se rompe a la 3.ª;
   - el cuaderno aparece en modo real, encima del escritorio.
3. Cuando lleguen las imágenes nuevas de Algo, sustituye las poses y comprueba que el parpadeo (`.parpado`, solo en la pose 1) cae en los ojos.


---
## ACTUALIZACIÓN 15 dic 2026 (v37)
**2. Dónde me quedé:** web en v37, probada en local (escritorio 1440 y móvil 390, sin errores). Falta que Manuela suba index.html, js/script.js, css/style.css y js/juegos.js desde SUBIR_A_GITHUB y comprobar la web en vivo.
**4. Qué cambió (y por qué):**
- Entrada: frase gancho "Algo cree que te conoce. Demuéstrale que no." (que se entienda sola).
- Cuadro "Lo que Algo cree de ti" (#cree, arriba a la derecha de la casa): chips que salen de lo jugado (huella.juegos).
- Ficha final (#pfin, tras "listo" en el creador de avatar): avatar + datos reales + "Algo cree que eres…" + guardar PNG. OJO: #ficha/.ficha ya existían (ficha del chat); la nueva usa prefijo pfin.
- Récords en localStorage (algo-records): maqueta (pisos), coche (choques), compras (segundos). Se ven antes y después de jugar.
- Comparación Instagram vs verdad en el final de cada juego (interrupciones).
- Reacciones de Algo durante los juegos (REACC en js/script.js).
- Tienda (versión Instagram): anuncios en medio, desvío a "otra página" falsa (sin campos reales), stock que baja, prendas que cambian de sitio, avisos "alguien se lo ha puesto". Duración 50 s.
- Avatares: 1 accesorio por parte (4 pestañas). Muñeco en cama (real) y maleta (algoritmo).
**6. Siguiente paso:** subir v37 a GitHub y verificar en https://manuelatadeoparrado.github.io/ejercicio1/ (?v=37). Luego, memoria/prototipo en Figma.


---
## ACTUALIZACIÓN 16 dic (v38 → v43)
**Hecho:** sonido/música (js/sonido.js, botón mute), iniciativas de Algo en la habitación, records en juegos, tienda con páginas desvío rotativas, coche y maqueta más difíciles, botón verde "volver a la habitación", panel "Lo que Algo cree de ti", ficha final. **Avatar eliminado** (calidad mala). Nuevo final tras el chat: "¿Qué le das a Algo?" (5 interruptores + móvil con feed que cambia) → "Quita a Algo" (4 fichas con icono) → ficha corta descargable en PNG. Paso 3 de la barra = "Qué le das a Algo". Versión actual `?v=43`, copiada en SUBIR_A_GITHUB (index, script, style).
**Pendiente / PARA MAÑANA (17 dic, 9:40):**
1. Móvil (390px): título de cabecera se corta en 4 líneas; el panel "Lo que Algo cree de ti" tapa la habitación y se corta; revisar solapes con la burbuja de Algo.
2. Entrada escritorio: parte derecha vacía mientras Algo habla; comprobar que el texto/botón aparece y se entiende de qué va sin leer mucho.
3. Revisión de ortografía de todos los textos (index.html, js/respuestas.js, js/script.js, js/juegos.js). Los textos de Algo van en minúscula/"q" a propósito; el resto de la web, correcto (tildes).
4. Reducir texto donde sobre; que todo sea interactivo y se entienda solo.
5. Vestirse "de verdad" sigue aburrido (propuesta: espejo + arrastrar prendas + polaroid) — preguntar si lo quiere.
6. Probar flujo completo (entrada → juegos → chat/romperse → final) en escritorio, móvil y tablet; sin errores de consola.
7. Limpiar SUBIR_A_GITHUB: carpeta avatar y img/muneco-tapado.webp ya no se usan (pedir permiso antes de borrar).
8. Actualizar LOG.md/CONTEXT.md; preguntar si marca la entrega en "Mi agenda"; ofrecer texto para el chat de Figma.
