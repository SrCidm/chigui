# Orquestar Chigui 2 con Claude Code

## Quién hace qué

| Quién | Hace |
| --- | --- |
| **Tú** | Apruebas cada fase, decides el contenido dudoso y das el OK para publicar |
| **Claude (chat)** | Ideas, diseño, prompts y revisión de lo que CC te devuelva |
| **Claude Code** | Código en tu equipo, pruebas, commits y despliegue con tu OK |
| `revisor-espanol` | Subagente que revisa todo el español nuevo |
| `prueba-sin-red` | Subagente que apaga el servidor y comprueba que Chigui sigue contestando |

Una sesión nueva de CC por fase. No pases a la siguiente sin aprobar la anterior.

## Fase 1: integrar y verlo en tu equipo

```text
Lee CLAUDE.md y ORQUESTA.md. Estamos en la rama chigui-2.
1. En frontend/: bun install, bun run test, bun run typecheck, bun run build.
2. En backend/: crea el entorno virtual, instala requirements.txt y ejecuta python -m pytest -q.
3. Sirve la app con bun run preview y pásale el subagente prueba-sin-red.
4. Dame un informe corto: qué pasa, qué falla y capturas en móvil y escritorio.
No despliegues, no hagas push y no toques main.
```

**Apruebas si:** todo pasa y has usado la app diez minutos en tu móvil.

## Fase 2: publicar sin sustos

```text
Prepara la publicación de chigui-2. Empieza en plan mode y espera mi OK.
1. Comprueba si mi .env.local tiene las variables de .env.example. Di solo si existen, nunca sus valores.
2. Publica en un canal de prueba de Firebase Hosting (firebase hosting:channel:deploy chigui2), nunca en producción todavía.
3. Prueba el canal: instalación en el móvil, modo avión, y paso desde la versión antigua con un chat ya guardado.
4. Backend en Render: dame la lista de cambios que debo hacer yo en el panel (GEMINI_MODEL=gemini-3.5-flash-lite, ALLOWED_ORIGINS, Root Directory). La web antigua usa /api/chat, que ya no existe: explica en qué orden desplegar para no romperla.
5. Escribe los pasos para volver atrás en menos de cinco minutos.
Solo cuando yo escriba «publica», despliega a producción.
```

**Apruebas si:** abre en modo avión en tu móvil y tus chats antiguos siguen ahí.

## Fase 3: fotos e idiomas en móviles de verdad

En el ordenador de pruebas funciona. Falta verlo en teléfonos reales y con fotos reales.

```text
Vamos a medir la traducción y el lector de fotos en dispositivos reales. Lee CLAUDE.md.
1. Pídeme 30 fotos mías: cartas, carteles, horarios, etiquetas y tickets, algunas torcidas, con poca luz o reflejos. Guárdalas fuera de git.
2. Escribe a mano, conmigo, el texto correcto de cada una. Mide palabras bien leídas y tiempo en mi Android y en un iPhone.
3. Compara el lector actual (PP-OCRv6 tiny) con el small, que pesa unas cinco veces más. Quédate con el pequeño salvo que falle mucho más.
4. Haz 20 frases por idioma en los dos sentidos y pasa las del español por revisor-espanol. Lo que el traductor lea al pie de la letra va a signs.ts con su test.
5. Prueba: descarga cortada a la mitad, móvil sin espacio, modo avión y tres idiomas seguidos.
6. Copia los modelos a un almacenamiento nuestro, con los mismos SHA-256, y añádelo como primer origen en packs.ts. Dime antes cuánto costaría.
```

## Fase 4: medir la IA dentro del dispositivo

Sigue sin probarse, porque necesita una tarjeta gráfica real.

```text
Evalúa los dos modelos locales de frontend/src/brains/device.ts en este equipo, con Chrome y GPU real.
1. Escribe un banco de 60 preguntas que el motor NO sepa contestar (confident: false), repartidas entre traducción, matices, cultura y corrección. Guárdalo en frontend/tests/eval/.
2. Para cada modelo mide: tamaño real de la descarga, tiempo de carga con y sin caché, primera palabra, palabras por segundo y memoria.
3. Pasa las respuestas por revisor-espanol y clasifícalas: correcta, imprecisa o falsa.
4. Prueba en modo avión después de descargar.
5. Recomienda: dejar los dos, dejar uno, cambiarlo por otro de la lista de WebLLM o quitar la función. Un modelo con más del 10 % de respuestas falsas no se queda.
No cambies código hasta que yo elija.
```

## Fase 5: triplicar lo que sabe sin red

Es la fase que más mejora la app. Repítela por temas.

```text
Amplía el contenido del motor. Tema de esta tanda: [TRABAJO / SALIR DE NOCHE / PISO Y PAPELEO / CITAS / MÉDICO].
1. Propón 80 frases, 60 palabras, 10 verbos y 2 escenas de cinco turnos. Enséñame la lista ANTES de tocar archivos.
2. Marca con [?] cualquier uso regional que no tengas claro. Yo decido esos.
3. Pásalo por revisor-espanol y corrige.
4. Intégralo con tests: cada entrada se encuentra a sí misma, las escenas se ganan con sus ejemplos y las reglas no tocan frases correctas.
5. Escribe 40 preguntas como las haría un angloparlante real, con faltas. Dame el porcentaje resuelto antes y después.
```

## Fase 6: lo que ya merece la pena cuando haya usuarios

- **Copia entre dispositivos:** opcional, con Firestore y las reglas que ya tienes. Sin cuenta, todo sigue igual.
- **Voz sin red:** reconocimiento local con Whisper pequeño para los navegadores que no lo traen.
- **Google Play:** la app web empaquetada, sin reescribir nada.
- **Preguntas falladas:** guardarlas en el dispositivo y dejar que la persona te las envíe si quiere. Es la mejor lista de tareas para la fase 5.
