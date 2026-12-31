<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<title>LOS JUEGOS DE CLINTY</title>
<script src="/socket.io/socket.io.js"></script><script src="https://cdnjs.cloudflare.com/ajax/libs/gifshot/0.4.5/gifshot.min.js"></script>
<style>
:root{--bg:#10101b;--panel:#1b1b2b;--panel2:#24243a;--text:#f4f2ff;--muted:#aaa8c4;--purple:#a879ff;--cyan:#62dff2;--green:#65e8a5;--border:#393650}
*{box-sizing:border-box} body{margin:0;background:radial-gradient(circle at top,#252044,#10101b 55%);color:var(--text);font-family:system-ui,Segoe UI,sans-serif;min-height:100vh} .wrap{width:min(1120px,94%);max-width:1120px;min-width:0;margin:24px auto} header,.panel{min-width:0;max-width:100%;background:rgba(27,27,43,.96);border:1px solid var(--border);border-radius:18px;padding:20px;margin-bottom:16px;box-shadow:0 12px 35px #0004} header{display:flex;justify-content:space-between;align-items:center;gap:12px;flex-wrap:wrap} h1,h2,h3,p{margin-top:0} h1{margin-bottom:4px} .muted,.small{color:var(--muted)} .small{font-size:.88rem} button,input,select,textarea{font:inherit;border-radius:10px;border:1px solid var(--border);padding:10px 13px} button{background:var(--purple);color:#171124;font-weight:750;cursor:pointer;border:0} button.secondary{background:#35334b;color:var(--text);border:1px solid var(--border)} button:disabled{opacity:.45;cursor:not-allowed} input,select,textarea{background:#11111d;color:var(--text);width:100%;max-width:100%;min-width:0;margin:5px 0 12px}input[type="range"]{width:100%;min-width:0} label{display:block;color:var(--muted);font-size:.9rem} .row{display:flex;gap:10px;align-items:center;flex-wrap:wrap} .row>*{flex:1;min-width:0}.row input[type="range"]{width:100%;min-width:0}.row label{min-width:0} .hidden{display:none!important} .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(170px,1fr));gap:12px} .player,.shop-item,.achievement{background:var(--panel2);border:1px solid var(--border);border-radius:14px;padding:14px;text-align:center;min-width:0} .avatar{width:78px;height:78px;object-fit:cover;border-radius:50%;border:3px solid var(--purple);background:#333;display:inline-flex;align-items:center;justify-content:center} .character{width:100%;max-width:160px;height:140px;object-fit:contain;background:#151522;border-radius:10px} .character-name{font-weight:750;color:var(--cyan);margin:8px 0} .mystery{font-size:38px;padding:22px} .badge{display:inline-block;background:#4a356e;color:#eadcff;border-radius:20px;padding:4px 10px;font-size:.8rem} .shop-icon,.achievement-icon{font-size:32px} .shop-price{color:#d2a9ff;font-weight:700;margin:10px 0} .equipped,.unlocked{border-color:var(--green)} .achievement-progress{height:8px;background:#111;border-radius:8px;overflow:hidden;margin:10px 0} .achievement-progress>div{height:100%;background:var(--green)} .toolbar{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px} #drawCanvas{width:min(100%,520px);height:auto;aspect-ratio:1/1;background:white;border:2px solid #777;border-radius:10px;touch-action:none;display:block;margin:10px auto} .tool-active{outline:2px solid var(--cyan)} #toast{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#30244b;border:1px solid var(--purple);padding:12px 18px;border-radius:12px;z-index:20;max-width:90%;box-shadow:0 8px 30px #0008} .nav{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:16px} .rank-row{display:flex;justify-content:space-between;gap:10px;padding:10px;border-bottom:1px solid var(--border)} .sticker-display{font-size:26px} .status{font-size:.85rem;color:var(--cyan)} #gardenGrid .shop-item{min-height:220px} #gardenSeedStock{gap:8px} #clickerPanel{position:fixed;right:18px;top:42%;transform:translateY(-50%);z-index:30;width:190px;background:rgba(27,27,43,.98);border:1px solid var(--purple);border-radius:16px;padding:14px;box-shadow:0 12px 35px #0009;text-align:center} #clickerButton{width:100%;min-height:76px;font-size:1.35rem;margin:10px 0;touch-action:manipulation} #clickerButton:active{transform:scale(.96)} #clickerPanel .small{line-height:1.4} @media(max-width:760px){#clickerPanel{top:auto;bottom:12px;right:12px;transform:none;width:150px;padding:10px}#clickerButton{min-height:54px;font-size:1.05rem;margin:6px 0}.wrap{padding-bottom:155px}}
#garticCanvas,#escribilloCanvas{width:min(100%,700px);height:auto;aspect-ratio:5/3;background:#fff;border:2px solid #777;border-radius:12px;display:block;margin:12px auto;touch-action:none} .album-chain{background:var(--panel2);border:1px solid var(--border);border-radius:14px;padding:14px;margin:12px 0}.album-entry{display:inline-flex;flex-direction:column;vertical-align:top;gap:6px;max-width:180px;margin:6px;padding:8px;background:#171725;border-radius:10px}.album-entry img{width:min(100%,520px);height:auto;max-height:520px;object-fit:contain;background:white;border-radius:8px}.album-entry{display:flex;max-width:100%;width:100%;margin:10px 0}#escribilloShownDrawing{display:block;object-fit:contain;margin:12px auto;border-radius:12px}.gartic-countdown{font-size:1.4rem;font-weight:850;color:var(--cyan);text-align:center}.gartic-countdown.low{color:#ff6969;animation:pulse .5s infinite alternate}@keyframes pulse{to{transform:scale(1.08)}}@media(max-width:760px){.wrap{width:96%}}
</style>
</head>
<body>
<div class="wrap">
<header><div><h1>🎮 LOS JUEGOS DE CLINTY</h1><div class="muted">Juega, dibuja y ríete con tus amigos</div></div><div><div class="status" id="connectionStatus">Conectando…</div><label style="min-width:190px">Idioma / Language<select id="languageSelect"><option value="es">Castellano</option><option value="ca">Català</option><option value="en">English</option><option value="ja">日本語</option><option value="fr">Français</option><option value="it">Italiano</option><option value="zh">中文</option><option value="gl">Galego</option><option value="eu">Euskara</option><option value="pt">Português</option></select></label><label id="dialectWrap" style="min-width:190px">Variante del español<select id="dialectSelect"><option value="es">España</option><option value="mx">México</option><option value="ar">Argentina</option><option value="bo">Bolivia</option><option value="cl">Chile</option><option value="co">Colombia</option><option value="cr">Costa Rica</option><option value="cu">Cuba</option><option value="do">República Dominicana</option><option value="ec">Ecuador</option><option value="sv">El Salvador</option><option value="gt">Guatemala</option><option value="hn">Honduras</option><option value="ni">Nicaragua</option><option value="pa">Panamá</option><option value="py">Paraguay</option><option value="pe">Perú</option><option value="pr">Puerto Rico</option><option value="uy">Uruguay</option><option value="ve">Venezuela</option><option value="latam">Español latinoamericano neutro</option></select><span id="dialectSample" class="small muted"></span></label><strong>💜 <span id="coinBalance">0</span> Gastersitos</strong><div class="small" id="profileStats"></div></div></header>
<nav class="nav"><button id="navGame">Juego</button><button id="mainMenuBtn" class="secondary">🏠 Menú principal</button><button id="navShop" class="secondary">Tienda</button><button id="navInventory" class="secondary">Inventario</button><button id="navAchievements" class="secondary">Logros</button><button id="navGarden" class="secondary">🌱 Huerto</button><button id="navDino" class="secondary">🦖 Dino Run</button><button id="navSnake" class="secondary">🐍 Serpiente</button><button id="playEquippedSoundBtn" class="secondary">🔊 Reproducir mi sonido</button></nav>
<section id="gamePage">
<div id="home" class="panel"><h2>Entrar a una sala</h2><label>Tu nombre</label><input id="playerName" maxlength="20" placeholder="Jugador"><label>Modo de juego para la nueva sala</label><select id="gameModeSelect"><option value="who">🎭 ¿Quién es Quién?</option><option value="gartic">✏️ Gartic Phone</option><option value="escribillo">📝 Escribillo</option></select><div class="row"><button id="createBtn">Crear sala</button><div><label>Código de sala</label><input id="roomCode" maxlength="5" placeholder="ABCDE"></div><button id="joinBtn">Unirse</button></div><p id="homeMsg" class="small"></p></div>
<div id="lobby" class="panel hidden"><div class="row"><div><h2>Sala <span id="codeDisplay"></span></h2><p id="lobbyInfo" class="muted"></p></div><button id="copyBtn" class="secondary">Copiar código</button></div><h3>Jugadores</h3><div id="lobbyPlayers" class="grid"></div><hr><div id="whoLobbyControls"><h3>Tu personaje</h3><div class="row"><div><label>Nombre del personaje</label><input id="charName" maxlength="32" placeholder="Nombre"></div><div><label>Imagen</label><input id="charImage" type="file" accept="image/*"></div><button id="addCardBtn">Guardar personaje</button></div><p id="cardMsg" class="small"></p></div><div id="garticLobbyControls" class="hidden"><h3>✏️ Configuración de Gartic Phone</h3><label>Modo de partida</label><select id="garticModeSelect"><option value="normal">Normal — Frase, dibujo y adivinanza</option><option value="ice">Rompehielos — Compartir frases</option><option value="masterpiece">🏆 Obra Maestra — Un dibujo libre con mucho tiempo</option></select><div class="row"><label>Tiempo para escribir<select id="garticWriteTime"><option value="30">30 segundos</option><option value="60">1 minuto</option><option value="90">90 segundos</option><option value="120" selected>2 minutos</option><option value="180">3 minutos</option><option value="300">5 minutos</option></select></label><label>Tiempo para dibujar<select id="garticDrawTime"><option value="30">30 segundos</option><option value="60" selected>1 minuto</option><option value="90">90 segundos</option><option value="120">2 minutos</option><option value="180">3 minutos</option><option value="300">5 minutos</option><option value="600">10 minutos</option><option value="900">15 minutos</option></select></label></div><button id="saveGarticTimers" class="secondary">Guardar tiempos</button><p class="small muted">Solo el anfitrión puede cambiar el modo y los tiempos.</p></div><div id="escribilloLobbyControls" class="hidden"><h3>📝 Configuración de Escribillo</h3><label>Lista de palabras (separadas por comas)</label><textarea id="escribilloWords" rows="3" placeholder="manzana, pera, naranja, bicicleta, castillo"></textarea><div class="row"><label>Tiempo por ronda<select id="escribilloTime"><option value="30">30 segundos</option><option value="45">45 segundos</option><option value="60">1 minuto</option><option value="75" selected>1 min 15 s</option><option value="90">90 segundos</option><option value="120">2 minutos</option><option value="180">3 minutos</option></select></label><label>Cantidad de pistas<select id="escribilloClues"><option value="0">Sin pistas</option><option value="1">1 pista</option><option value="2">2 pistas</option><option value="3" selected>3 pistas</option><option value="4">4 pistas</option><option value="5">5 pistas</option></select></label><label>Cantidad de rondas<select id="escribilloRounds"><option value="1">1 ronda</option><option value="2">2 rondas</option><option value="3" selected>3 rondas</option><option value="4">4 rondas</option><option value="5">5 rondas</option><option value="6">6 rondas</option><option value="8">8 rondas</option><option value="10">10 rondas</option></select></label></div><button id="saveEscribilloConfig" class="secondary">Guardar configuración</button><p class="small muted">Cada jugador dibujará una vez por ronda. El creador configura la partida.</p></div><section class="panel"><h2>🎨 Editor de avatar</h2><div class="toolbar"><button id="pencilTool" class="tool-active">Lápiz</button><button id="bucketTool" class="secondary">Relleno</button><button id="undoBtn" class="secondary">Deshacer</button><button id="clearCanvas" class="secondary">Limpiar</button></div><div class="row"><label>Color<input id="brushColor" type="color" value="#6b42a8"></label><label>Tamaño<input id="brushSize" type="range" min="1" max="30" value="5"></label></div><canvas id="drawCanvas" width="400" height="400"></canvas><button id="saveAvatar">Guardar avatar en la sala</button><p id="avatarMsg" class="small"></p></section><div id="hostStart"><button id="startBtn" disabled>Empezar partida</button></div><div id="giftPanel" class="panel hidden"><h3>🎁 Regalar Gastersitos</h3><div class="row"><select id="giftTarget"></select><input id="giftAmount" type="number" min="1" max="10000" value="10"><button id="giftBtn">Enviar regalo</button></div><p id="giftMessage" class="small"></p></div></div>
<div id="game" class="panel hidden"><div id="whoGameUI"><div class="row"><h2>Ronda <span id="roundNumber">1</span></h2><h2>⏱ <span id="timer">60</span></h2></div><p>Turno de: <strong id="turnName">—</strong></p><p id="gameMsg" class="muted"></p><div id="gamePlayers" class="grid"></div><div id="guessArea" class="row"><input id="guessInput" placeholder="¿Quién eres?"><button id="guessBtn">Adivinar</button></div><div id="waitingArea" class="panel hidden">Espera tu turno…</div><div id="finishedArea" class="panel hidden"><h2 id="finishTitle">Partida terminada</h2><p id="finishText"></p><div id="finalRanking"></div><button id="newGameBtn" class="hidden">Nueva partida</button><p id="hostWait" class="small"></p></div><textarea id="notes" rows="3" placeholder="Tus notas privadas…"></textarea><button id="clearNotes" class="secondary">Borrar notas</button></div><div id="garticGameUI" class="hidden"><h2>✏️ Gartic Phone</h2><p id="garticStatus" class="muted"></p><div id="garticCountdown" class="gartic-countdown">--:--</div><div id="garticPromptPhase" class="hidden"><h3>Escribe una frase</h3><p class="small">Puede ser una idea divertida o una situación absurda. Los demás la dibujarán.</p><input id="garticPhrase" maxlength="240" placeholder="Escribe tu frase..."><button id="garticPhraseBtn">Enviar frase</button></div><div id="garticDrawPhase" class="hidden"><h3>Dibuja esta frase</h3><p id="garticSourcePhrase" class="badge"></p><canvas id="garticCanvas" width="700" height="420"></canvas><div class="toolbar"><button id="garticPencil">✏️ Lápiz</button><button id="garticErase" class="secondary">Goma</button><button id="garticFill" class="secondary">🪣 Cubo</button><button id="garticUndo" class="secondary">↶ Undo</button><button id="garticClear" class="secondary">Limpiar</button><input id="garticColor" type="color" value="#222222" style="width:65px"><label style="min-width:170px">Opacidad <input id="garticOpacity" type="range" min="10" max="100" value="100"></label><label style="min-width:170px">Tamaño del lápiz <input id="garticBrushSize" type="range" min="1" max="40" value="6"><span id="garticBrushSizeValue">6 px</span></label></div><button id="garticDrawSubmit">Enviar dibujo</button></div><div id="garticDescribePhase" class="hidden"><h3>📝 Describe este dibujo</h3><img id="garticDescribeDrawing" class="character" style="max-width:500px;height:auto;background:white"><textarea id="garticDescribeText" maxlength="240" placeholder="Describe lo que ves..."></textarea><button id="garticDescribeBtn">Enviar descripción</button></div><div id="garticGuessPhase" class="hidden"><h3>¿Qué representa este dibujo?</h3><img id="garticShownDrawing" class="character" style="max-width:500px;height:auto;background:white"><input id="garticGuessText" maxlength="240" placeholder="Escribe tu respuesta..."><button id="garticGuessBtn">Enviar respuesta</button></div><div id="garticIcePhase" class="hidden"><h3>🧊 Rompehielos</h3><p class="small">Esta frase se muestra a todos, incluida la persona que la escribió.</p><div id="garticIcePhrase" class="panel" style="font-size:1.3rem;text-align:center"></div><p id="garticIceAuthor" class="muted"></p><button id="garticNextIce" class="hidden">Siguiente frase</button></div><div id="garticWaiting" class="panel hidden">Esperando a los demás jugadores…</div><div id="garticAlbum" class="hidden"><h3>📖 Álbum de la partida</h3><div id="garticOwnPhrase" class="panel hidden" style="border:2px solid var(--cyan);text-align:center"><h3>🧊 ¡Y esta era tu frase!</h3><p id="garticOwnPhraseText" style="font-size:1.2rem;font-weight:700"></p><p class="small muted">Esta es la frase que escribiste al principio de Rompehielos.</p></div><p class="small">Cada jugador tiene su propio álbum. El anfitrión decide cuándo revelar cada parte.</p><label id="garticAlbumPickerWrap" class="hidden">Seleccionar álbum<select id="garticAlbumPicker"></select></label><p id="garticAlbumOwner" class="small"></p><div id="garticAlbumContent"></div><button id="garticReveal" class="hidden">👁️ Mostrar siguiente</button><button id="garticDownloadGif" class="secondary">⬇️ Descargar mi álbum en GIF</button><button id="garticNewGame" class="hidden">Nueva partida</button></div></div><div id="escribilloGameUI" class="hidden">
<h2>📝 Escribillo</h2><div class="row"><h3 id="escribilloRound">Ronda 1</h3><h2 class="gartic-countdown" id="escribilloCountdown"></h2></div>
<p id="escribilloStatus" class="muted"></p><h3>Jugadores</h3><div id="escribilloPlayers" class="grid"></div>
<div id="escribilloChoose" class="hidden"><h3>Elige una palabra para dibujar</h3><p>Los demás tendrán que adivinarla.</p><div id="escribilloOptions" class="toolbar"></div></div>
<div id="escribilloDraw" class="hidden"><h3>Dibuja la palabra elegida</h3><p class="badge">Tu palabra: <strong id="escribilloSecretWord"></strong></p><div class="toolbar"><button id="ePencil" class="tool-active">✏️ Lápiz</button><button id="eFill" class="secondary">🪣 Cubo</button><button id="eEraser" class="secondary">🧽 Goma</button><button id="eUndo" class="secondary">↶ Undo</button><button id="eClear" class="secondary">🗑️ Limpiar papel</button></div><div class="row"><label>Color<input id="eColor" type="color" value="#222222"></label><label>Tamaño <span id="eSizeValue">6 px</span><input id="eSize" type="range" min="1" max="45" value="6"></label><label>Opacidad <span id="eOpacityValue">100%</span><input id="eOpacity" type="range" min="5" max="100" value="100"></label></div><canvas id="escribilloCanvas" width="700" height="420"></canvas><button id="escribilloSendDrawing">Enviar dibujo</button></div>
<div id="escribilloObserve" class="hidden"><h3>¿Qué está dibujando?</h3><p class="small">Pista: <strong id="escribilloMask">_ _ _</strong> <span id="escribilloCharCount" class="badge">(0)</span></p><canvas id="escribilloObserveCanvas" width="700" height="420" style="width:min(100%,700px);height:auto;aspect-ratio:5/3;background:white;border:2px solid #777;border-radius:12px;display:block;margin:12px auto"></canvas><div id="escribilloGuessArea"><input id="escribilloGuessInput" maxlength="80" placeholder="Escribe la palabra..."><button id="escribilloGuessBtn">Adivinar</button></div><h4>Intentos de los jugadores</h4><div id="escribilloAttempts" class="panel small"></div><p id="escribilloGuessStatus" class="small"></p></div>
<div id="escribilloVote" class="hidden"><h3>¿Qué te ha parecido el dibujo?</h3><button id="escribilloLike">👍 Like (+5)</button> <button id="escribilloDislike" class="secondary">👎 Dislike (-5)</button><p id="escribilloVoteStatus" class="small"></p></div>
<div id="escribilloPodium" class="hidden"><h2>🏆 Podio de Escribillo</h2><div id="escribilloRanking"></div><button id="escribilloNewGame" class="hidden">Nueva partida</button></div>
</div></div>
</section>
<aside id="clickerPanel" class="hidden" aria-label="Minijuego clicker">
    <strong>🖱️ Clicker</strong>
    <div class="small muted">¡Haz clic mientras esperas!</div>
    <button id="clickerButton">💜 CLICK</button>
    <div class="small">Clics pendientes: <strong id="clickerPending">0</strong></div>
    <div class="small muted">Cada 100 clics acumulados = 1 Gastersito</div>
    <p id="clickerMessage" class="small"></p>
</aside>
<section id="shopPage" class="panel hidden"><h2>🛍️ Tienda</h2><div class="toolbar"><button class="categoryBtn" data-category="all">Todo</button><button class="categoryBtn secondary" data-category="sounds">Sonidos</button><button class="categoryBtn secondary" data-category="stickers">Pegatinas</button><button class="categoryBtn secondary" data-category="frames">Marcos</button><button class="categoryBtn secondary" data-category="seeds">🌱 Semillas</button></div><div id="shopGrid" class="grid"></div><p id="shopMessage" class="small"></p></section>
<section id="inventoryPage" class="panel hidden"><h2>🎒 Inventario</h2><div id="inventoryGrid" class="grid"></div><p id="inventoryMessage" class="small"></p></section>
<section id="achievementsPage" class="panel hidden"><h2>🏆 Logros</h2><div id="achievementGrid" class="grid"></div></section>
<section id="gardenPage" class="panel hidden">
<h2>🌱 Mi huerto</h2>
<p class="muted">Compra semillas en la tienda, plántalas y vuelve cuando estén listas para vender la cosecha.</p>
<div id="gardenSeedStock" class="toolbar"></div>
<div id="gardenGrid" class="grid"></div>
<p id="gardenMessage" class="small"></p>
</section>
<section id="snakePage" class="panel hidden"><h2>🐍 Clinty Snake</h2><p class="muted">¡Recoge monedas moradas para ganar Gastersitos mientras esperas!</p><canvas id="snakeCanvas" width="600" height="400" style="width:min(100%,600px);background:#101820;border:2px solid var(--border);border-radius:12px;display:block;margin:12px auto;touch-action:pan-y"></canvas><div class="row"><strong>Puntos: <span id="snakeScore">0</span></strong><button id="snakeStart">Empezar / Reiniciar</button><button id="snakeClaim" class="secondary">Canjear monedas</button></div><p id="snakeMessage" class="small">Usa las flechas o WASD para moverte.</p></section>
<section id="dinoPage" class="panel hidden"><h2>🦖 Clinty Dino Run</h2><p class="muted">Juega mientras esperas en cualquier modo. Cada 100 puntos equivalen a 1 Gastersito.</p><canvas id="dinoCanvas" width="760" height="230" style="width:100%;background:#f5f2e8;border-radius:12px;touch-action:manipulation"></canvas><div class="row"><strong>Puntos: <span id="dinoScore">0</span></strong><button id="dinoStart">Empezar / Reiniciar</button><button id="dinoClaim" class="secondary">Canjear puntos</button></div><p id="dinoMessage" class="small">Pulsa ESPACIO, ↑ o toca para saltar.</p></section>

</div><div id="toast" class="hidden"></div>
<script>
// Estado principal de la aplicación
const $ = id => document.getElementById(id);
const socket = io();
let room = null;
let profile = null;
let profileReady = false;
function readProfileCookie(){
    const match=document.cookie.match(/(?:^|; )qq_profile_id=([^;]+)/);
    return match?decodeURIComponent(match[1]):null;
}
let profileId = localStorage.getItem("quienquien_profile_id") || readProfileCookie();
if (!profileId) {
    profileId = (crypto.randomUUID ? crypto.randomUUID() : "profile-" + Date.now() + "-" + Math.random().toString(36).slice(2));
}
localStorage.setItem("quienquien_profile_id",profileId);
document.cookie="qq_profile_id="+encodeURIComponent(profileId)+"; Max-Age=315360000; Path=/; SameSite=Lax";
let currentCategory = "all";
let undoStack = [];
let tool = "pencil";
let drawing = false;
let lastPoint = null;
let timerLoop = null;

function esc(value) {
    return String(value ?? "").replace(/[&<>\"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'\"':"&quot;", "'":"&#39;"}[ch]));
}
function toast(message) {
    const el = $("toast");
    if (!el) return;
    el.textContent = String(message ?? "");
    el.classList.remove("hidden");
    clearTimeout(el._hideTimer);
    el._hideTimer = setTimeout(() => el.classList.add("hidden"), 3200);
}
const UI_TRANSLATIONS={
 es:{game:"Juego",home:"🏠 Menú principal",shop:"Tienda",inventory:"Inventario",achievements:"Logros",garden:"🌱 Huerto",dino:"🦖 Dino Run",snake:"🐍 Serpiente",guess:"Adivinar"},
 ca:{game:"Joc",home:"🏠 Menú principal",shop:"Botiga",inventory:"Inventari",achievements:"Assoliments",garden:"🌱 Hort",dino:"🦖 Dino Run",snake:"🐍 Serp",guess:"Endevinar"},
 en:{game:"Game",home:"🏠 Main menu",shop:"Shop",inventory:"Inventory",achievements:"Achievements",garden:"🌱 Garden",dino:"🦖 Dino Run",snake:"🐍 Snake",guess:"Guess"},
 ja:{game:"ゲーム",home:"🏠 メインメニュー",shop:"ショップ",inventory:"持ち物",achievements:"実績",garden:"🌱 庭",dino:"🦖 Dino Run",snake:"🐍 スネーク",guess:"当てる"},
 fr:{game:"Jeu",home:"🏠 Menu principal",shop:"Boutique",inventory:"Inventaire",achievements:"Succès",garden:"🌱 Jardin",dino:"🦖 Dino Run",snake:"🐍 Serpent",guess:"Deviner"},
 it:{game:"Gioco",home:"🏠 Menu principale",shop:"Negozio",inventory:"Inventario",achievements:"Obiettivi",garden:"🌱 Orto",dino:"🦖 Dino Run",snake:"🐍 Serpente",guess:"Indovina"},
 zh:{game:"游戏",home:"🏠 主菜单",shop:"商店",inventory:"背包",achievements:"成就",garden:"🌱 花园",dino:"🦖 Dino Run",snake:"🐍 贪吃蛇",guess:"猜测"},
 gl:{game:"Xogo",home:"🏠 Menú principal",shop:"Tenda",inventory:"Inventario",achievements:"Logros",garden:"🌱 Horta",dino:"🦖 Dino Run",snake:"🐍 Serpe",guess:"Adiviñar"},
 eu:{game:"Jokoa",home:"🏠 Menu nagusia",shop:"Denda",inventory:"Inbentarioa",achievements:"Lorpenak",garden:"🌱 Baratzea",dino:"🦖 Dino Run",snake:"🐍 Sugea",guess:"Asmatu"},
 pt:{game:"Jogo",home:"🏠 Menu principal",shop:"Loja",inventory:"Inventário",achievements:"Conquistas",garden:"🌱 Horta",dino:"🦖 Dino Run",snake:"🐍 Cobrinha",guess:"Adivinhar"}
};
const DIALECT_WORDS={
 es:{sample:"¡Genial!"},mx:{sample:"¡Qué padre!",friend:"cuate",cool:"chido"},ar:{sample:"¡Buenísimo, che!",friend:"che",cool:"copado"},bo:{sample:"¡Qué macana!",friend:"casero",cool:"bárbaro"},cl:{sample:"¡Bacán, po!",friend:"weón",cool:"bacán"},co:{sample:"¡Qué chévere!",friend:"parce",cool:"chévere"},cr:{sample:"¡Pura vida!",friend:"mae",cool:"tuanis"},cu:{sample:"¡Qué bolá!",friend:"asere",cool:"chévere"},do:{sample:"¡Qué jevi!",friend:"manín",cool:"jevi"},ec:{sample:"¡Qué bacán!",friend:"ñaño",cool:"bacán"},sv:{sample:"¡Qué chivo!",friend:" chero",cool:"chivo"},gt:{sample:"¡Qué chilero!",friend:"mano",cool:"chilero"},hn:{sample:"¡Qué macizo!",friend:"maje",cool:"macizo"},ni:{sample:"¡Qué tuani!",friend:"maje",cool:"tuani"},pa:{sample:"¡Qué xopa!",friend:"fren",cool:"priti"},py:{sample:"¡Qué purete!",friend:"amigo",cool:"purete"},pe:{sample:"¡Qué chévere!",friend:"causa",cool:"chévere"},pr:{sample:"¡Está brutal!",friend:" pana",cool:"brutal"},uy:{sample:"¡De más, bo!",friend:"bo",cool:"de más"},ve:{sample:"¡Qué fino!",friend:"pana",cool:"chévere"},latam:{sample:"¡Qué chévere!",friend:"amigo",cool:"genial"}};
function applyLanguage(){const lang=localStorage.getItem("clinty_language")||"es",dialect=localStorage.getItem("clinty_dialect")||"es";$("languageSelect").value=lang;$("dialectSelect").value=dialect;$("dialectWrap").classList.toggle("hidden",lang!=="es");if($("dialectSample"))$("dialectSample").textContent=lang==="es"?`Modismo: ${DIALECT_WORDS[dialect]?.sample||"¡Genial!"}`:"";const t=UI_TRANSLATIONS[lang]||UI_TRANSLATIONS.es;const labels=[["navGame",t.game],["mainMenuBtn",t.home],["navShop",t.shop],["navInventory",t.inventory],["navAchievements",t.achievements],["navGarden",t.garden],["navDino",t.dino],["navSnake",t.snake]];for(const [id,value] of labels)if($(id))$(id).textContent=value;document.documentElement.lang=lang;}
$("languageSelect").addEventListener("change",()=>{localStorage.setItem("clinty_language",$("languageSelect").value);applyLanguage();});
$("dialectSelect").addEventListener("change",()=>{localStorage.setItem("clinty_dialect",$("dialectSelect").value);applyLanguage();});
applyLanguage();

function updateProfile() {
    if (!profile) return;
    $("coinBalance").textContent = Number(profile.coins || 0).toLocaleString("es-ES");
    $("profileStats").textContent = `Partidas: ${profile.totalGames || 0} · Aciertos: ${profile.totalGuesses || 0} · Victorias: ${profile.totalWins || 0}`;
}
function refreshProfile() {
    if (!socket.connected) return;
    socket.emit("profile:get", { profileId }, result => {
        if (!result?.ok) return;
        profile = result.profile;
        profileReady = true;
        updateProfile();
        renderShop();
        renderInventory();
        renderAchievements();
        renderGarden();
    });
}
setInterval(()=>{if(room?.mode==="escribillo"&&room.started)renderEscribillo();},500);
socket.on("connect", () => {
    $("connectionStatus").textContent = "Conectado";
    refreshProfile();
});
socket.on("disconnect", () => {
    $("connectionStatus").textContent = "Desconectado · reconectando…";
});
socket.on("coins:gifted", data => {
    if (data?.profile) profile = data.profile;
    profileReady = !!profile;
    updateProfile();
    renderShop();
    renderInventory();
    renderAchievements();
    renderGarden();
    toast(`🎁 Has recibido ${Number(data?.amount || 0).toLocaleString("es-ES")} Gastersitos de ${data?.from || "el anfitrión"}.`);
});
socket.on("achievements:unlocked", data => {
    if (data?.profile) profile = data.profile;
    else if (data?.achievement) refreshProfile();
    profileReady = !!profile;
    updateProfile();
    renderAchievements();
    renderShop();
    renderInventory();
    renderGarden();
    const names = data?.achievements?.map(a => a.name) || [data?.achievement?.name].filter(Boolean);
    if (names.length) toast("🏆 Logro desbloqueado: " + names.join(", "));
});

function navigate(page){
    $("gamePage").classList.toggle("hidden",page!=="game");
    $("shopPage").classList.toggle("hidden",page!=="shop");
    $("inventoryPage").classList.toggle("hidden",page!=="inventory");
    $("achievementsPage").classList.toggle("hidden",page!=="achievements");
    $("gardenPage").classList.toggle("hidden",page!=="garden");
    $("dinoPage").classList.toggle("hidden",page!=="dino");
    $("snakePage").classList.toggle("hidden",page!=="snake");

    $("navGame").className=page==="game"?"":"secondary";
    $("navShop").className=page==="shop"?"":"secondary";
    $("navInventory").className=page==="inventory"?"":"secondary";
    $("navAchievements").className=page==="achievements"?"":"secondary";
    $("navGarden").className=page==="garden"?"":"secondary";
    $("navDino").className=page==="dino"?"":"secondary";
    $("navSnake").className=page==="snake"?"":"secondary";
    if(page==="garden")renderGarden();
}

$("navGame").onclick=()=>navigate("game");
$("mainMenuBtn").onclick=()=>{if(room&&!room.finished&&!confirm("¿Salir de la sala y volver al menú principal?"))return;socket.emit("room:leave",{},()=>{});room=null;show("home");navigate("game");updateClickerUI();};
$("navShop").onclick=()=>navigate("shop");
$("navInventory").onclick=()=>navigate("inventory");
$("navAchievements").onclick=()=>navigate("achievements");
$("navGarden").onclick=()=>navigate("garden");
$("navDino").onclick=()=>navigate("dino");
$("navSnake").onclick=()=>navigate("snake");
$("playEquippedSoundBtn").onclick=sendEquippedSound;

// BOTIGA
function renderShop(){
    if(!profile)return;

    const items=profile.catalog.filter(i=>
        currentCategory==="all"||i.category===currentCategory
    );

    $("shopGrid").innerHTML=items.map(item=>{
        const isSeed=item.category==="seeds";
        const owned=!isSeed&&profile.inventory.includes(item.id);
        const seedCount=isSeed?Number(profile.seeds?.[item.crop]||0):0;
        const equipped=Object.values(profile.equipped).includes(item.id);

        return `
        <div class="shop-item ${equipped?"equipped":""}">
            <div class="shop-icon">${esc(item.icon)}</div>
            <h3>${esc(item.name)}</h3>
            <div class="small muted">${esc(item.description)}</div>
            <div class="shop-price">💜 ${item.price} Gastersitos</div>
            ${isSeed?`<div class="small">Tienes: ${seedCount}</div>`:""}
            ${item.category==="sounds"?`<button class="secondary" data-preview-sound="${esc(item.id)}">▶ Probar sonido</button>`:""}
            <button ${owned?"disabled":""} data-buy="${esc(item.id)}">
                ${isSeed?"COMPRAR SEMILLA":owned?"✓ DESBLOQUEADO":"COMPRAR"}
            </button>
        </div>`;
    }).join("");

    $("shopGrid").querySelectorAll("[data-buy]").forEach(button=>{
        button.onclick=()=>buyItem(button.dataset.buy);
    });
    $("shopGrid").querySelectorAll("[data-preview-sound]").forEach(button=>button.onclick=()=>playSound(button.dataset.previewSound));
}

function buyItem(itemId){
    socket.emit("shop:buy",{itemId},result=>{
        if(!result.ok){
            $("shopMessage").textContent=result.error;
            return;
        }
        profile=result.profile;
        updateProfile();
        renderShop();
        renderInventory();
        renderGarden();
        $("shopMessage").textContent="¡Objeto comprado correctamente!";
    });
}

document.querySelectorAll(".categoryBtn").forEach(button=>{
    button.onclick=()=>{
        currentCategory=button.dataset.category;
        document.querySelectorAll(".categoryBtn").forEach(b=>{
            b.className=b===button?"":"secondary";
        });
        renderShop();
    };
});

// HUERTO
const GARDEN_CROPS={
    carrot:{name:"Zanahoria",icon:"🥕",seconds:30},
    tomato:{name:"Tomate",icon:"🍅",seconds:60},
    pumpkin:{name:"Calabaza",icon:"🎃",seconds:120},
    crystal:{name:"Fruta mágica",icon:"💎",seconds:240}
};
let gardenTimer=null;
function renderGarden(){
    if(!profile)return;
    const stock=$("gardenSeedStock");
    stock.innerHTML=Object.entries(GARDEN_CROPS).map(([id,crop])=>
        `<span class="badge">${crop.icon} ${crop.name}: ${Number(profile.seeds?.[id]||0)}</span>`
    ).join("");
    const plots=Array.isArray(profile.garden)?profile.garden:[];
    $("gardenGrid").innerHTML=Array.from({length:6},(_,index)=>{
        const plot=plots[index];
        if(!plot){
            const choices=Object.entries(GARDEN_CROPS).filter(([id])=>(profile.seeds?.[id]||0)>0);
            return `<div class="shop-item"><div class="shop-icon">🟫</div><h3>Parcela ${index+1}</h3><div class="small muted">Vacía</div><select data-plant-select="${index}">${choices.length?choices.map(([id,c])=>`<option value="${id}">${c.icon} ${c.name}</option>`).join(""):'<option value="">Sin semillas</option>'}</select><button data-plant="${index}" ${choices.length?"":"disabled"}>🌱 Plantar</button></div>`;
        }
        const crop=GARDEN_CROPS[plot.cropId]||{name:"Cultivo",icon:"🌱"};
        const remaining=Math.max(0,Math.ceil((Number(plot.readyAt)-Date.now())/1000));
        return `<div class="shop-item"><div class="shop-icon">${remaining===0?crop.icon:"🌱"}</div><h3>Parcela ${index+1}</h3><strong>${crop.name}</strong><p class="small muted">${remaining===0?"¡Listo para recoger!":"Creciendo: "+remaining+" s"}</p><button data-harvest="${index}" ${remaining>0?"disabled":""}>🧺 Recoger y vender</button></div>`;
    }).join("");
    $("gardenGrid").querySelectorAll("[data-plant]").forEach(button=>button.onclick=()=>{
        const index=Number(button.dataset.plant);
        const select=$("gardenGrid").querySelector(`[data-plant-select="${index}"]`);
        if(!select?.value)return;
        button.disabled=true;
        socket.emit("garden:plant",{plotIndex:index,cropId:select.value},result=>{
            button.disabled=false;
            if(!result?.ok){$("gardenMessage").textContent=result?.error||"No se pudo plantar.";return;}
            profile=result.profile;updateProfile();renderGarden();renderShop();
            $("gardenMessage").textContent="¡Semilla plantada! Vuelve cuando haya crecido.";
        });
    });
    $("gardenGrid").querySelectorAll("[data-harvest]").forEach(button=>button.onclick=()=>{
        const index=Number(button.dataset.harvest);
        button.disabled=true;
        socket.emit("garden:harvest",{plotIndex:index},result=>{
            if(!result?.ok){button.disabled=false;$("gardenMessage").textContent=result?.error||"No se pudo recoger.";return;}
            profile=result.profile;updateProfile();renderGarden();
            $("gardenMessage").textContent=`¡Cosecha vendida! Has ganado ${result.reward} Gastersitos.`;
            toast(`🌾 +${result.reward} Gastersitos`);
        });
    });
}
if(gardenTimer)clearInterval(gardenTimer);
gardenTimer=setInterval(()=>{if(!$("gardenPage").classList.contains("hidden")&&profile)renderGarden();},1000);

// INVENTARI
function renderInventory(){
    if(!profile)return;

    const items=profile.catalog.filter(i=>profile.inventory.includes(i.id));

    if(!items.length){
        $("inventoryGrid").innerHTML='<p class="muted">Todavía no tienes objetos. ¡Visita la tienda!</p>';
        return;
    }

    $("inventoryGrid").innerHTML=items.map(item=>{
        const slot={sounds:"sound",frames:"frame",stickers:"sticker"}[item.category];
        const equipped=profile.equipped[slot]===item.id;

        return `
        <div class="shop-item ${equipped?"equipped":""}">
            <div class="shop-icon">${esc(item.icon)}</div>
            <h3>${esc(item.name)}</h3>
            <div class="muted small">${esc(item.category)}</div>
            ${item.category==="sounds"?`<button class="secondary" data-preview-sound="${esc(item.id)}">▶ Probar sonido</button>`:""}
            <button data-equip="${esc(item.id)}">
                ${equipped?"✓ EQUIPADO (DESEQUIPAR)":"EQUIPAR"}
            </button>
        </div>`;
    }).join("");

    $("inventoryGrid").querySelectorAll("[data-equip]").forEach(button=>{
        button.onclick=()=>equipItem(button.dataset.equip);
    });
    $("inventoryGrid").querySelectorAll("[data-preview-sound]").forEach(button=>button.onclick=()=>playSound(button.dataset.previewSound));
}

function equipItem(itemId){
    socket.emit("shop:equip",{itemId},result=>{
        if(!result.ok){
            $("inventoryMessage").textContent=result.error;
            return;
        }
        profile=result.profile;
        updateProfile();
        renderShop();
        renderInventory();
        renderGarden();
        $("inventoryMessage").textContent="¡Equipamiento actualizado!";
        if(room&&!room.started)renderLobby();
        if(room&&(room.started||room.finished))renderGame();
    });
}

// LOGROS
function renderAchievements(){
    if(!profile)return;

    $("achievementGrid").innerHTML=profile.achievementCatalog.map(a=>{
        const unlocked=profile.achievements.includes(a.id);
        const secret=a.secret&&!unlocked;
        let progress=0;

        if(a.requirement){
            progress=Math.min(100,profile.totalGuesses/a.requirement*100);
        }else if(unlocked){
            progress=100;
        }

        return `
        <div class="achievement ${unlocked?"unlocked":"locked"}">
            <div class="achievement-icon">${secret?"❔":esc(a.icon)}</div>
            <div class="small muted">${secret?"SECRET ACHIEVEMENT":esc(a.subtitle)}</div>
            <h3>${secret?"???":esc(a.name)}</h3>
            <div class="small">${secret?"Descubre el secreto.":esc(a.description)}</div>
            ${!secret&&a.requirement?`
                <div class="achievement-progress">
                    <div style="width:${progress}%"></div>
                </div>
                <div class="small muted">${Math.min(profile.totalGuesses,a.requirement)} / ${a.requirement}</div>
            `:""}
            <div class="shop-price">💜 ${a.reward} Gastersitos</div>
            <strong style="color:${unlocked?"#65e8a5":"#aab5d2"}">
                ${unlocked?"✓ COMPLETADO":"🔒 BLOQUEADO"}
            </strong>
        </div>`;
    }).join("");
}

// SONIDOS
function playSound(itemId){
    const AudioClass=window.AudioContext||window.webkitAudioContext;
    if(!AudioClass)return;

    const audio=new AudioClass();
    const sounds={
        sound_pop:[600,.12,"sine"],
        sound_magic:[880,.35,"sine"],
        sound_error:[180,.22,"square"],
        sound_victory:[990,.5,"triangle"],
        sound_bell:[740,.4,"sine"],
        sound_ghost:[220,.4,"sine"],
        sound_8bit:[520,.12,"square"],
        sound_laugh:[330,.2,"triangle"]
    };

    const config=sounds[itemId];
    if(!config){audio.close();return;}

    const [frequency,duration,type]=config;
    const oscillator=audio.createOscillator();
    const gain=audio.createGain();

    oscillator.type=type;
    oscillator.frequency.value=frequency;
    gain.gain.setValueAtTime(.15,audio.currentTime);
    gain.gain.exponentialRampToValueAtTime(.001,audio.currentTime+duration);
    oscillator.connect(gain);
    gain.connect(audio.destination);
    oscillator.start();
    oscillator.stop(audio.currentTime+duration);
    oscillator.onended=()=>audio.close();
}

socket.on("game:sound",data=>playSound(data.itemId));

function sendEquippedSound(){
    if(!profile?.equipped.sound){
        $("gameMsg").textContent="¡No tienes ningún sonido equipado!";
        return;
    }
    socket.emit("game:sound",{itemId:profile.equipped.sound},result=>{
        if(!result.ok)$("gameMsg").textContent=result.error;
    });
}

function avatarClass(){
    if(!profile?.equipped.frame)return "";
    return {
        frame_gold:"frame-gold",
        frame_purple:"frame-purple",
        frame_cyan:"frame-cyan",
        frame_red:"frame-red",
        frame_rainbow:"frame-rainbow",
        frame_dark:"frame-dark",
        frame_emerald:"frame-emerald",
        frame_gaster:"frame-gaster"
    }[profile.equipped.frame]||"";
}

function mySticker(){
    if(!profile?.equipped.sticker)return "";
    return profile.catalog.find(i=>i.id===profile.equipped.sticker)?.icon||"";
}

function avatarHTML(avatar,isMe=false){
    const frame=isMe?avatarClass():"";
    return avatar
        ?`<img class="avatar ${frame}" src="${avatar}" alt="Avatar">`
        :`<div class="avatar ${frame}" style="display:inline-flex;align-items:center;justify-content:center;font-size:35px">👤</div>`;
}

// EDITOR DE DIBUJO
const canvas=$("drawCanvas");
const ctx=canvas.getContext("2d",{willReadFrequently:true});

function resetCanvas(){
    ctx.fillStyle="#ffffff";
    ctx.fillRect(0,0,canvas.width,canvas.height);
    undoStack=[];
    saveUndo();
}
resetCanvas();

function saveUndo(){
    if(undoStack.length>=30)undoStack.shift();
    undoStack.push(ctx.getImageData(0,0,canvas.width,canvas.height));
    $("undoBtn").disabled=undoStack.length<=1;
}

function undo(){
    if(undoStack.length<=1)return;
    undoStack.pop();
    ctx.putImageData(undoStack[undoStack.length-1],0,0);
    $("undoBtn").disabled=undoStack.length<=1;
}

$("undoBtn").onclick=undo;

function point(e){
    const rect=canvas.getBoundingClientRect();
    return {
        x:Math.floor((e.clientX-rect.left)*canvas.width/rect.width),
        y:Math.floor((e.clientY-rect.top)*canvas.height/rect.height)
    };
}

function setTool(value){
    tool=value;
    $("pencilTool").className=value==="pencil"?"tool-active":"secondary";
    $("bucketTool").className=value==="bucket"?"tool-active":"secondary";
    canvas.style.cursor=value==="bucket"?"cell":"crosshair";
}

$("pencilTool").onclick=()=>setTool("pencil");
$("bucketTool").onclick=()=>setTool("bucket");

// CUBO DE PINTURA - FLOOD FILL
function hexToRgb(hex){
    return {
        r:parseInt(hex.slice(1,3),16),
        g:parseInt(hex.slice(3,5),16),
        b:parseInt(hex.slice(5,7),16)
    };
}

function floodFill(startX,startY){
    const width=canvas.width;
    const height=canvas.height;

    if(startX<0||startY<0||startX>=width||startY>=height)return;

    const image=ctx.getImageData(0,0,width,height);
    const data=image.data;
    const start=(startY*width+startX)*4;

    const target=[data[start],data[start+1],data[start+2],data[start+3]];
    const fill=hexToRgb($("brushColor").value);

    if(target[0]===fill.r&&target[1]===fill.g&&target[2]===fill.b&&target[3]===255)return;

    const visited=new Uint8Array(width*height);
    const stack=[startX,startY];

    function matches(index){
        return data[index]===target[0]&&
            data[index+1]===target[1]&&
            data[index+2]===target[2]&&
            data[index+3]===target[3];
    }

    let processed=0;

    while(stack.length&&processed<width*height){
        const y=stack.pop();
        const x=stack.pop();

        if(x<0||y<0||x>=width||y>=height)continue;

        const pixel=y*width+x;
        if(visited[pixel])continue;

        visited[pixel]=1;
        const index=pixel*4;

        if(!matches(index))continue;

        data[index]=fill.r;
        data[index+1]=fill.g;
        data[index+2]=fill.b;
        data[index+3]=255;

        stack.push(x+1,y);
        stack.push(x-1,y);
        stack.push(x,y+1);
        stack.push(x,y-1);
        processed++;
    }

    ctx.putImageData(image,0,0);
    saveUndo();
}

canvas.addEventListener("pointerdown",e=>{
    const p=point(e);

    if(tool==="bucket"){
        floodFill(p.x,p.y);
        return;
    }

    drawing=true;
    lastPoint=p;
    saveUndo();
    canvas.setPointerCapture(e.pointerId);
});

canvas.addEventListener("pointermove",e=>{
    if(!drawing)return;

    const p=point(e);
    ctx.beginPath();
    ctx.moveTo(lastPoint.x,lastPoint.y);
    ctx.lineTo(p.x,p.y);
    ctx.strokeStyle=$("brushColor").value;
    ctx.lineWidth=Number($("brushSize").value);
    ctx.lineCap="round";
    ctx.lineJoin="round";
    ctx.stroke();
    lastPoint=p;
});

function stopDrawing(){
    drawing=false;
    lastPoint=null;
}

canvas.addEventListener("pointerup",stopDrawing);
canvas.addEventListener("pointercancel",stopDrawing);

$("clearCanvas").onclick=()=>{
    saveUndo();
    resetCanvas();
};

// GUARDAR AVATAR
$("saveAvatar").onclick=()=>{
    const image=canvas.toDataURL("image/png");
    socket.emit("avatar:save",{image},result=>{
        $("avatarMsg").textContent=result.ok
            ?"¡Avatar guardado!"
            :result.error;
    });
};
     // SALAS
function show(id){
    ["home","lobby","game"].forEach(x=>
        $(x).classList.toggle("hidden",x!==id)
    );
}

function playerName(){
    return $("playerName").value.trim()||"Jugador";
}

socket.on("room:update",data=>{
    room=data;
    updateClickerUI();

    if(room.started||room.finished){
        show("game");
        renderGame();
    }else{
        show("lobby");
        renderLobby();
    }
});

socket.on("room:closed",message=>{
    room=null;
    updateClickerUI();
    show("home");
    $("homeMsg").textContent=message||"La sala se ha cerrado.";
});

$("createBtn").onclick=()=>{
    $("createBtn").disabled=true;
    $("homeMsg").textContent="Conectando y cargando perfil...";

    function createRoom(){
        socket.emit("room:create",{name:playerName(),mode:$("gameModeSelect").value},result=>{
            $("createBtn").disabled=false;

            if(!result || !result.ok){
                $("homeMsg").textContent=result?.error||"No se pudo crear la sala.";
                return;
            }

            $("homeMsg").textContent="Sala creada correctamente.";
        });
    }

    if(profileReady){
        createRoom();
        return;
    }

    if(!socket.connected){
        $("createBtn").disabled=false;
        $("homeMsg").textContent="No hay conexión con el servidor.";
        return;
    }

    socket.emit("profile:get",{profileId},result=>{
        if(!result?.ok){
            $("createBtn").disabled=false;
            $("homeMsg").textContent=result?.error||"No se pudo cargar el perfil.";
            return;
        }

        profile=result.profile;
        profileReady=true;
        updateProfile();
        renderShop();
        renderInventory();
        renderAchievements();

        createRoom();
    });
};

$("joinBtn").onclick=()=>{
    if(!profileReady)return $("homeMsg").textContent="Cargando perfil...";

    socket.emit("room:join",{
        name:playerName(),
        code:$("roomCode").value.trim().toUpperCase()
    },result=>{
        if(!result.ok)$("homeMsg").textContent=result.error;
        else $("homeMsg").textContent="";
    });
};

$("copyBtn").onclick=()=>{
    if(room)navigator.clipboard?.writeText(room.code);
};

// PERSONAJES
$("addCardBtn").onclick=async()=>{
    const file=$("charImage").files[0];
    const name=$("charName").value.trim();

    if(!name||!file){
        $("cardMsg").textContent="Añade un nombre y una imagen.";
        return;
    }

    if(!file.type.startsWith("image/")){
        $("cardMsg").textContent="Selecciona una imagen válida.";
        return;
    }

    if(file.size>2*1024*1024){
        $("cardMsg").textContent="La imagen debe pesar menos de 2 MB.";
        return;
    }

    const image=await new Promise((resolve,reject)=>{
        const reader=new FileReader();
        reader.onload=()=>resolve(reader.result);
        reader.onerror=reject;
        reader.readAsDataURL(file);
    });

    socket.emit("card:add",{name,image},result=>{
        $("cardMsg").textContent=result.ok
            ?"¡Personaje guardado correctamente!"
            :result.error;

        if(result.ok){
            $("charName").value="";
            $("charImage").value="";
        }
    });
};

// LOBBY
function renderGiftPanel(){
    const panel=$("giftPanel");
    if(!panel||!room)return;

    const isHost=room.hostId===socket.id;
    panel.classList.toggle("hidden",!isHost);
    if(!isHost)return;

    const select=$("giftTarget");
    const previous=select.value;
    select.innerHTML=room.players
        .map(p=>`<option value="${esc(p.id)}">${esc(p.name)}${p.id===socket.id?" (TÚ)":""}</option>`)
        .join("");

    if([...select.options].some(option=>option.value===previous)){
        select.value=previous;
    }
    $("giftBtn").disabled=room.players.length<1;
    if(room.players.length<1){
        $("giftMessage").textContent="No hay jugadores en la sala.";
    }
}

$("giftBtn").onclick=()=>{
    if(!room||room.hostId!==socket.id){
        $("giftMessage").textContent="Solo el creador puede regalar monedas.";
        return;
    }

    const targetId=$("giftTarget").value;
    const amount=Number($("giftAmount").value);
    if(!targetId){
        $("giftMessage").textContent="Selecciona un jugador, también puedes elegirte a ti mismo.";
        return;
    }
    if(!Number.isSafeInteger(amount)||amount<1||amount>10000){
        $("giftMessage").textContent="Introduce una cantidad entre 1 y 10.000.";
        return;
    }

    $("giftBtn").disabled=true;
    $("giftMessage").textContent="Enviando regalo...";
    socket.emit("room:giveCoins",{targetId,amount},result=>{
        $("giftBtn").disabled=false;
        if(!result?.ok){
            $("giftMessage").textContent=result?.error||"No se pudo enviar el regalo.";
            return;
        }
        $("giftMessage").textContent="¡Has enviado "+result.amount.toLocaleString("es-ES")+
            " Gastersitos a "+result.targetName+"!";
        toast("🎁 Regalo enviado a "+result.targetName+".");
        if(result.profile){
            profile=result.profile;
            profileReady=true;
            updateProfile();
        } else {
            refreshProfile();
        }
    });
};

// CLICKER LATERAL: acumula clics localmente y los reclama en pequeños lotes.
let pendingClickerClicks=0;
let clickerClaimBusy=false;

function updateClickerUI(){
    $("clickerPending").textContent=pendingClickerClicks.toLocaleString("es-ES");
    $("clickerPanel").classList.toggle("hidden",!room);
}

function flushClickerClicks(){
    if(!socket.connected||!profileReady||clickerClaimBusy||pendingClickerClicks<=0)return;
    const amount=Math.min(100,pendingClickerClicks);
    clickerClaimBusy=true;
    socket.emit("clicker:claim",{clicks:amount},result=>{
        clickerClaimBusy=false;
        if(!result?.ok){
            $("clickerMessage").textContent=result?.error||"No se pudieron guardar los clics.";
            return;
        }
        pendingClickerClicks=Math.max(0,pendingClickerClicks-amount);
        if(result.profile){
            profile=result.profile;
            profileReady=true;
            updateProfile();
            renderAchievements();
            renderGarden();
        }
        $("clickerMessage").textContent=result.reward>0
            ?"¡+"+result.reward+" Gastersito(s)!"
            :"¡Clics guardados!";
        updateClickerUI();
    });
}

$("clickerButton").onclick=()=>{
    if(!room)return;
    pendingClickerClicks++;
    updateClickerUI();
    if(pendingClickerClicks>=20)flushClickerClicks();
};
setInterval(flushClickerClicks,2000);

function renderLobby(){
    if(!room)return;

    renderGiftPanel();
    $("whoLobbyControls").classList.toggle("hidden",room.mode==="gartic");
    $("garticLobbyControls").classList.toggle("hidden",room.mode!=="gartic");
    $("garticLobbyControls").classList.toggle("hidden",room.mode!=="gartic");
    $("escribilloLobbyControls").classList.toggle("hidden",room.mode!=="escribillo");
    $("whoLobbyControls").classList.toggle("hidden",room.mode!=="who");
    $("garticModeSelect").value=room.garticMode||"normal";
    if(room.garticWriteSeconds)$("garticWriteTime").value=String(room.garticWriteSeconds);
    if(room.garticDrawSeconds)$("garticDrawTime").value=String(room.garticDrawSeconds);
    $("startBtn").textContent=room.mode==="gartic"?"Empezar Gartic Phone":room.mode==="escribillo"?"Empezar Escribillo":"Empezar partida";
    $("cardMsg").textContent="Puedes guardar o reemplazar tu personaje antes de iniciar la partida.";
    $("codeDisplay").textContent=room.code;

    $("lobbyPlayers").innerHTML=room.players.map(p=>`
        <div class="player">
            ${avatarHTML(p.avatar,p.id===socket.id)}
            <h3>${esc(p.name)}</h3>
            <div class="muted small">
                ${p.hasCard?"✓ Personaje listo":"Esperando personaje"}
            </div>
            ${p.id===socket.id&&mySticker()?`<div class="sticker-display">${mySticker()}</div>`:""}
        </div>
    `).join("");

    const ready=room.players.length>=2&&(room.mode!=="who"||room.cardsCount===room.players.length);
    $("startBtn").disabled=!ready;
    $("hostStart").classList.toggle("hidden",room.hostId!==socket.id);

    $("lobbyInfo").textContent=room.hostId===socket.id
        ?(room.mode==="gartic"?"Eres el anfitrión. Elige Normal o Rompehielos y comienza cuando quieras.":room.mode==="escribillo"?"Eres el anfitrión. Añade palabras y configura las rondas.":"Eres el anfitrión. Puedes iniciar la partida cuando todos estén preparados.")
        :"Esperando a que el anfitrión inicie la partida.";
}

$("garticModeSelect").onchange=()=>{
    if(!room||room.mode!=="gartic"||room.hostId!==socket.id)return;
    socket.emit("gartic:setMode",{mode:$("garticModeSelect").value},result=>{
        if(!result?.ok)toast(result?.error||"No se pudo cambiar el modo.");
    });
};

$("saveGarticTimers").onclick=()=>socket.emit("gartic:setTimers",{writeSeconds:Number($("garticWriteTime").value),drawSeconds:Number($("garticDrawTime").value)},r=>toast(r?.ok?"Tiempos guardados.":(r?.error||"Error al guardar tiempos.")));
$("startBtn").onclick=()=>{
    socket.emit("game:start",result=>{
        if(!result.ok)$("cardMsg").textContent=result.error;
    });
};

// ESCRIBILLO
function renderEscribillo(){const e=room?.escribillo;if(!e)return;if(e.phase==="draw"&&window._lastEscribilloPhase!=="draw"){clearEscribilloCanvas();eObserveCtx.fillStyle="#fff";eObserveCtx.fillRect(0,0,700,420);window._eLastImage="";}window._lastEscribilloPhase=e.phase;["escribilloChoose","escribilloDraw","escribilloObserve","escribilloVote","escribilloPodium"].forEach(id=>$(id).classList.add("hidden"));$("escribilloRound").textContent=`Ronda ${e.round||1}/${e.totalRounds||1} · Dibuja: ${e.drawerName||"Jugador"}`;$("escribilloStatus").textContent=room.lastMessage||"";const guessedIds=new Set((e.guessed||[]).map(x=>room.players.find(p=>p.name===x.name)?.id));$("escribilloPlayers").innerHTML=room.players.map(p=>`<div class="player ${guessedIds.has(p.id)?"unlocked":""}" style="border-color:${guessedIds.has(p.id)?"var(--green)":"var(--border)"};color:${guessedIds.has(p.id)?"var(--green)":"var(--text)"}"><strong>${esc(p.name)}</strong><div class="small">${p.id===e.drawerId?"🎨 Dibujando":guessedIds.has(p.id)?"✅ ¡Adivinó!":"Pensando…"}</div><strong>${Number(e.scores?.[p.id]||0)} puntos</strong></div>`).join("");if(e.deadline){const left=Math.max(0,Math.ceil((e.deadline-Date.now())/1000));$("escribilloCountdown").textContent=`${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;}else $("escribilloCountdown").textContent="";$("escribilloAttempts").innerHTML=(e.attempts||[]).length?(e.attempts||[]).map(a=>`<div><strong>${esc(a.name)}:</strong> ${esc(a.guess)} ${a.correct?"<span style=\"color:var(--green)\">✓</span>":""}</div>`).join(""):'Todavía no hay intentos.';if(e.phase==="choose"){if(e.isDrawer){$("escribilloChoose").classList.remove("hidden");$("escribilloOptions").innerHTML=(e.options||[]).map(w=>`<button data-word="${esc(w)}">${esc(w)}</button>`).join("");$("escribilloOptions").querySelectorAll("button").forEach(b=>b.onclick=()=>socket.emit("escribillo:choose",{word:b.dataset.word},r=>{if(!r?.ok)toast(r?.error||"No se pudo elegir.");}));}else{$("escribilloStatus").textContent=`${e.drawerName} está eligiendo una palabra…`;}}else if(e.phase==="draw"){if(e.isDrawer){$("escribilloDraw").classList.remove("hidden");$("escribilloSecretWord").textContent=e.word||"";}else{$("escribilloObserve").classList.remove("hidden");$("escribilloMask").textContent=e.mask||"_ _ _";$("escribilloCharCount").textContent=`(${e.maskCount??0})`;if(e.drawing&&e.drawing!==window._eLastImage){window._eLastImage=e.drawing;const im=new Image();im.onload=()=>eObserveCtx.drawImage(im,0,0,700,420);im.src=e.drawing;}$("escribilloGuessArea").classList.toggle("hidden",!!e.myGuessed);$("escribilloGuessStatus").textContent=e.myGuessed?"¡Has acertado! Espera a los demás.":"";}}else if(e.phase==="vote"){if(!e.isDrawer){$("escribilloVote").classList.remove("hidden");$("escribilloVoteStatus").textContent=e.myVote?"Tu voto ya está registrado.":"";$("escribilloLike").disabled=!!e.myVote;$("escribilloDislike").disabled=!!e.myVote;}else{$("escribilloObserve").classList.remove("hidden");$("escribilloMask").textContent=e.word||"";$("escribilloCharCount").textContent=`(${e.maskCount??0})`;if(e.drawing&&e.drawing!==window._eLastImage){window._eLastImage=e.drawing;const im=new Image();im.onload=()=>eObserveCtx.drawImage(im,0,0,700,420);im.src=e.drawing;}$("escribilloGuessArea").classList.add("hidden");}}else if(e.phase==="podium"){$("escribilloPodium").classList.remove("hidden");$("escribilloRanking").innerHTML=(e.ranking||[]).map((p,i)=>`<div class="rank-row"><strong>${["🥇","🥈","🥉"][i]||`${i+1}.`} ${esc(p.name)}</strong><strong>${p.score} puntos</strong></div>`).join("");$("escribilloNewGame").classList.toggle("hidden",room.hostId!==socket.id);}}
$("saveEscribilloConfig").onclick=()=>socket.emit("escribillo:config",{words:$("escribilloWords").value,drawSeconds:Number($("escribilloTime").value),clueCount:Number($("escribilloClues").value),totalRounds:Number($("escribilloRounds").value)},r=>toast(r?.ok?"Configuración de Escribillo guardada.":(r?.error||"Error al guardar.")));
$("escribilloSendDrawing").onclick=()=>{const image=$("escribilloCanvas").toDataURL("image/jpeg",.72);socket.emit("escribillo:drawing",{image},r=>{if(!r?.ok)toast(r?.error||"No se pudo enviar.");else toast("Dibujo enviado.");});};
function submitEscribilloGuess(){const value=$("escribilloGuessInput").value.trim();if(!value)return;socket.emit("escribillo:guess",{guess:value},r=>{if(!r?.ok)toast(r?.error||"No se ha acertado.");else{toast(`¡Correcto! +${r.points} puntos`);$("escribilloGuessInput").value="";}});}
$("escribilloGuessBtn").onclick=submitEscribilloGuess;
$("escribilloGuessInput").addEventListener("keydown",ev=>{if(ev.key==="Enter"){ev.preventDefault();submitEscribilloGuess();}});
$("escribilloLike").onclick=()=>socket.emit("escribillo:vote",{vote:1},r=>{if(!r?.ok)toast(r?.error||"No se pudo votar.");});$("escribilloDislike").onclick=()=>socket.emit("escribillo:vote",{vote:-1},r=>{if(!r?.ok)toast(r?.error||"No se pudo votar.");});
$("escribilloNewGame").onclick=()=>socket.emit("room:newGame",r=>{if(!r?.ok)toast(r?.error||"No se pudo preparar otra partida.");});

// PARTIDA
function renderGame(){
    if(!room)return;
    if(room.mode==="gartic"){
        $("whoGameUI").classList.add("hidden");$("escribilloGameUI").classList.add("hidden");
        $("garticGameUI").classList.remove("hidden");renderGartic();return;
    }
    if(room.mode==="escribillo"){$("whoGameUI").classList.add("hidden");$("garticGameUI").classList.add("hidden");$("escribilloGameUI").classList.remove("hidden");renderEscribillo();return;}
    $("whoGameUI").classList.remove("hidden");$("garticGameUI").classList.add("hidden");$("escribilloGameUI").classList.add("hidden");
    renderGiftPanel();
    $("gameMsg").textContent=room.lastMessage||"";
    $("roundNumber").textContent=room.round||1;

    const current=room.turnPlayerId===socket.id;
    const me=room.players.find(p=>p.isMe);

    const alreadyGuessed=!!me?.guessed;
    $("guessArea").classList.toggle(
        "hidden",!room.started||!current||alreadyGuessed
    );

    $("waitingArea").classList.toggle(
        "hidden",!room.started||((current&&!alreadyGuessed))
    );

    $("finishedArea").classList.toggle("hidden",!room.finished);

    const player=room.players.find(p=>p.id===room.turnPlayerId);

    $("turnName").textContent=room.finished?"Finalizado":player?.name||"—";

    $("gamePlayers").innerHTML=room.players.map(p=>{
        let character="";

        if(p.isMe){
            character=`
                <div class="mystery">❓<small>TU PERSONAJE</small></div>
                <div class="character-name">IDENTIDAD OCULTA</div>`;
        }else if(p.character){
            character=`
                <img class="character" src="${p.character.image}" alt="Personaje">
                <div class="character-name">${esc(p.character.name)}</div>`;
        }else{
            character=`
                <div class="mystery">❔</div>
                <div class="character-name">Sin asignar</div>`;
        }

        return `
            <div class="player ${p.guessed?"guessed":""}">
                ${avatarHTML(p.avatar,p.isMe)}
                <h3>${esc(p.name)} ${p.isMe?"(TÚ)":""}</h3>
                ${character}
                ${p.rank?`<div class="badge">TOP ${p.rank}</div>`:""}
                ${p.isMe&&mySticker()?`<div class="sticker-display">${mySticker()}</div>`:""}
            </div>`;
    }).join("");

    if(room.finished){
        clearInterval(timerLoop);
        $("timer").textContent="—";
        $("finishTitle").textContent="🏆 ¡Partida completada!";
        $("finishText").textContent="¡Todos han conseguido adivinar su personaje!";

        $("finalRanking").innerHTML=room.rankings.map((entry,index)=>{
            const reward=room.rewards?.[entry.playerId]||0;
            return `
                <div class="rank-row">
                    <span>${index===0?"🥇":index===1?"🥈":index===2?"🥉":"🏅"}
                    ${esc(entry.name)}</span>
                    <span class="badge">TOP ${index+1} · +${reward} 💜</span>
                </div>`;
        }).join("");

        const isHost=room.hostId===socket.id;
        $("newGameBtn").classList.toggle("hidden",!isHost);
        $("hostWait").textContent=isHost
            ?"Puedes iniciar una nueva partida."
            :"Esperando a que el anfitrión inicie otra partida.";

        refreshProfile();
        return;
    }

    updateTimer();
}

// GARTIC PHONE — herramientas de dibujo
const gCanvas=$("garticCanvas");const gctx=gCanvas.getContext("2d");let gDrawing=false,gLast=null,gErase=false,gFill=false;let gUndoStack=[];
const eCanvas=$("escribilloCanvas"),eCtx=eCanvas.getContext("2d"),eObserveCanvas=$("escribilloObserveCanvas"),eObserveCtx=eObserveCanvas.getContext("2d");let eDrawing=false,eLast=null,eTool="pencil",eUndoStack=[];
function clearEscribilloCanvas(){eCtx.fillStyle="#ffffff";eCtx.fillRect(0,0,eCanvas.width,eCanvas.height);eUndoStack=[];syncEscribilloCanvas();}
function ePoint(ev){const r=eCanvas.getBoundingClientRect();return{x:(ev.clientX-r.left)*eCanvas.width/r.width,y:(ev.clientY-r.top)*eCanvas.height/r.height};}
function eSaveUndo(){try{eUndoStack.push(eCtx.getImageData(0,0,eCanvas.width,eCanvas.height));if(eUndoStack.length>40)eUndoStack.shift();}catch(_){}}
function syncEscribilloCanvas(){if(room?.escribillo?.isDrawer&&room.escribillo.phase==="draw")socket.emit("escribillo:canvasSync",{image:eCanvas.toDataURL("image/jpeg",.62)});}
function eStyle(){return {color:eTool==="eraser"?"#ffffff":$("eColor").value,size:Number($("eSize").value),opacity:Number($("eOpacity").value)/100};}
function eDrawLine(a,b,style,ctx=eCtx){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=style.color;ctx.globalAlpha=style.opacity;ctx.lineWidth=style.size;ctx.lineCap="round";ctx.lineJoin="round";ctx.stroke();ctx.globalAlpha=1;}
eCanvas.addEventListener("pointerdown",ev=>{if(!room?.escribillo?.isDrawer||room.escribillo.phase!=="draw")return;eLast=ePoint(ev);if(eTool==="fill"){eFloodFill(Math.max(0,Math.min(699,Math.floor(eLast.x))),Math.max(0,Math.min(419,Math.floor(eLast.y))));return;}eDrawing=true;eSaveUndo();eCanvas.setPointerCapture(ev.pointerId);const st=eStyle();eDrawLine(eLast,{x:eLast.x+.1,y:eLast.y+.1},st);socket.emit("escribillo:stroke",{from:eLast,to:{x:eLast.x+.1,y:eLast.y+.1},style:st});});
eCanvas.addEventListener("pointermove",ev=>{if(!eDrawing)return;const q=ePoint(ev),st=eStyle();eDrawLine(eLast,q,st);socket.emit("escribillo:stroke",{from:eLast,to:q,style:st});eLast=q;});
function stopEscribilloDraw(){if(eDrawing){eDrawing=false;eLast=null;syncEscribilloCanvas();}}eCanvas.addEventListener("pointerup",stopEscribilloDraw);eCanvas.addEventListener("pointercancel",stopEscribilloDraw);
function eSelectTool(tool){eTool=tool;["ePencil","eFill","eEraser"].forEach(id=>$(id).className=(id===(tool==="pencil"?"ePencil":tool==="fill"?"eFill":"eEraser")?"tool-active":"secondary"));}
$("ePencil").onclick=()=>eSelectTool("pencil");$("eEraser").onclick=()=>eSelectTool("eraser");$("eFill").onclick=()=>eSelectTool("fill");
function eFloodFill(x,y){eSaveUndo();const img=eCtx.getImageData(0,0,700,420),d=img.data,w=700,h=420,pos=(y*w+x)*4,target=[d[pos],d[pos+1],d[pos+2],d[pos+3]],hex=parseInt($("eColor").value.slice(1),16),rgb=[(hex>>16)&255,(hex>>8)&255,hex&255],alpha=Number($("eOpacity").value)/100,stack=[[x,y]],seen=new Uint8Array(w*h);let steps=0;while(stack.length&&steps++<w*h){const [cx,cy]=stack.pop();if(cx<0||cy<0||cx>=w||cy>=h)continue;const n=cy*w+cx;if(seen[n])continue;seen[n]=1;const k=n*4;if(Math.abs(d[k]-target[0])+Math.abs(d[k+1]-target[1])+Math.abs(d[k+2]-target[2])>30)continue;d[k]=Math.round(rgb[0]*alpha+d[k]*(1-alpha));d[k+1]=Math.round(rgb[1]*alpha+d[k+1]*(1-alpha));d[k+2]=Math.round(rgb[2]*alpha+d[k+2]*(1-alpha));d[k+3]=255;stack.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]);}eCtx.putImageData(img,0,0);syncEscribilloCanvas();}
$("eUndo").onclick=()=>{const prev=eUndoStack.pop();if(prev){eCtx.putImageData(prev,0,0);syncEscribilloCanvas();}};$("eClear").onclick=()=>{eSaveUndo();eCtx.fillStyle="#fff";eCtx.fillRect(0,0,700,420);syncEscribilloCanvas();};
$("eSize").oninput=()=>$("eSizeValue").textContent=$("eSize").value+" px";$("eOpacity").oninput=()=>$("eOpacityValue").textContent=$("eOpacity").value+"%";
clearEscribilloCanvas();eObserveCtx.fillStyle="#fff";eObserveCtx.fillRect(0,0,700,420);
socket.on("escribillo:stroke",data=>{if(!data||room?.escribillo?.isDrawer)return;eDrawLine(data.from,data.to,data.style,eObserveCtx);});
socket.on("escribillo:canvasSync",data=>{if(!data?.image||room?.escribillo?.isDrawer)return;const im=new Image();im.onload=()=>{eObserveCtx.clearRect(0,0,700,420);eObserveCtx.drawImage(im,0,0,700,420);};im.src=data.image;});

function saveGarticUndo(){try{gUndoStack.push(gctx.getImageData(0,0,gCanvas.width,gCanvas.height));if(gUndoStack.length>35)gUndoStack.shift();}catch(e){}}
function clearGarticCanvas(){saveGarticUndo();gctx.fillStyle="#ffffff";gctx.fillRect(0,0,gCanvas.width,gCanvas.height);}
clearGarticCanvas();
function gPoint(e){const r=gCanvas.getBoundingClientRect();return{x:Math.floor((e.clientX-r.left)*gCanvas.width/r.width),y:Math.floor((e.clientY-r.top)*gCanvas.height/r.height)};}
function gHexRgba(hex,a){const n=parseInt(hex.slice(1),16);return `rgba(${(n>>16)&255},${(n>>8)&255},${n&255},${a})`;}
function gFloodFill(x,y){saveGarticUndo();const img=gctx.getImageData(0,0,gCanvas.width,gCanvas.height),d=img.data,w=gCanvas.width,h=gCanvas.height,idx=(y*w+x)*4,target=[d[idx],d[idx+1],d[idx+2],d[idx+3]],hex=$("garticColor").value,n=parseInt(hex.slice(1),16),fill=[(n>>16)&255,(n>>8)&255,n&255,Math.round(Number($("garticOpacity").value)*2.55)];if(target.every((v,i)=>v===fill[i]))return;const stack=[[x,y]],seen=new Uint8Array(w*h);let loops=0;while(stack.length&&loops++<w*h){const [cx,cy]=stack.pop();if(cx<0||cy<0||cx>=w||cy>=h)continue;const pos=cy*w+cx;if(seen[pos])continue;seen[pos]=1;const k=pos*4;if(Math.abs(d[k]-target[0])+Math.abs(d[k+1]-target[1])+Math.abs(d[k+2]-target[2])+Math.abs(d[k+3]-target[3])>24)continue;const a=fill[3]/255;d[k]=Math.round(fill[0]*a+d[k]*(1-a));d[k+1]=Math.round(fill[1]*a+d[k+1]*(1-a));d[k+2]=Math.round(fill[2]*a+d[k+2]*(1-a));d[k+3]=255;stack.push([cx+1,cy],[cx-1,cy],[cx,cy+1],[cx,cy-1]);}gctx.putImageData(img,0,0);}
gCanvas.addEventListener("pointerdown",e=>{const p=gPoint(e);if(gFill){gFloodFill(p.x,p.y);return;}saveGarticUndo();gDrawing=true;gLast=p;gCanvas.setPointerCapture(e.pointerId);});
gCanvas.addEventListener("pointermove",e=>{if(!gDrawing)return;const p=gPoint(e),alpha=Number($("garticOpacity").value)/100;gctx.beginPath();gctx.moveTo(gLast.x,gLast.y);gctx.lineTo(p.x,p.y);gctx.strokeStyle=gErase?`rgba(255,255,255,1)`:gHexRgba($("garticColor").value,alpha);gctx.lineWidth=gErase?26:Number($("garticBrushSize").value);gctx.lineCap="round";gctx.lineJoin="round";gctx.stroke();gLast=p;});
function gStop(){gDrawing=false;gLast=null;}gCanvas.addEventListener("pointerup",gStop);gCanvas.addEventListener("pointercancel",gStop);
$("garticPencil").onclick=()=>{gErase=false;gFill=false;$("garticPencil").className="tool-active";$("garticErase").className="secondary";$("garticFill").className="secondary";};$("garticErase").onclick=()=>{gErase=true;gFill=false;$("garticPencil").className="secondary";$("garticErase").className="tool-active";$("garticFill").className="secondary";};$("garticFill").onclick=()=>{gFill=true;gErase=false;$("garticPencil").className="secondary";$("garticErase").className="secondary";$("garticFill").className="tool-active";};$("garticUndo").onclick=()=>{const prev=gUndoStack.pop();if(prev)gctx.putImageData(prev,0,0);};$("garticClear").onclick=clearGarticCanvas;$("garticBrushSize").oninput=()=>$("garticBrushSizeValue").textContent=$("garticBrushSize").value+" px";
let gLastCountdownSecond=null,gRingPlayed=false;function gRing(){try{const C=window.AudioContext||window.webkitAudioContext;if(!C)return;const c=new C(),o=c.createOscillator(),gain=c.createGain();o.type="sine";o.frequency.setValueAtTime(880,c.currentTime);o.frequency.exponentialRampToValueAtTime(440,c.currentTime+1.1);gain.gain.setValueAtTime(.001,c.currentTime);gain.gain.exponentialRampToValueAtTime(.22,c.currentTime+.04);gain.gain.exponentialRampToValueAtTime(.001,c.currentTime+1.2);o.connect(gain);gain.connect(c.destination);o.start();o.stop(c.currentTime+1.25);setTimeout(()=>c.close(),1500);}catch(e){}}
function updateGarticCountdown(){const g=room?.gartic,el=$("garticCountdown");if(!g?.deadline){el.textContent="";el.classList.remove("low");gRingPlayed=false;return;}const left=Math.max(0,Math.ceil((g.deadline-Date.now())/1000)),m=Math.floor(left/60),s=left%60;el.textContent=`⏱ ${m}:${String(s).padStart(2,"0")}`;el.classList.toggle("low",left<=10);if(left<=10&&!gRingPlayed){gRing();gRingPlayed=true;}if(left>10)gRingPlayed=false;}setInterval(updateGarticCountdown,250);
let lastGarticNarrationKey="";
function narrateGartic(key,text){
    if(!window.speechSynthesis||!text||lastGarticNarrationKey===key)return;
    lastGarticNarrationKey=key;
    try{
        window.speechSynthesis.cancel();
        const utterance=new SpeechSynthesisUtterance(String(text));
        utterance.lang="es-ES";
        utterance.rate=0.96;
        utterance.pitch=1;
        const voices=window.speechSynthesis.getVoices();
        const spanish=voices.find(v=>/^es(-|_)/i.test(v.lang));
        if(spanish)utterance.voice=spanish;
        window.speechSynthesis.speak(utterance);
    }catch(error){console.warn("No se pudo reproducir el narrador:",error);}
}
function renderGartic(){
    const g=room?.gartic;if(!g)return;
    ["garticPromptPhase","garticDrawPhase","garticDescribePhase","garticGuessPhase","garticIcePhase","garticWaiting","garticAlbum"].forEach(id=>$(id).classList.add("hidden"));
    $("garticStatus").textContent=g.lastMessage||"";
    const myPrompt=(g.prompts||[]).some(p=>p.playerId===socket.id);
    if(g.phase==="prompts"){
        if(!myPrompt){$("garticPromptPhase").classList.remove("hidden");$("garticPhraseBtn").disabled=false;}
        else{$("garticWaiting").classList.remove("hidden");$("garticWaiting").textContent="¡Frase enviada! Esperando a los demás…";}
    }else if(g.phase==="draw"){
        $("garticDrawPhase").classList.remove("hidden");
        if(!window._garticDrawingPhase){clearGarticCanvas();window._garticDrawingPhase=true;}
        const iceMode=g.mode==="ice";
        $("garticDrawPhase").querySelector("h3").textContent=iceMode?`🧊 Rompehielos · Ronda ${g.iceIndex+1} de ${g.playerCount}`:(g.mode==="masterpiece"?"🏆 Obra Maestra":`🎨 Dibuja · Paso ${g.stage||1}/${g.totalStages||g.playerCount}`);
        $("garticSourcePhrase").textContent=g.mode==="masterpiece"?"🏆 Obra Maestra: dibuja libremente":(g.currentPhrase||"(No hay frase asignada)");
        $("garticSourcePhrase").classList.toggle("hidden",g.mode==="masterpiece");
        $("garticDrawSubmit").disabled=!!g.mySubmitted;
        $("garticStatus").textContent=g.mySubmitted?"Dibujo enviado. Esperando al resto ("+g.submittedCount+"/"+g.playerCount+").":"Todos dibujan a la vez. Tiempo restante: "+Math.max(0,Math.ceil((g.deadline-Date.now())/1000))+" s";
        if(iceMode)narrateGartic(`${room.code}:${g.sessionId}:ice:${g.iceIndex}`,`Rompehielos. ${g.currentPhrase}`);
    }else if(g.phase==="describe"){
        window._garticDrawingPhase=false;$("garticDescribePhase").classList.remove("hidden");
        $("garticDescribeDrawing").src=g.currentDrawing||"";
        $("garticDescribeBtn").disabled=!!g.mySubmitted;
        $("garticDescribeText").disabled=!!g.mySubmitted;
        $("garticStatus").textContent=g.mySubmitted?"Descripción enviada. Esperando al resto…":"Describe el dibujo sin saber la frase original.";
    }else if(g.phase==="album"){
        window._garticDrawingPhase=false;
        $("garticAlbum").classList.remove("hidden");
        const isHost=room.hostId===socket.id,picker=$("garticAlbumPicker");
        if(isHost){
            $("garticAlbumPickerWrap").classList.remove("hidden");
            const opts=g.albumList||[],signature=opts.map(a=>a.id+":"+a.name).join("|");
            if(picker.dataset.signature!==signature){picker.innerHTML=opts.map(a=>`<option value="${esc(a.id)}">Album "${esc(a.name)}"</option>`).join("");picker.dataset.signature=signature;}
            if(g.selectedAlbumId&&picker.value!==g.selectedAlbumId)picker.value=g.selectedAlbumId;
        }else $("garticAlbumPickerWrap").classList.add("hidden");
        const entry=(g.album||[])[0],entries=entry?.entries||((entry?.drawings||[]).map(d=>({type:"draw",...d}))),
            hasPhrase=!!entry?.phrase&&g.mode!=="masterpiece",offset=hasPhrase?1:0;
        const shown=Math.min(g.revealCount||0,offset+entries.length);
        const owner=(g.albumList||[]).find(p=>p.id===g.selectedAlbumId);
        $("garticAlbumOwner").textContent=entry?`Álbum de ${owner?.name||"jugador"}`:"";
        let html="";
        if(entry&&hasPhrase&&shown>=1)html+=`<div class="album-chain"><h3>📝 Frase</h3><p>${esc(entry.phrase)}</p><p class="small muted">Escrita por: <strong>${esc(entry.authorName||owner?.name||"Jugador")}</strong></p></div>`;
        entries.forEach((entryItem,i)=>{if(shown>=offset+i+1){const isDrawing=entryItem.type==="draw";html+=`<div class="album-chain"><h3>${isDrawing?"🎨 Dibujo":"📝 Descripción"} ${i+1}</h3><strong>${esc(entryItem.playerName||"Jugador")}</strong>${isDrawing?(entryItem.image?`<img src="${entryItem.image}" alt="Dibujo">`:"(Sin dibujo)"):`<p>${esc(entryItem.text||"(Sin descripción)")}</p>`}</div>`;}});
        $("garticAlbumContent").innerHTML=html||"<p>El anfitrión irá mostrando el álbum.</p>";
        const maxReveals=offset+entries.length;
        $("garticReveal").classList.toggle("hidden",!isHost||(g.revealCount||0)>=maxReveals);
        $("garticNewGame").classList.toggle("hidden",!isHost);
        const key=(g.selectedAlbumId||socket.id)+":"+(g.revealCount||0);
        if(window._lastGarticRevealKey!==key){window._lastGarticRevealKey=key;if(g.revealCount>0&&entry){
            if(hasPhrase&&g.revealCount===1)narrateGartic(`album:${key}`,`La frase es: ${entry.phrase}`);
            else{const item=entries[g.revealCount-1-offset];if(item)narrateGartic(`album:${key}`,item.type==="draw"?`Este es el dibujo de ${item.playerName||"un jugador"}.`:`${item.playerName||"Un jugador"} ha descrito el dibujo: ${item.text||""}`);}
        }}
    }
}
$("garticPhraseBtn").onclick=()=>{const value=$("garticPhrase").value.trim();if(!value)return toast("Escribe una frase.");$("garticPhraseBtn").disabled=true;socket.emit("gartic:submit",{value},r=>{if(!r?.ok){$("garticPhraseBtn").disabled=false;toast(r?.error||"No se pudo enviar.");}else $("garticPhrase").value="";});};
$("garticDescribeBtn").onclick=()=>{const value=$("garticDescribeText").value.trim();if(!value)return toast("Escribe una descripción.");socket.emit("gartic:submit",{value},r=>{if(!r?.ok)toast(r?.error||"No se pudo enviar.");else $("garticDescribeText").value="";});};
$("garticDrawSubmit").onclick=()=>{const image=gCanvas.toDataURL("image/jpeg",0.72);$("garticDrawSubmit").disabled=true;socket.emit("gartic:submit",{image},r=>{ $("garticDrawSubmit").disabled=false;if(!r?.ok)toast(r?.error||"No se pudo enviar el dibujo.");});};
$("garticGuessBtn").onclick=()=>{const value=$("garticGuessText").value.trim();if(!value)return toast("Escribe una respuesta.");socket.emit("gartic:submit",{value},r=>{if(!r?.ok)toast(r?.error||"No se pudo enviar.");else $("garticGuessText").value="";});};
$("garticNextIce").onclick=()=>socket.emit("gartic:next",r=>{if(!r?.ok)toast(r?.error||"No se pudo avanzar.");});
$("garticReveal").onclick=()=>socket.emit("gartic:reveal",r=>{if(!r?.ok)toast(r?.error||"No se pudo mostrar.");});$("garticAlbumPicker").onchange=()=>socket.emit("gartic:selectAlbum",{playerId:$("garticAlbumPicker").value},r=>{if(!r?.ok)toast(r?.error||"No se pudo seleccionar el álbum.");});
$("garticDownloadGif").onclick=()=>downloadPersonalGarticGif();
$("garticNewGame").onclick=()=>socket.emit("room:newGame",r=>{if(!r?.ok)toast(r?.error||"No se pudo iniciar otra partida.");});
async function downloadPersonalGarticGif(){const chain=room?.gartic?.album?.[0];if(!chain)return toast("Todavía no hay un álbum para descargar.");if(!window.gifshot)return toast("No se ha podido cargar el creador de GIF. Comprueba tu conexión.");const makeFrame=async(text,img)=>{const c=document.createElement("canvas");c.width=640;c.height=640;const x=c.getContext("2d");x.fillStyle="#fff";x.fillRect(0,0,640,640);x.fillStyle="#171725";x.textAlign="center";x.font="bold 30px sans-serif";const words=String(text).split(" ");let line="",yy=90;for(const w of words){const test=line+w+" ";if(x.measureText(test).width>560){x.fillText(line,320,yy);yy+=42;line=w+" ";}else line=test;}if(line)x.fillText(line,320,yy);if(img){const im=new Image();im.src=img;await awaitImage(im);if(im.naturalWidth){const sc=Math.min(560/im.naturalWidth,430/im.naturalHeight);x.drawImage(im,(640-im.naturalWidth*sc)/2,170,im.naturalWidth*sc,im.naturalHeight*sc);}}return c.toDataURL("image/png");};const frames=[await makeFrame("FRASE: "+(chain.phrase||""))];for(const entry of (chain.entries||[])){if(entry.type==="draw")frames.push(await makeFrame("DIBUJO DE "+(entry.playerName||"JUGADOR"),entry.image));else frames.push(await makeFrame("DESCRIPCIÓN DE "+(entry.playerName||"JUGADOR")+": "+(entry.text||"")));}for(const d of (chain.drawings||[]))frames.push(await makeFrame("DIBUJO DE "+(d.playerName||"JUGADOR"),d.image));gifshot.createGIF({images:frames,interval:1.2,gifWidth:640,gifHeight:640},r=>{if(r.error||!r.image)return toast("No se pudo crear el GIF.");const a=document.createElement("a");a.href=r.image;a.download="mi-album-gartic.gif";a.click();});}
function awaitImage(im){return new Promise(resolve=>{if(im.complete)return resolve();im.onload=resolve;im.onerror=resolve;});}

// SERPIENTE: minijuego disponible mientras esperas.
const snakeCanvas=$("snakeCanvas"),snakeCtx=snakeCanvas.getContext("2d");let snakeBody=[],snakeDir={x:1,y:0},snakeNext={x:1,y:0},snakeApple={x:10,y:8},snakeScore=0,snakeTimer=null,snakeAlive=false;
function snakeReset(){snakeBody=[{x:6,y:8},{x:5,y:8},{x:4,y:8}];snakeDir={x:1,y:0};snakeNext={x:1,y:0};snakeApple={x:13,y:8};snakeScore=0;$("snakeScore").textContent="0";snakeAlive=true;snakeDraw();clearInterval(snakeTimer);snakeTimer=setInterval(snakeStep,115);}
function snakeDraw(){const cell=20;snakeCtx.fillStyle="#101820";snakeCtx.fillRect(0,0,600,400);snakeCtx.strokeStyle="#1e2b35";for(let x=0;x<=600;x+=cell){snakeCtx.beginPath();snakeCtx.moveTo(x,0);snakeCtx.lineTo(x,400);snakeCtx.stroke();}for(let y=0;y<=400;y+=cell){snakeCtx.beginPath();snakeCtx.moveTo(0,y);snakeCtx.lineTo(600,y);snakeCtx.stroke();}snakeCtx.font="18px sans-serif";snakeCtx.fillStyle="#d2a9ff";snakeCtx.beginPath();snakeCtx.arc(snakeApple.x*cell+10,snakeApple.y*cell+10,8,0,Math.PI*2);snakeCtx.fill();snakeCtx.fillStyle="#fff";snakeCtx.font="bold 11px sans-serif";snakeCtx.fillText("$",snakeApple.x*cell+6.5,snakeApple.y*cell+14);snakeBody.forEach((p,i)=>{snakeCtx.fillStyle=i?"#65e8a5":"#a879ff";snakeCtx.fillRect(p.x*cell+1,p.y*cell+1,18,18);});}
function snakeStep(){if(!snakeAlive)return;snakeDir=snakeNext;const head={x:snakeBody[0].x+snakeDir.x,y:snakeBody[0].y+snakeDir.y};if(head.x<0||head.x>=30||head.y<0||head.y>=20||snakeBody.some(p=>p.x===head.x&&p.y===head.y)){snakeAlive=false;clearInterval(snakeTimer);$("snakeMessage").textContent=`¡Fin de partida! Puntos: ${snakeScore}`;return;}snakeBody.unshift(head);if(head.x===snakeApple.x&&head.y===snakeApple.y){snakeScore+=10;$("snakeScore").textContent=snakeScore;do{snakeApple={x:Math.floor(Math.random()*30),y:Math.floor(Math.random()*20)};}while(snakeBody.some(p=>p.x===snakeApple.x&&p.y===snakeApple.y));}else snakeBody.pop();snakeDraw();}
function snakeTurn(x,y){if(x===-snakeDir.x&&y===-snakeDir.y)return;snakeNext={x,y};}
document.addEventListener("keydown",ev=>{if($("snakePage").classList.contains("hidden"))return;const m={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};if(m[ev.key]){ev.preventDefault();snakeTurn(...m[ev.key]);}});
$("snakeStart").onclick=()=>{$("snakeMessage").textContent="¡Recoge monedas!";snakeReset();};
$("snakeClaim").onclick=()=>{const reward=Math.floor(snakeScore/100);if(reward<1)return toast("Necesitas 100 puntos por Gastersito.");socket.emit("clicker:claim",{clicks:Math.min(100,reward*100)},r=>{if(!r?.ok)return toast(r?.error||"No se pudo canjear.");profile=r.profile;updateProfile();snakeScore%=100;$("snakeScore").textContent=snakeScore;$("snakeMessage").textContent=`¡Has conseguido ${r.reward} Gastersitos!`;});};
snakeDraw();

// DINO RUN disponible desde la pestaña en cualquier juego.
const dinoCanvas=$("dinoCanvas"),dctx=dinoCanvas.getContext("2d");
let dinoRunning=false,dinoScore=0,dinoY=165,dinoV=0,dinoObs=760,dinoFrame=0,dinoLast=0;
function dinoDraw(){dctx.clearRect(0,0,760,230);dctx.fillStyle="#333";dctx.fillRect(0,190,760,3);dctx.font="34px sans-serif";dctx.fillText("🦖",65,dinoY);dctx.fillText("🌵",dinoObs,188);dctx.font="16px sans-serif";dctx.fillText("CLINTY RUN",12,24);}
function dinoLoop(t){if(!dinoRunning)return;const dt=Math.min(32,t-dinoLast||16);dinoLast=t;dinoV+=.0018*dt;dinoY+=dinoV*dt;if(dinoY>165){dinoY=165;dinoV=0;}dinoObs-=.32*dt;if(dinoObs< -30){dinoObs=760;dinoScore+=10;}if(dinoObs<100&&dinoObs>55&&dinoY>140){dinoRunning=false;$("dinoMessage").textContent="¡Fin! Puntos: "+dinoScore;}else if(dinoObs<100&&dinoObs>55&&dinoY<=140)dinoScore+=1;$("dinoScore").textContent=dinoScore;dinoDraw();dinoFrame=requestAnimationFrame(dinoLoop);}
function dinoJump(){if(dinoRunning&&dinoY>=165)dinoV=-.55;}
$("dinoStart").onclick=()=>{cancelAnimationFrame(dinoFrame);dinoRunning=true;dinoScore=0;dinoY=165;dinoV=0;dinoObs=760;dinoLast=0;$("dinoScore").textContent="0";$("dinoMessage").textContent="¡Corre!";dinoFrame=requestAnimationFrame(dinoLoop);};
dinoCanvas.addEventListener("pointerdown",dinoJump);
document.addEventListener("keydown",e=>{if((e.code==="Space"||e.code==="ArrowUp")&&!$("dinoPage").classList.contains("hidden")){e.preventDefault();dinoJump();}});
$("dinoClaim").onclick=()=>{const reward=Math.floor(dinoScore/100);if(reward<1)return toast("Necesitas 100 puntos por Gastersito.");socket.emit("clicker:claim",{clicks:Math.min(100,reward*100)},r=>{if(!r?.ok)return toast(r?.error||"No se pudo canjear.");profile=r.profile;updateProfile();dinoScore%=100;$("dinoScore").textContent=dinoScore;$("dinoMessage").textContent="¡Has conseguido "+r.reward+" Gastersitos!";});};
dinoDraw();

// TEMPORIZADOR
function updateTimer(){
    clearInterval(timerLoop);

    function tick(){
        if(!room||!room.started||!room.deadline){
            $("timer").textContent="60";
            return;
        }
        $("timer").textContent=Math.max(
            0,Math.ceil((room.deadline-Date.now())/1000)
        );
    }

    tick();
    timerLoop=setInterval(tick,200);
}

// ADIVINANZA
function guess(){
    const value=$("guessInput").value.trim();
    if(!value)return;

    $("guessBtn").disabled=true;

    socket.emit("game:guess",{guess:value},result=>{
        $("guessBtn").disabled=false;

        if(!result.ok){
            $("gameMsg").textContent=result.error;
            return;
        }

        $("guessInput").value="";
        $("gameMsg").textContent=result.correct
            ?"¡Correcto! ¡Has conseguido el TOP "+result.rank+"!"
            :"¡Incorrecto! Has perdido el turno.";
    });
}

$("guessBtn").onclick=guess;
$("guessInput").addEventListener("keydown",e=>{
    if(e.key==="Enter")guess();
});

// SONIDO
const soundButton=document.createElement("button");
soundButton.textContent="🔊 USAR MI SONIDO";
soundButton.className="secondary";
soundButton.style.width="100%";
soundButton.style.marginTop="12px";
soundButton.onclick=sendEquippedSound;
$("game").insertBefore(soundButton,$("finishedArea"));

// NUEVA PARTIDA
$("newGameBtn").onclick=()=>{
    $("newGameBtn").disabled=true;
    socket.emit("room:newGame",result=>{
        $("newGameBtn").disabled=false;
        if(!result?.ok)$("finishText").textContent=result?.error||"No se pudo preparar la nueva partida.";
    });
};

// LIBRETA
$("notes").value=localStorage.getItem("quienquien_notes")||"";
$("notes").oninput=()=>{
    localStorage.setItem("quienquien_notes",$("notes").value);
};
$("clearNotes").onclick=()=>{
    if(confirm("¿Borrar tus notas?")){
        $("notes").value="";
        localStorage.removeItem("quienquien_notes");
    }
};
</script>
</body>
</html>
