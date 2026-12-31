# ¿Quién es quién? Online

Juego web multijugador en tiempo real con salas, imágenes y nombres personalizados, turnos de 50 segundos y libreta privada.

## Ejecutar en tu ordenador
1. Instala Node.js (versión 18 o superior).
2. Abre una terminal en esta carpeta.
3. Ejecuta `npm install`.
4. Ejecuta `npm start`.
5. Abre `http://localhost:3000` en el navegador.

Para jugar con otras personas por Internet, despliega esta carpeta en un servicio que permita ejecutar Node.js (por ejemplo Render, Railway o un VPS). Comparte la URL pública y el código de sala. No basta con abrir el HTML como archivo local: el servidor debe estar encendido.

## Reglas y privacidad
- Máximo 8 jugadores por sala.
- Cada jugador sube una imagen y un nombre.
- Turnos de 50 segundos; una respuesta incorrecta o el tiempo agotado pasa el turno.
- La libreta se guarda en el almacenamiento local del navegador y no se envía al servidor.
- Las salas viven en memoria: si reinicias el servidor, desaparecen.
- Prototipo inicial: el objetivo de adivinanza es el personaje de otro jugador; la validación compara el nombre exacto (sin distinguir mayúsculas).
