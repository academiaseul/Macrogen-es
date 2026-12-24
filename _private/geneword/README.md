# Macrogen GeneWord (beta)

Juego de palabras científico: una palabra de cinco letras, seis intentos, reto diario y práctica sin límite, en español, inglés y portugués. Página: `/recursos/geneword`.

**Estado: beta en la rama `feature/macrogen-geneword-v2`. No está publicada, no está enlazada desde el menú ni desde `recursos.html`, no está en el sitemap y lleva `noindex`.** No se fusiona ni se publica sin la aprobación de Jay.

## Archivos

| Archivo | Qué es |
|---|---|
| `recursos/geneword.html` | La página. Cabecera y pie copiados de `recursos/calculadora-de-lecturas.html`. |
| `assets/geneword/engine.js` | Reglas del juego, sin DOM: normalización, comparación de letras, reto diario, estadísticas, texto para compartir. Tiene pruebas. |
| `assets/geneword/app.js` | Interfaz: tablero, teclado, pista, pantalla final, estadísticas, analítica. |
| `assets/geneword/strings.js` | Textos de la interfaz (es, en, pt), categorías y mapa de enlaces a servicios y blog. |
| `assets/geneword/geneword.css` | Estilos. Se carga junto a `main.css`; todo lleva el prefijo `gw-`. |
| `assets/geneword/data/answers-{es,en,pt}.json` | Respuestas con su ficha y el orden del reto diario. **Generado.** |
| `assets/geneword/data/guesses-{es,en,pt}.txt` | Palabras admitidas como intento. **Generado.** |
| `_private/geneword/sources/vocab-{lang}.json` | Fuente editorial del vocabulario. Aquí se corrige. |
| `_private/geneword/sources/guesses-{lang}.txt` | Listas de palabras comunes (ver licencias). |
| `_private/geneword/build-data.mjs` | Genera `assets/geneword/data/` y valida las fuentes. |
| `_private/geneword/tests/` | Pruebas automáticas. |

`_private/` no se sirve en la web (Vercel lo ignora).

## Uso

```
node _private/geneword/build-data.mjs     # tras editar el vocabulario
node --test _private/geneword/tests/      # 40 pruebas (motor, datos y ranking)
```

Vista previa local: configuración `geneword-beta` en `.claude/launch.json` (puerto 8127) → `http://localhost:8127/recursos/geneword`. Para probar otro idioma: `?lang=en` o `?lang=pt`.

Al cambiar `geneword.css`, `app.js`, `engine.js`, `strings.js` o los datos, subir la versión en tres sitios: los dos `?v=` de `recursos/geneword.html` y la constante `V` de `app.js` (que versiona los datos).

## Reglas del juego

- Cinco letras, seis intentos. Verde = letra en su sitio; amarillo = está en otra posición; gris = no está. Las letras repetidas se resuelven en dos pasadas (primero las exactas, luego las desplazadas, sin contar una letra más veces de las que aparece).
- Un intento que no está en la lista de palabras admitidas no gasta fila.
- Cada estado lleva además una marca (✓ exacta, ○ desplazada), y hay un modo de alto contraste (naranja y azul; se activa desde «Cómo jugar»).
- **Reto diario:** cambia a medianoche de la hora local del jugador. El número de reto son los días desde `EPOCH` (`engine.js`, hoy `2026-12-21`, inicio de la beta; se puede mover antes del lanzamiento público, después ya no). La palabra del día es `daily[(n − 1) mod total]` del archivo de respuestas de ese idioma, así que todas las personas ven la misma palabra en la misma fecha e idioma. Cada idioma tiene su propio orden, y los primeros 60 días no coinciden entre idiomas.
- El orden `daily` **sólo crece por el final**: `build-data.mjs` conserva el orden ya generado y añade las palabras nuevas al final. Si se retira una palabra, los retos posteriores se desplazan un día; mejor no retirar después del lanzamiento. Con unas 90 palabras por idioma el ciclo se repite cada tres meses: hay que ampliar el vocabulario antes.
- **Práctica:** palabra al azar con filtros de categoría y dificultad; evita las últimas jugadas (60 % del total) y la palabra del reto de hoy. No cuenta para la racha.
- **Pista:** opcional, una por partida; queda anotada en las estadísticas y en la pantalla final.
- **Racha:** sólo reto diario; un día cuenta una vez aunque se juegue en varios idiomas.

## Normalización

| Idioma | Regla |
|---|---|
| Español | Mayúsculas, sin tildes ni diéresis. **La Ñ es letra propia** y tiene tecla. |
| Inglés | A–Z. Ortografía estadounidense (TITER, TUMOR). |
| Portugués | Portugués europeo. Sin acentos ni til; **Ç → C**. CODÃO se escribe CODAO. |

La pantalla final muestra la palabra con su ortografía completa.

**Coreano:** se adivina el término científico **en inglés** (mismas 91 palabras y mismo orden diario que la versión inglesa, teclado QWERTY) y la interfaz, las pistas y las fichas están en coreano (`sources/vocab-ko.json`, traducidas y revisadas por IA en dos pasadas; pendientes de revisión humana). Con un teclado físico en modo hangul las teclas se leen por su posición. Un juego con palabras en hangul sería otro desarrollo.

**Idioma del juego:** lo elige el jugador. En la primera visita se pregunta (diálogo con los cuatro idiomas) y queda guardado en `gw1_prefs.lang`; el botón con el código de idioma (ES/EN/PT/KO) lo cambia. Hasta que elige, el juego sigue el idioma del sitio; después ya no.

## Vocabulario

- Respuestas: ES 93, EN 91, PT 87. Cada una tiene id, categoría, dificultad (1–3), definición, contexto, pista, concepto relacionado y servicio relacionado (opcional).
- **Estado editorial: `beta-review`.** Las fichas las redactó y contrastó la IA en dos pasadas independientes (redacción y verificación) y pasaron una tercera revisión antes de la beta. **Falta la revisión de una persona del equipo científico** antes de publicar. El campo `source_name` de las fuentes es el glosario contra el que conviene comprobar cada término; nadie lo ha verificado entrada por entrada, así que **no se publica ni se muestra** en el juego. Las preguntas frecuentes de la página dicen que las definiciones son provisionales.
- Las respuestas y los intentos son listas separadas: los intentos son el diccionario común más todas las respuestas.
- Para añadir o corregir: editar `sources/vocab-{lang}.json`, ejecutar `build-data.mjs` y las pruebas. El generador rechaza palabras que no tengan cinco letras válidas, repetidas, sin ficha completa o con una pista que contenga la respuesta.

### Fuentes y licencias de las listas de palabras

Las listas de intentos se derivan de diccionarios ortográficos libres (paquetes npm, expandidos con `hunspell-reader`; se conservaron las palabras en minúscula de cinco letras):

| Idioma | Paquete | Licencia | Palabras |
|---|---|---|---|
| Español | `dictionary-es` | GPL-3.0 OR LGPL-3.0 OR MPL-1.1 | 8.787 |
| Inglés | `dictionary-en` | MIT AND BSD | 5.173 |
| Portugués (PT) | `dictionary-pt-pt` | GPL-2.0 OR LGPL-2.1 OR MPL-1.1 | 6.454 |

Las listas españolas y portuguesas son obra derivada bajo licencias con copyleft (se puede elegir LGPL o MPL). Publicarlas como archivo de datos separado, con esta atribución, es el uso habitual, pero **conviene que Jay lo confirme antes del lanzamiento**; si no se quiere esa obligación, hay que sustituirlas por listas propias.

## Enlaces a servicios

`strings.js` → `SERVICES` y `POSTS`. Sólo apuntan a páginas que existen en el repositorio (una prueba lo comprueba). La pantalla final muestra una lectura recomendada y, si el término tiene servicio asociado, ese servicio. No hay precios, plazos ni promesas comerciales en el juego.

## Privacidad y analítica

- Sin registro. Todo se guarda en `localStorage` con el prefijo `gw1_`: `stats`, `prefs`, `daily_{lang}`, `practice_{lang}`, `recent_{lang}`. «Borrar estadísticas» elimina `gw1_stats`.
- Eventos GA4, **sólo si el visitante aceptó las cookies** (`mc_consent = granted`): `geneword_page_view`, `geneword_game_started`, `geneword_game_completed`, `geneword_game_won`, `geneword_hint_used`, `geneword_result_shared`, `geneword_resource_clicked`, `geneword_service_clicked`. Parámetros: modo, idioma, categoría, dificultad, número de intentos, si se usó pista. **Nunca** se envían las letras, la palabra ni datos personales.
- No implementados en la beta: `geneword_reward_requested` y `geneword_quote_clicked` (no hay recompensas ni botón de cotización).

## Ranking semanal (desde el 24-12-2026)

Pedido por Jay: registrar a quien termina el reto, con su alias y puntos, y mostrar los ganadores de la semana. Es **solo reconocimiento**: las respuestas viajan en la página, así que cualquiera con conocimientos puede fabricar un resultado. No usar este ranking para premios, descuentos ni sorteos (para eso hace falta lo descrito en «Módulo de recompensas»).

- **Qué cuenta:** solo el reto diario, un resultado por jugador y día (el primero, en cualquier idioma). La práctica no puntúa.
- **Puntos:** 1 por terminar el reto; si se acierta, +6 al primer intento, +5 al segundo … +1 al sexto. La pista resta 1 (mínimo 1). Máximo 7 al día. En los empates va delante quien llegó antes a esos puntos.
- **Semana:** de lunes a domingo, según la fecha del reto. La página muestra el top 10 de la semana y el podio (3) de la anterior.
- **Código:** `api/geneword.js` (función de Vercel, sin dependencias: habla con Upstash Redis por REST). El cliente está en `app.js`, bloque «ranking semanal». El jugador puede cambiar el alias y salir del ranking (borra sus datos) desde la propia página.
- **Base de datos:** Upstash Redis, plan gratuito, instalada desde el Marketplace de Vercel con el nombre `geneword-ranking`. Vercel inyecta `KV_REST_API_URL` y `KV_REST_API_TOKEN`; nunca se escriben en el repositorio. Sin esas variables la función responde 503 y la página dice que el ranking no está disponible (el juego sigue funcionando).
- **Qué se guarda:** alias (2–20 caracteres), un identificador aleatorio creado en el navegador (`gw1_player` en localStorage), y los puntos de cada día de la semana. Nada de correo ni datos de cuenta. Todo caduca solo a los 120 días. Para frenar abusos hay un contador por hora ligado a un resumen (hash) de la IP, que caduca a la hora; la IP no se guarda. El identificador no se publica: el ranking lleva solo una etiqueta derivada (hash) para que la página marque «tú».
- **Claves en Redis** (`<lunes>` = fecha del lunes, p. ej. `2026-12-21`): `gw:w:<lunes>` (ranking: total de puntos), `gw:g:<lunes>` (retos jugados), `gw:n:<lunes>` (alias), `gw:s:<lunes>:<id>` (puntos de cada día de ese jugador), `gw:rl:…` (freno, 1 hora).
- **Quitar un alias o un resultado a mano:** en la consola de Upstash (Vercel → Storage → geneword-ranking → Open in Upstash → Data Browser), borrar al jugador de `gw:w:<lunes>`, `gw:g:<lunes>` y `gw:n:<lunes>`, y la clave `gw:s:<lunes>:<id>`. Para vaciar una semana, borrar las claves de ese lunes.
- **Caché:** el ranking público se sirve desde la CDN durante 20 s; quien envía un resultado recibe el ranking actualizado en la misma respuesta.
- **Analítica:** el alias y los intentos no se envían a GA4. Solo existe el evento `geneword_ranking_joined` (sin parámetros), con consentimiento.
- **Probar en local:** `node _private/geneword/dev-server.mjs` → http://localhost:8129/recursos/geneword (ranking con una base simulada en memoria, `fake-redis.mjs`). `npx serve` no ejecuta la función.
- **Revisión (24-12-2026):** revisión independiente del servidor, el cliente y los textos; corregido lo encontrado (guardado reparable si se corta, caché, alias con caracteres invisibles, plurales, salir del ranking, reintento).

## Módulo de recompensas: desactivado

No hay código de recompensas en la beta. Motivo: el sitio es estático y **las respuestas viajan en el archivo de datos**, de modo que cualquier «he ganado» es falsificable. Para activar descuentos o créditos haría falta, como mínimo:

1. Un servicio en servidor que guarde la respuesta del día y valide los intentos (la respuesta deja de enviarse al navegador).
2. Un código de un solo uso emitido por el servidor, con caducidad y límite por persona.
3. Canje verificado en el sistema de pedidos, no en el navegador.
4. Condiciones aprobadas por Macrogen (qué se ofrece, a quién, hasta cuándo) y revisión legal: sin azar ni sorteos, para no caer en mecánicas de juego de apuestas.

Nada de esto debe activarse sin aprobación expresa.

## Revisión previa a la beta

Revisión automática en seis frentes (lógica, accesibilidad y CSS, textos, y ciencia de cada idioma), con una segunda pasada que intentó refutar cada hallazgo. Se corrigieron los confirmados: la tecla Intro tras pulsar un botón con el ratón, el resultado que se perdía si se cerraba la página durante la animación, carreras al cambiar de idioma o modo, contraste en modo oscuro, foco visible del selector de modo, ortografía estadounidense en inglés y varios textos.

## Accesibilidad

Teclado físico y en pantalla; cada fila tiene una descripción legible por lector de pantalla y cada intento se anuncia; diálogos nativos (`<dialog>`); modo de alto contraste; sin animaciones si el sistema pide movimiento reducido; pensado desde 320 px. En pantallas muy bajas (320 × 568) con los filtros de práctica visibles, la última fila del teclado puede requerir un pequeño desplazamiento.

El aviso promocional de WPS del sitio se oculta en esta página porque tapa el tablero (`body:has(.gw) .wps-pop`); sigue apareciendo en las demás.

## Para publicar (cuando se apruebe)

1. Revisión científica del vocabulario por una persona; decidir `EPOCH`.
2. Confirmar licencias de las listas de palabras.
3. En `recursos/geneword.html`: cambiar `noindex, nofollow` por `index, follow, max-image-preview:large`.
4. Añadir la tarjeta en `recursos.html` y la URL en `sitemap.xml`. El menú superior está al límite de ancho: no añadir enlace sin hacer el barrido de anchos (ver `CLAUDE.md`).
5. Imagen para compartir (OG) propia; hoy usa la genérica del sitio.
6. Fusionar en `main` y publicar con el procedimiento habitual (`CLAUDE.md` → Git and deploy).

**Vuelta atrás:** la función son archivos nuevos (`recursos/geneword.html`, `assets/geneword/`, `_private/geneword/`). No toca ningún archivo existente; basta con revertir el commit o borrar esos archivos.

## Fuera de esta beta

Modo investigador (6–8 letras), página de glosario, recompensas, tabla de clasificación, palabras en hangul.
