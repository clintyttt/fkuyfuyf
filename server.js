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
<header><div><div style="display:flex;align-items:center;gap:12px"><img id="profileAvatarPreview" class="avatar" alt="Foto de perfil" style="width:58px;height:58px;display:none"><div><h1>🎮 LOS JUEGOS DE CLINTY</h1><div class="muted">Juega, dibuja y ríete con tus amigos</div></div></div></div><div><div class="status" id="connectionStatus">Conectando…</div><label style="min-width:190px">Idioma / Language<select id="languageSelect"><option value="es">Castellano</option><option value="ca">Català</option><option value="en">English</option><option value="ja">日本語</option><option value="fr">Français</option><option value="it">Italiano</option><option value="zh">中文</option><option value="gl">Galego</option><option value="eu">Euskara</option><option value="pt">Português</option></select></label><label id="dialectWrap" style="min-width:190px">Variante del español<select id="dialectSelect"><option value="es">España</option><option value="mx">México</option><option value="ar">Argentina</option><option value="bo">Bolivia</option><option value="cl">Chile</option><option value="co">Colombia</option><option value="cr">Costa Rica</option><option value="cu">Cuba</option><option value="do">República Dominicana</option><option value="ec">Ecuador</option><option value="sv">El Salvador</option><option value="gt">Guatemala</option><option value="hn">Honduras</option><option value="ni">Nicaragua</option><option value="pa">Panamá</option><option value="py">Paraguay</option><option value="pe">Perú</option><option value="pr">Puerto Rico</option><option value="uy">Uruguay</option><option value="ve">Venezuela</option><option value="latam">Español latinoamericano neutro</option></select><span id="dialectSample" class="small muted"></span></label><strong>💜 <span id="coinBalance">0</span> Gastersitos</strong><strong>🪙 <span id="clintyBalance">0</span> ClintyCoins</strong><div class="small" id="profileStats"></div></div></header>
<nav class="nav"><button id="navGame">Juego</button><button id="mainMenuBtn" class="secondary">🏠 Menú principal</button><button id="navShop" class="secondary">Tienda</button><button id="navInventory" class="secondary">Inventario</button><button id="navAchievements" class="secondary">Logros</button><button id="navGarden" class="secondary">🌱 Huerto</button><button id="navDino" class="secondary">🦖 Dino Run</button><button id="navSnake" class="secondary">🐍 Serpiente</button><button id="navPuppet" class="secondary">🎁 Give Gifts Give Life</button><button id="navWater" class="secondary">💧 Beber agua</button><button id="navFishing" class="secondary">🎣 Pescar</button><button id="navArt" class="secondary">🎨 Arte</button><button id="navPacman" class="secondary">👾 Pac-Man</button><button id="navYoutuber" class="secondary">▶️ Simulador de YouTuber</button><button id="playEquippedSoundBtn" class="secondary">🔊 Reproducir mi sonido</button></nav>
<section id="gamePage">
<div id="home" class="panel"><h2>Entrar a una sala</h2><label>Tu nombre</label><input id="playerName" maxlength="20" placeholder="Jugador"><label>Modo de juego para la nueva sala</label><select id="gameModeSelect"><option value="who">🎭 ¿Quién es Quién?</option><option value="gartic">✏️ Gartic Phone</option><option value="escribillo">📝 Escribillo</option><option value="stop">🛑 Stop</option><option value="impostor">🕵️ Impostor</option><option value="slither">🐍 Slither</option></select><div class="row"><button id="createBtn">Crear sala</button><div><label>Código de sala</label><input id="roomCode" maxlength="5" placeholder="ABCDE"></div><button id="joinBtn">Unirse</button></div><p id="homeMsg" class="small"></p></div>
<div id="lobby" class="panel hidden"><div class="row"><div><h2>Sala <span id="codeDisplay"></span></h2><p id="lobbyInfo" class="muted"></p></div><button id="copyBtn" class="secondary">Copiar código</button></div><h3>Jugadores</h3><div id="lobbyPlayers" class="grid"></div><hr><div id="whoLobbyControls"><h3>Tu personaje</h3><div class="row"><div><label>Nombre del personaje</label><input id="charName" maxlength="32" placeholder="Nombre"></div><div><label>Imagen</label><input id="charImage" type="file" accept="image/*"></div><button id="addCardBtn">Guardar personaje</button></div><p id="cardMsg" class="small"></p></div><div id="garticLobbyControls" class="hidden"><h3>✏️ Configuración de Gartic Phone</h3><label>Modo de partida</label><select id="garticModeSelect"><option value="normal">Normal — Frase, dibujo y adivinanza</option><option value="ice">Rompehielos — Compartir frases</option><option value="masterpiece">🏆 Obra Maestra — Un dibujo libre con mucho tiempo</option></select><div class="row"><label>Tiempo para escribir<select id="garticWriteTime"><option value="30">30 segundos</option><option value="60">1 minuto</option><option value="90">90 segundos</option><option value="120" selected>2 minutos</option><option value="180">3 minutos</option><option value="300">5 minutos</option></select></label><label>Tiempo para dibujar<select id="garticDrawTime"><option value="30">30 segundos</option><option value="60" selected>1 minuto</option><option value="90">90 segundos</option><option value="120">2 minutos</option><option value="180">3 minutos</option><option value="300">5 minutos</option><option value="600">10 minutos</option><option value="900">15 minutos</option></select></label></div><button id="saveGarticTimers" class="secondary">Guardar tiempos</button><p class="small muted">Solo el anfitrión puede cambiar el modo y los tiempos.</p></div><div id="escribilloLobbyControls" class="hidden"><h3>📝 Configuración de Escribillo</h3><label>Lista de palabras (separadas por comas)</label><textarea id="escribilloWords" rows="3" placeholder="manzana, pera, naranja, bicicleta, castillo"></textarea><div class="row"><label>Tiempo por ronda<select id="escribilloTime"><option value="30">30 segundos</option><option value="45">45 segundos</option><option value="60">1 minuto</option><option value="75" selected>1 min 15 s</option><option value="90">90 segundos</option><option value="120">2 minutos</option><option value="180">3 minutos</option></select></label><label>Cantidad de pistas<select id="escribilloClues"><option value="0">Sin pistas</option><option value="1">1 pista</option><option value="2">2 pistas</option><option value="3" selected>3 pistas</option><option value="4">4 pistas</option><option value="5">5 pistas</option></select></label><label>Cantidad de rondas<select id="escribilloRounds"><option value="1">1 ronda</option><option value="2">2 rondas</option><option value="3" selected>3 rondas</option><option value="4">4 rondas</option><option value="5">5 rondas</option><option value="6">6 rondas</option><option value="8">8 rondas</option><option value="10">10 rondas</option></select></label></div><button id="saveEscribilloConfig" class="secondary">Guardar configuración</button><p class="small muted">Cada jugador dibujará una vez por ronda. El creador configura la partida.</p></div><div id="stopLobbyControls" class="hidden"><h3>🛑 Configuración de Stop</h3><label>Categorías (una por línea; puedes añadir o quitar las que quieras)</label><textarea id="stopCategories" rows="9">Nombre
Animal
País o ciudad
Comida
Objeto
Profesión
Marca
Personaje
Película o serie</textarea><div class="row"><label>Tiempo antes del STOP automático<select id="stopTime"><option value="30">30 segundos</option><option value="60">1 minuto</option><option value="90" selected>90 segundos</option><option value="120">2 minutos</option><option value="180">3 minutos</option><option value="240">4 minutos</option><option value="300">5 minutos</option></select></label><label>Cantidad de rondas<select id="stopRounds"><option>1</option><option>2</option><option selected>3</option><option>4</option><option>5</option><option>8</option><option>10</option></select></label></div><button id="saveStopConfig" class="secondary">Guardar configuración de Stop</button><p class="small muted">Todos escriben a la vez. Quien complete las categorías puede pulsar STOP. Después se validan las respuestas una a una.</p></div><div id="impostorLobbyControls" class="hidden"><h3>🕵️ Configuración de Impostor</h3><div class="row"><label>Número de impostores<select id="impostorCount"><option value="1" selected>1 impostor</option><option value="2">2 impostores</option><option value="3">3 impostores</option></select></label><label>Tiempo de charla<select id="impostorTalk"><option value="30">30 segundos</option><option value="60">1 minuto</option><option value="90" selected>90 segundos</option><option value="120">2 minutos</option><option value="180">3 minutos</option><option value="240">4 minutos</option><option value="300">5 minutos</option></select></label><label>Tiempo de votación<select id="impostorVoteTime"><option value="15">15 segundos</option><option value="30" selected>30 segundos</option><option value="45">45 segundos</option><option value="60">1 minuto</option><option value="90">90 segundos</option></select></label></div><div class="row"><label>Categoría<select id="impostorCategory"><option>Todas</option><option>FNaF</option><option>Marcas</option><option>Animales</option><option>Colores</option><option>Series</option><option>Videojuegos</option><option>Comida</option><option>Países</option><option>Objetos</option><option>Películas</option><option>Deportes</option><option>Música</option></select></label><label>Pista para impostor<select id="impostorHint"><option value="no" selected>NO</option><option value="yes">SÍ (muestra la categoría)</option></select></label><button id="saveImpostorConfig" class="secondary">Guardar configuración</button></div><p class="small muted">Se necesitan al menos 3 jugadores. Los civiles reciben la palabra secreta; los impostores no.</p></div><section class="panel"><h2>🎨 Editor de avatar</h2><p class="small muted">Dibujar y guardar tu avatar es gratis. Para subir una imagen desde tu dispositivo, compra <strong>Foto de perfil personalizada</strong> en la tienda (categoría Perfil).</p><div class="toolbar"><button id="pencilTool" class="tool-active">Lápiz</button><button id="bucketTool" class="secondary">Relleno</button><button id="undoBtn" class="secondary">Deshacer</button><button id="clearCanvas" class="secondary">Limpiar</button></div><div class="row"><label>Color<input id="brushColor" type="color" value="#6b42a8"></label><label>Tamaño<input id="brushSize" type="range" min="1" max="30" value="5"></label></div><canvas id="drawCanvas" width="400" height="400"></canvas><label>O sube una imagen desde tu dispositivo<input id="avatarImageUpload" type="file" accept="image/png,image/jpeg,image/webp,image/gif"></label><button id="saveAvatar">Guardar como foto de perfil</button><p id="avatarMsg" class="small"></p></section><div id="hostStart"><button id="startBtn" disabled>Empezar partida</button></div><div id="giftPanel" class="panel hidden"><h3>🎁 Regalar Gastersitos</h3><div class="row"><select id="giftTarget"></select><input id="giftAmount" type="number" min="1" max="10000" value="10"><button id="giftBtn">Enviar regalo</button></div><p id="giftMessage" class="small"></p></div></div>
<div id="game" class="panel hidden"><div id="slitherGameUI" class="hidden"><h2>🐍 Slither — ¡sobrevive hasta el final!</h2><p id="slitherMessage" class="muted">Muévete con WASD o las flechas. Come bolitas para crecer.</p><canvas id="slitherCanvas" width="900" height="650" style="width:100%;background:#10231d;border:2px solid #65e8a5;border-radius:12px;display:block;touch-action:none"></canvas><button id="slitherStart" class="hidden">Empezar Slither</button><div id="slitherPlayers" class="grid"></div></div><div id="whoGameUI"><div class="row"><h2>Ronda <span id="roundNumber">1</span></h2><h2>⏱ <span id="timer">60</span></h2></div><p>Turno de: <strong id="turnName">—</strong></p><p id="gameMsg" class="muted"></p><div id="gamePlayers" class="grid"></div><div id="guessArea" class="row"><input id="guessInput" placeholder="¿Quién eres?"><button id="guessBtn">Adivinar</button></div><div id="waitingArea" class="panel hidden">Espera tu turno…</div><div id="finishedArea" class="panel hidden"><h2 id="finishTitle">Partida terminada</h2><p id="finishText"></p><div id="finalRanking"></div><button id="newGameBtn" class="hidden">Nueva partida</button><p id="hostWait" class="small"></p></div><textarea id="notes" rows="3" placeholder="Tus notas privadas…"></textarea><button id="clearNotes" class="secondary">Borrar notas</button></div><div id="garticGameUI" class="hidden"><h2>✏️ Gartic Phone</h2><p id="garticStatus" class="muted"></p><div id="garticCountdown" class="gartic-countdown">--:--</div><div id="garticPromptPhase" class="hidden"><h3>Escribe una frase</h3><p class="small">Puede ser una idea divertida o una situación absurda. Los demás la dibujarán.</p><input id="garticPhrase" maxlength="240" placeholder="Escribe tu frase..."><button id="garticPhraseBtn">Enviar frase</button></div><div id="garticDrawPhase" class="hidden"><h3>Dibuja esta frase</h3><p id="garticSourcePhrase" class="badge"></p><canvas id="garticCanvas" width="700" height="420"></canvas><div class="toolbar"><button id="garticPencil">✏️ Lápiz</button><button id="garticErase" class="secondary">Goma</button><button id="garticFill" class="secondary">🪣 Cubo</button><button id="garticUndo" class="secondary">↶ Undo</button><button id="garticClear" class="secondary">Limpiar</button><input id="garticColor" type="color" value="#222222" style="width:65px"><label style="min-width:170px">Opacidad <input id="garticOpacity" type="range" min="10" max="100" value="100"></label><label style="min-width:170px">Tamaño del lápiz <input id="garticBrushSize" type="range" min="1" max="40" value="6"><span id="garticBrushSizeValue">6 px</span></label></div><button id="garticDrawSubmit">Enviar dibujo</button></div><div id="garticDescribePhase" class="hidden"><h3>📝 Describe este dibujo</h3><img id="garticDescribeDrawing" class="character" style="max-width:500px;height:auto;background:white"><textarea id="garticDescribeText" maxlength="240" placeholder="Describe lo que ves..."></textarea><button id="garticDescribeBtn">Enviar descripción</button></div><div id="garticGuessPhase" class="hidden"><h3>¿Qué representa este dibujo?</h3><img id="garticShownDrawing" class="character" style="max-width:500px;height:auto;background:white"><input id="garticGuessText" maxlength="240" placeholder="Escribe tu respuesta..."><button id="garticGuessBtn">Enviar respuesta</button></div><div id="garticIcePhase" class="hidden"><h3>🧊 Rompehielos</h3><p class="small">Esta frase se muestra a todos, incluida la persona que la escribió.</p><div id="garticIcePhrase" class="panel" style="font-size:1.3rem;text-align:center"></div><p id="garticIceAuthor" class="muted"></p><button id="garticNextIce" class="hidden">Siguiente frase</button></div><div id="garticWaiting" class="panel hidden">Esperando a los demás jugadores…</div><div id="garticAlbum" class="hidden"><h3>📖 Álbum de la partida</h3><div id="garticOwnPhrase" class="panel hidden" style="border:2px solid var(--cyan);text-align:center"><h3>🧊 ¡Y esta era tu frase!</h3><p id="garticOwnPhraseText" style="font-size:1.2rem;font-weight:700"></p><p class="small muted">Esta es la frase que escribiste al principio de Rompehielos.</p></div><p class="small">Cada jugador tiene su propio álbum. El anfitrión decide cuándo revelar cada parte.</p><label id="garticAlbumPickerWrap" class="hidden">Seleccionar álbum<select id="garticAlbumPicker"></select></label><p id="garticAlbumOwner" class="small"></p><div id="garticAlbumContent"></div><button id="garticReveal" class="hidden">👁️ Mostrar siguiente</button><button id="garticDownloadGif" class="secondary">⬇️ Descargar mi álbum en GIF</button><button id="garticNewGame" class="hidden">Nueva partida</button></div></div><div id="escribilloGameUI" class="hidden">
<h2>📝 Escribillo</h2><div class="row"><h3 id="escribilloRound">Ronda 1</h3><h2 class="gartic-countdown" id="escribilloCountdown"></h2></div>
<p id="escribilloStatus" class="muted"></p><h3>Jugadores</h3><div id="escribilloPlayers" class="grid"></div>
<div id="escribilloChoose" class="hidden"><h3>Elige una palabra para dibujar</h3><p>Los demás tendrán que adivinarla.</p><div id="escribilloOptions" class="toolbar"></div></div>
<div id="escribilloDraw" class="hidden"><h3>Dibuja la palabra elegida</h3><p class="badge">Tu palabra: <strong id="escribilloSecretWord"></strong></p><div class="toolbar"><button id="ePencil" class="tool-active">✏️ Lápiz</button><button id="eFill" class="secondary">🪣 Cubo</button><button id="eEraser" class="secondary">🧽 Goma</button><button id="eUndo" class="secondary">↶ Undo</button><button id="eClear" class="secondary">🗑️ Limpiar papel</button></div><div class="row"><label>Color<input id="eColor" type="color" value="#222222"></label><label>Tamaño <span id="eSizeValue">6 px</span><input id="eSize" type="range" min="1" max="45" value="6"></label><label>Opacidad <span id="eOpacityValue">100%</span><input id="eOpacity" type="range" min="5" max="100" value="100"></label></div><canvas id="escribilloCanvas" width="700" height="420"></canvas><button id="escribilloSendDrawing">Enviar dibujo</button></div>
<div id="escribilloObserve" class="hidden"><h3>¿Qué está dibujando?</h3><p class="small">Pista: <strong id="escribilloMask">_ _ _</strong> <span id="escribilloCharCount" class="badge">(0)</span></p><canvas id="escribilloObserveCanvas" width="700" height="420" style="width:min(100%,700px);height:auto;aspect-ratio:5/3;background:white;border:2px solid #777;border-radius:12px;display:block;margin:12px auto"></canvas><div id="escribilloGuessArea"><input id="escribilloGuessInput" maxlength="80" placeholder="Escribe la palabra..."><button id="escribilloGuessBtn">Adivinar</button></div><h4>Intentos de los jugadores</h4><div id="escribilloAttempts" class="panel small"></div><p id="escribilloGuessStatus" class="small"></p></div>
<div id="escribilloVote" class="hidden"><h3>¿Qué te ha parecido el dibujo?</h3><button id="escribilloLike">👍 Like (+5)</button> <button id="escribilloDislike" class="secondary">👎 Dislike (-5)</button><p id="escribilloVoteStatus" class="small"></p></div>
<div id="escribilloPodium" class="hidden"><h2>🏆 Podio de Escribillo</h2><div id="escribilloRanking"></div><button id="escribilloNewGame" class="hidden">Nueva partida</button></div>
</div><div id="stopGameUI" class="hidden"><h2>🛑 STOP</h2><div class="row"><h2>Letra: <span id="stopLetter" style="color:var(--cyan)">A</span></h2><h3 id="stopRound">Ronda 1/3</h3><h2 class="gartic-countdown" id="stopCountdown"></h2></div><p id="stopStatus" class="muted"></p><div id="stopWriteArea"><div id="stopInputs" class="grid"></div><button id="stopPress" style="width:100%;font-size:1.2rem;margin-top:12px">🛑 STOP</button></div><div id="stopReviewArea" class="hidden"><h3 id="stopReviewCategory"></h3><p id="stopReviewWord" style="font-size:1.6rem;font-weight:800;text-align:center"></p><p id="stopReviewAuthor" class="muted" style="text-align:center"></p><div class="row"><button id="stopAccept">✅ Validar (+10)</button><button id="stopReject" class="secondary">❌ Rechazar</button></div><p id="stopVoteStatus" class="small"></p></div><div id="stopPodium" class="hidden"><h2>🏆 Resultados de Stop</h2><div id="stopRanking"></div><button id="stopNewGame" class="hidden">Nueva partida</button></div><h3>Jugadores y puntos</h3><div id="stopPlayers" class="grid"></div></div><div id="impostorGameUI" class="hidden"><h2>🕵️ IMPOSTOR</h2><div class="row"><h3 id="impostorPhaseTitle">Charla</h3><h2 class="gartic-countdown" id="impostorCountdown">--:--</h2></div><p id="impostorStatus" class="muted"></p><div id="impostorChatArea" class="panel"><h3>💬 Chat de la partida</h3><div id="impostorChatMessages" style="max-height:230px;overflow:auto;text-align:left"></div><div class="row"><input id="impostorChatInput" maxlength="200" placeholder="Haz una pregunta o comenta..." autocomplete="off"><button id="impostorChatSend">Enviar</button></div><p class="small muted">El chat está abierto durante la charla y se cierra al votar.</p></div><div id="impostorSecretCard" class="panel" style="text-align:center"><h3 id="impostorRoleTitle"></h3><p id="impostorSecretText" style="font-size:1.6rem;font-weight:900"></p></div><div id="impostorAlivePlayers" class="grid"></div><div id="impostorVoteArea" class="hidden"><h3>🗳️ ¿Quién es el impostor?</h3><p>Elige a una persona para expulsar. No puedes votarte a ti.</p><div id="impostorVoteButtons" class="grid"></div><p id="impostorVoteStatus" class="small"></p></div><div id="impostorGuessArea" class="hidden panel"><h3>🤫 ¿Crees que sabes la palabra?</h3><p class="small">Solo el impostor ve esta opción. Si acierta, gana inmediatamente.</p><div class="row"><input id="impostorGuessInput" maxlength="80" placeholder="Intenta adivinar la palabra..."><button id="impostorGuessBtn">Intentar</button></div><p id="impostorGuessMessage" class="small"></p></div><div id="impostorFinished" class="hidden panel"><h2 id="impostorWinnerTitle"></h2><p id="impostorReveal"></p><button id="impostorNewGame" class="hidden">Nueva partida</button><p id="impostorHostWait" class="small"></p></div></div></div>
</section>
<aside id="clickerPanel" class="hidden" aria-label="Minijuego clicker">
    <strong>🖱️ Clicker</strong>
    <div class="small muted">¡Haz clic mientras esperas!</div>
    <button id="clickerButton">💜 CLICK</button>
    <div class="small">Clics pendientes: <strong id="clickerPending">0</strong></div>
    <div class="small muted">Cada 100 clics acumulados = 1 Gastersito</div>
    <p id="clickerMessage" class="small"></p>
</aside>
<section id="shopPage" class="panel hidden"><h2>🛍️ Tienda</h2><div class="toolbar"><button class="categoryBtn" data-category="all">Todo</button><button class="categoryBtn secondary" data-category="sounds">Sonidos</button><button class="categoryBtn secondary" data-category="stickers">Pegatinas</button><button class="categoryBtn secondary" data-category="frames">Marcos</button><button class="categoryBtn secondary" data-category="profile">🖼️ Perfil</button><button class="categoryBtn secondary" data-category="seeds">🌱 Semillas</button><button class="categoryBtn secondary" data-category="pets">🐾 Mascotas</button></div><div class="shop-item"><h3>🪙 Cambiar ClintyCoins</h3><p>1 ClintyCoin = 10 Gastersitos</p><div class="row"><input id="exchangeAmount" type="number" min="1" value="1"><button id="exchangeBtn">Canjear</button></div><p id="exchangeMessage" class="small"></p></div><div id="shopGrid" class="grid"></div><p id="shopMessage" class="small"></p></section>
<section id="inventoryPage" class="panel hidden"><h2>🎒 Inventario</h2><div id="inventoryGrid" class="grid"></div><p id="inventoryMessage" class="small"></p></section>
<section id="achievementsPage" class="panel hidden"><h2>🏆 Logros</h2><div id="achievementGrid" class="grid"></div></section>
<section id="gardenPage" class="panel hidden">
<h2>🌱 Mi huerto</h2>
<p class="muted">Compra semillas en la tienda, plántalas y vuelve cuando estén listas para vender la cosecha.</p>
<div id="gardenSeedStock" class="toolbar"></div>
<div id="gardenGrid" class="grid"></div>
<p id="gardenMessage" class="small"></p>
</section>
<section id="snakePage" class="panel hidden"><h2>🐍 Clinty Snake</h2><p class="muted">¡Recoge monedas moradas para ganar Gastersitos mientras esperas!</p><canvas id="snakeCanvas" width="600" height="400" style="width:min(100%,600px);background:#101820;border:2px solid var(--border);border-radius:12px;display:block;margin:12px auto;touch-action:pan-y"></canvas><div class="row"><strong>Puntos: <span id="snakeScore">0</span></strong><button id="snakeStart">Empezar / Reiniciar</button><button id="snakeClaim" class="secondary">Canjear monedas</button></div><div class="snake-pad" style="display:grid;grid-template-columns:repeat(3,64px);gap:7px;justify-content:center;margin:14px auto"><span></span><button type="button" class="secondary" data-snake-dir="0,-1">⬆️</button><span></span><button type="button" class="secondary" data-snake-dir="-1,0">⬅️</button><button type="button" class="secondary" data-snake-dir="0,1">⬇️</button><button type="button" class="secondary" data-snake-dir="1,0">➡️</button></div><p id="snakeMessage" class="small">Usa las flechas, WASD o los botones táctiles para moverte.</p></section>
<section id="puppetPage" class="panel hidden"><h2>🎁 Give Gifts Give Life</h2><p class="muted">¡Eres Puppet! Muévete por la pizzería, acércate a cada pequeño espíritu y entrégale un regalo para alegrarle el día. Usa WASD, las flechas o los controles táctiles.</p><canvas id="puppetCanvas" width="720" height="420" style="width:min(100%,720px);display:block;margin:12px auto;background:#18202c;border:3px solid #7356a5;border-radius:14px;touch-action:none"></canvas><div class="row" style="justify-content:center;gap:8px"><span></span><button type="button" class="secondary" data-puppet-dir="0,-1">⬆️</button><span></span><button type="button" class="secondary" data-puppet-dir="-1,0">⬅️</button><button type="button" class="secondary" data-puppet-dir="0,1">⬇️</button><button type="button" class="secondary" data-puppet-dir="1,0">➡️</button></div><p id="puppetMessage" style="text-align:center">Busca a un espíritu y acércate para darle un regalo.</p><div class="grid"><div class="shop-item"><div class="shop-icon">⭐</div><strong>Estrella</strong><p>+8 Gastersitos</p><button data-puppet-gift="star">Entregar</button></div><div class="shop-item"><div class="shop-icon">💜</div><strong>Corazón</strong><p>+12 Gastersitos</p><button data-puppet-gift="heart">Entregar</button></div><div class="shop-item"><div class="shop-icon">🎈</div><strong>Globo</strong><p>+16 Gastersitos</p><button data-puppet-gift="balloon">Entregar</button></div><div class="shop-item"><div class="shop-icon">🧸</div><strong>Peluchito</strong><p>+25 Gastersitos</p><button data-puppet-gift="plush">Entregar</button></div></div><p class="small muted">Solo puedes entregar regalos cuando estés cerca de un espíritu. Cada entrega suma monedas a tu perfil.</p></section>
<section id="waterPage" class="panel hidden"><h2>💧 Beber agua</h2><p class="muted">Minijuego virtual: registra un vaso y ganas 1 Gastersito. No hace falta beber agua de verdad para jugar; cuida tu ritmo.</p><div style="font-size:6rem;text-align:center;margin:20px">🥛</div><button id="drinkWater" style="display:block;margin:auto;font-size:1.2rem">Beber un vaso 💧</button><p id="waterMessage" class="small" style="text-align:center">Vasos virtuales registrados: 0</p></section>
<section id="fishingPage" class="panel hidden"><h2>🎣 Minijuego de pesca</h2><p class="muted">Lanza el anzuelo y descubre peces, crustáceos y criaturas marinas de distintas rarezas. Tus capturas se guardan en tu galería.</p><div id="fishingScene" style="background:linear-gradient(#7cc9e8 0 48%,#236b9a 48% 100%);border:3px solid #5b8cba;border-radius:16px;min-height:210px;display:grid;place-items:center;font-size:4rem;margin:12px 0">🎣 🌊 🫧</div><button id="fishButton" style="display:block;margin:auto">Lanzar el anzuelo</button><p id="fishMessage" class="small" style="text-align:center">¡A ver qué pescas!</p><h3>🐠 Mi galería de pesca</h3><div id="myFishGallery" class="grid"></div><h3>🌎 Galerías de otros jugadores</h3><button id="refreshFishGalleries" class="secondary">Actualizar galerías</button><div id="publicFishGalleries" class="grid"></div></section>
<section id="artPage" class="panel hidden"><h2>🎨 Galería de Arte</h2><p class="muted">Dibuja una obra, ponle precio en ClintyCoins y publícala para que otros jugadores puedan comprarla.</p><label>Título del dibujo</label><input id="artTitle" maxlength="40" placeholder="Mi obra maestra"><canvas id="artCanvas" width="600" height="420" style="width:min(100%,700px);background:white;border:2px solid #777;border-radius:12px;display:block;margin:10px auto;touch-action:none"></canvas><div class="toolbar"><button type="button" id="artPencil">✏️ Lápiz</button><button type="button" id="artEraser" class="secondary">🧽 Goma</button><button type="button" id="artFill" class="secondary">🪣 Cubo</button><button type="button" id="artUndo" class="secondary">↶ Deshacer</button></div><div class="row"><label>Color<input id="artColor" type="color" value="#222222"></label><label>Tamaño del pincel<input id="artSize" type="range" min="1" max="32" value="5"></label><label>Precio (ClintyCoins)<input id="artPrice" type="number" min="1" max="100000" value="10"></label></div><div class="toolbar"><button id="artClear" class="secondary">Borrar dibujo</button><button id="artPublish">Publicar a la venta</button></div><p id="artMessage" class="small"></p><h3>🛍️ Obras de otros jugadores</h3><div id="artMarket" class="grid"></div></section>
<section id="pacmanPage" class="panel hidden"><h2>👾 Pac-Man</h2><p class="muted">Come todos los puntos, evita los fantasmas y supera niveles cada vez más complicados.</p><canvas id="pacmanCanvas" width="600" height="520" style="width:min(100%,600px);background:#050510;border:2px solid #5b65ff;border-radius:12px;display:block;margin:10px auto;touch-action:none"></canvas><div class="row"><strong>Nivel: <span id="pacLevel">1</span></strong><strong>Puntos: <span id="pacScore">0</span></strong><button id="pacStart">Empezar / Reiniciar</button></div><p id="pacMessage" class="small">Usa WASD, flechas o los botones táctiles para moverte.</p><div class="pac-controls" style="display:grid;grid-template-columns:repeat(3,64px);gap:7px;justify-content:center;margin:12px auto"><span></span><button type="button" class="secondary" data-pac-dir="0,-1">⬆️</button><span></span><button type="button" class="secondary" data-pac-dir="-1,0">⬅️</button><button type="button" class="secondary" data-pac-dir="0,1">⬇️</button><button type="button" class="secondary" data-pac-dir="1,0">➡️</button></div></section>
<section id="youtuberPage" class="panel hidden"><h2>▶️ Simulador de YouTuber</h2><p class="muted">Crea vídeos, dibuja tus propias miniaturas, elige títulos y conversa con tus espectadores.</p><div class="row"><div><strong>👥 Suscriptores: <span id="ytSubs">0</span></strong></div><div><strong>👁️ Visualizaciones: <span id="ytViews">0</span></strong></div><div><strong>💜 Gastersitos: <span id="ytCoins">0</span></strong></div></div><label>Título del vídeo</label><input id="ytTitle" maxlength="90" placeholder="¡Mi primer vídeo!"><label>Idea / descripción</label><textarea id="ytDescription" maxlength="400" rows="2" placeholder="¿De qué trata el vídeo?"></textarea><h3>🖼️ Diseña tu miniatura</h3><p class="small muted">Dibuja directamente en este lienzo. Puedes cambiar color y tamaño, borrar y deshacer.</p><canvas id="ytThumbCanvas" width="640" height="360" style="width:min(100%,700px);background:white;border:2px solid var(--purple);border-radius:12px;display:block;margin:10px auto;touch-action:none"></canvas><div class="toolbar"><button type="button" id="ytPencil">✏️ Lápiz</button><button type="button" id="ytEraser" class="secondary">🧽 Goma</button><button type="button" id="ytFill" class="secondary">🪣 Cubo</button><button type="button" id="ytUndo" class="secondary">↶ Deshacer</button><button type="button" id="ytThumbClear" class="secondary">Limpiar miniatura</button></div><div class="row"><label>Color<input id="ytColor" type="color" value="#45236b"></label><label>Tamaño<input id="ytSize" type="range" min="1" max="40" value="8"></label></div><div class="toolbar"><button id="ytPublish">📤 Publicar vídeo</button></div><p id="ytMessage" class="small"></p><h3>🪏 ¡Destruye la pala!</h3><p class="muted">Pulsa el botón para romper la pala y ver cómo se desmonta.</p><div id="ytShovel" style="font-size:5rem;text-align:center;margin:12px auto;min-height:100px;display:grid;place-items:center;transform-origin:center">🪏</div><button id="ytDestroyShovel" class="secondary" type="button">💥 Destruir pala</button><p id="ytShovelMessage" class="small"></p><h3>📺 Tu canal</h3><div id="ytVideos" class="grid"></div><h3>💬 Comentarios</h3><div id="ytComments"></div></section>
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
    if($("clintyBalance"))$("clintyBalance").textContent=Number(profile.clintyCoins||0).toLocaleString("es-ES");
    $("profileStats").textContent = `Partidas: ${profile.totalGames || 0} · Aciertos: ${profile.totalGuesses || 0} · Victorias: ${profile.totalWins || 0}`;
    const preview=$("profileAvatarPreview");if(preview){preview.src=profile.avatar||"";preview.style.display=profile.avatar?"block":"none";}
    const saveAvatarButton=$("saveAvatar");if(saveAvatarButton){saveAvatarButton.disabled=false;saveAvatarButton.textContent="Guardar dibujo como foto de perfil (gratis)";}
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
    $("puppetPage").classList.toggle("hidden",page!=="puppet");
    $("waterPage").classList.toggle("hidden",page!=="water");
    $("fishingPage").classList.toggle("hidden",page!=="fishing");
    $("artPage").classList.toggle("hidden",page!=="art");
    $("pacmanPage").classList.toggle("hidden",page!=="pacman");
    if($("youtuberPage"))$("youtuberPage").classList.toggle("hidden",page!=="youtuber");

    $("navGame").className=page==="game"?"":"secondary";
    $("navShop").className=page==="shop"?"":"secondary";
    $("navInventory").className=page==="inventory"?"":"secondary";
    $("navAchievements").className=page==="achievements"?"":"secondary";
    $("navGarden").className=page==="garden"?"":"secondary";
    $("navDino").className=page==="dino"?"":"secondary";
    $("navSnake").className=page==="snake"?"":"secondary";
    if($("navPuppet"))$("navPuppet").className=page==="puppet"?"":"secondary";
    if($("navWater"))$("navWater").className=page==="water"?"":"secondary";
    if($("navFishing"))$("navFishing").className=page==="fishing"?"":"secondary";
    if($("navArt"))$("navArt").className=page==="art"?"":"secondary";
    if($("navPacman"))$("navPacman").className=page==="pacman"?"":"secondary";
    if($("navYoutuber"))$("navYoutuber").className=page==="youtuber"?"":"secondary";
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
$("navPuppet").onclick=()=>navigate("puppet");
$("navWater").onclick=()=>navigate("water");
$("navFishing").onclick=()=>{navigate("fishing");renderMyFish();loadPublicFish();};
$("navArt").onclick=()=>{navigate("art");loadArtMarket();};
$("navPacman").onclick=()=>{navigate("pacman");};
$("navYoutuber").onclick=()=>{navigate("youtuber");ytRender();};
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
            <div class="shop-price">💜 ${item.price} ${item.category==="pets"?"Gastersitos":"Gastersitos"}</div>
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
    const image=avatar||(isMe?profile?.avatar:null);
    return image
        ?`<img class="avatar ${frame}" src="${image}" alt="Avatar">`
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

// CARGAR UNA IMAGEN PROPIA EN EL EDITOR DE AVATAR
$("avatarImageUpload").addEventListener("change",event=>{
    const file=event.target.files?.[0];
    if(!file)return;
    if(!(profile?.inventory||[]).includes("profile_avatar_custom")){event.target.value="";$ ("avatarMsg").textContent="Primero compra Foto de perfil personalizada en la tienda para subir imágenes. Dibujar sigue siendo gratis.";return;}
    if(!file.type.startsWith("image/"))return $("avatarMsg").textContent="Selecciona un archivo de imagen válido.";
    if(file.size>2*1024*1024)return $("avatarMsg").textContent="La imagen debe pesar menos de 2 MB.";
    const reader=new FileReader();
    reader.onload=()=>{
        const img=new Image();
        img.onload=()=>{
            ctx.clearRect(0,0,canvas.width,canvas.height);
            ctx.fillStyle="#ffffff";ctx.fillRect(0,0,canvas.width,canvas.height);
            const scale=Math.min(canvas.width/img.width,canvas.height/img.height);
            const w=img.width*scale,h=img.height*scale;
            ctx.drawImage(img,(canvas.width-w)/2,(canvas.height-h)/2,w,h);
            undoStack=[];$("avatarMsg").textContent="Imagen cargada. Pulsa Guardar como foto de perfil.";
        };
        img.onerror=()=>$("avatarMsg").textContent="No se pudo abrir esa imagen.";
        img.src=reader.result;
    };
    reader.onerror=()=>$("avatarMsg").textContent="No se pudo leer el archivo.";
    reader.readAsDataURL(file);
});

// GUARDAR AVATAR
$("saveAvatar").onclick=()=>{
    const image=canvas.toDataURL("image/png");
    socket.emit("avatar:save",{image,sourceType:$ ("avatarImageUpload").files?.length?"upload":"drawing"},result=>{
        if(result?.ok){profile=result.profile;updateProfile();renderShop();$("avatarMsg").textContent="¡Imagen guardada como tu foto de perfil!";}
        else $("avatarMsg").textContent=result?.error||"No se pudo guardar la imagen.";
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

    const isHost=room.hostId===socket.id || room.players?.some(p=>p.id===socket.id && p.isHost);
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
    socket.timeout(5000).emit("room:giveCoins",{targetId,amount},(timeoutError,result)=>{
        if(timeoutError){$("giftBtn").disabled=false;$("giftMessage").textContent="El servidor no respondió. Comprueba la conexión y vuelve a intentarlo.";return;}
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
    $("stopLobbyControls").classList.toggle("hidden",room.mode!=="stop");
    $("impostorLobbyControls").classList.toggle("hidden",room.mode!=="impostor");
    $("whoLobbyControls").classList.toggle("hidden",room.mode!=="who");
    if(room.impostorConfig){$("impostorCount").value=String(room.impostorConfig.impostors||1);$("impostorTalk").value=String(room.impostorConfig.talkSeconds||90);$("impostorVoteTime").value=String(room.impostorConfig.voteSeconds||30);$("impostorHint").value=room.impostorConfig.hint?"yes":"no";$("impostorCategory").value=room.impostorConfig.category||"Todas";}
    $("garticModeSelect").value=room.garticMode||"normal";
    if(room.garticWriteSeconds)$("garticWriteTime").value=String(room.garticWriteSeconds);
    if(room.garticDrawSeconds)$("garticDrawTime").value=String(room.garticDrawSeconds);
    $("startBtn").textContent=room.mode==="gartic"?"Empezar Gartic Phone":room.mode==="escribillo"?"Empezar Escribillo":room.mode==="stop"?"Empezar Stop":room.mode==="impostor"?"🕵️ Empezar Impostor":"Empezar partida";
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

    const ready=room.players.length>=(room.mode==="impostor"?3:2)&&(room.mode!=="who"||room.cardsCount===room.players.length);
    $("startBtn").disabled=!ready;
    $("hostStart").classList.toggle("hidden",room.hostId!==socket.id);

    $("lobbyInfo").textContent=room.hostId===socket.id
        ?(room.mode==="gartic"?"Eres el anfitrión. Elige Normal o Rompehielos y comienza cuando quieras.":room.mode==="escribillo"?"Eres el anfitrión. Añade palabras y configura las rondas.":room.mode==="impostor"?"Eres el anfitrión. Configura impostores, tiempos y pista. Se necesitan 3 jugadores.":"Eres el anfitrión. Puedes iniciar la partida cuando todos estén preparados.")
        :"Esperando a que el anfitrión inicie la partida.";
}

$("garticModeSelect").onchange=()=>{
    if(!room||room.mode!=="gartic"||room.hostId!==socket.id)return;
    socket.emit("gartic:setMode",{mode:$("garticModeSelect").value},result=>{
        if(!result?.ok)toast(result?.error||"No se pudo cambiar el modo.");
    });
};

$("saveGarticTimers").onclick=()=>socket.emit("gartic:setTimers",{writeSeconds:Number($("garticWriteTime").value),drawSeconds:Number($("garticDrawTime").value)},r=>toast(r?.ok?"Tiempos guardados.":(r?.error||"Error al guardar tiempos.")));
$("saveImpostorConfig").onclick=()=>{if(!room||room.mode!=="impostor"||room.hostId!==socket.id)return;socket.emit("impostor:config",{impostors:Number($("impostorCount").value),talkSeconds:Number($("impostorTalk").value),voteSeconds:Number($("impostorVoteTime").value),hint:$("impostorHint").value==="yes",category:$("impostorCategory").value},r=>toast(r?.ok?"Configuración de Impostor guardada.":(r?.error||"No se pudo guardar.")));};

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
    if(room.mode==="slither"){$("whoGameUI").classList.add("hidden");$("garticGameUI").classList.add("hidden");$("escribilloGameUI").classList.add("hidden");$("stopGameUI").classList.add("hidden");$("impostorGameUI").classList.add("hidden");$("slitherGameUI").classList.remove("hidden");$("slitherStart").classList.toggle("hidden",room.started||room.hostId!==socket.id);renderSlither();return;}
    $("slitherGameUI").classList.add("hidden");
    if(room.mode==="impostor"){$("whoGameUI").classList.add("hidden");$("garticGameUI").classList.add("hidden");$("escribilloGameUI").classList.add("hidden");$("stopGameUI").classList.add("hidden");$("impostorGameUI").classList.remove("hidden");renderImpostor();return;}
    $("impostorGameUI").classList.add("hidden");
    if(room.mode==="gartic"){
        $("whoGameUI").classList.add("hidden");$("escribilloGameUI").classList.add("hidden");$("stopGameUI").classList.add("hidden");
        $("garticGameUI").classList.remove("hidden");renderGartic();return;
    }
    if(room.mode==="escribillo"){$("whoGameUI").classList.add("hidden");$("garticGameUI").classList.add("hidden");$("stopGameUI").classList.add("hidden");$("escribilloGameUI").classList.remove("hidden");renderEscribillo();return;}
    if(room.mode==="stop"){$("whoGameUI").classList.add("hidden");$("garticGameUI").classList.add("hidden");$("escribilloGameUI").classList.add("hidden");$("stopGameUI").classList.remove("hidden");renderStop();return;}
    $("whoGameUI").classList.remove("hidden");$("garticGameUI").classList.add("hidden");$("escribilloGameUI").classList.add("hidden");$("stopGameUI").classList.add("hidden");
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

        if(p.isMe && p.myCharacter){
            character=`
                <img class="character" src="${p.myCharacter.image}" alt="Tu personaje">
                <div class="character-name">${esc(p.myCharacter.name)}</div>
                <div class="small" style="color:var(--green);font-weight:800">¡LO HAS ADIVINADO!</div>`;
        }else if(p.isMe){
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

        const isHost=room.hostId===socket.id || room.players?.some(p=>p.id===socket.id && p.isHost);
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
function renderStop(){const g=room?.stop;if(!g)return;$("stopLetter").textContent=g.letter||"?";$("stopRound").textContent=`Ronda ${g.round}/${g.totalRounds}`;$("stopStatus").textContent=room.lastMessage||"";$("stopWriteArea").classList.toggle("hidden",g.phase!=="write");$("stopReviewArea").classList.toggle("hidden",g.phase!=="review");$("stopPodium").classList.toggle("hidden",g.phase!=="podium");$("stopPlayers").innerHTML=(g.players||[]).map(p=>`<div class="player"><strong>${esc(p.name)}</strong><div>${Number(p.score||0)} puntos</div></div>`).join("");if(g.deadline){const left=Math.max(0,Math.ceil((g.deadline-Date.now())/1000));$("stopCountdown").textContent=`⏱ ${left}s`;}else $("stopCountdown").textContent="";if(g.phase==="write"){const saved=g.myAnswers||{},signature=(g.categories||[]).join("|")+":"+g.letter;if($("stopInputs").dataset.signature!==signature){$("stopInputs").dataset.signature=signature;$("stopInputs").innerHTML=(g.categories||[]).map(c=>`<label>${esc(c)}<input data-stop-category="${esc(c)}" placeholder="Empieza por ${esc(g.letter)}" maxlength="60"></label>`).join("");$("stopInputs").querySelectorAll("input").forEach(input=>input.onchange=()=>socket.emit("stop:answer",{category:input.dataset.stopCategory,word:input.value},r=>{if(!r?.ok)toast(r?.error||"Respuesta no válida.");}));}$("stopInputs").querySelectorAll("input").forEach(input=>{if(document.activeElement!==input&&saved[input.dataset.stopCategory]!==undefined)input.value=saved[input.dataset.stopCategory];});$("stopPress").disabled=Object.keys(saved).length<(g.categories||[]).length;}else if(g.phase==="review"){const item=g.reviewItem;$("stopReviewCategory").textContent=item?.category||"Categoría";$("stopReviewWord").textContent=item?.word||"(Sin respuesta)";$("stopReviewAuthor").textContent=item?`Escrita por ${item.name||"un jugador"}`:"";$("stopVoteStatus").textContent=g.myVote?"Tu voto ya está registrado.":"¿La palabra es válida y empieza por la letra indicada?";$("stopAccept").disabled=!!g.myVote;$("stopReject").disabled=!!g.myVote;}else if(g.phase==="podium"){$("stopRanking").innerHTML=(g.players||[]).slice().sort((a,b)=>b.score-a.score).map((p,i)=>`<div class="rank-row"><strong>${["🥇","🥈","🥉"][i]||`${i+1}.`} ${esc(p.name)}</strong><strong>${p.score} puntos</strong></div>`).join("");$("stopNewGame").classList.toggle("hidden",room.hostId!==socket.id);}}
$("stopPress").onclick=()=>socket.emit("stop:press",r=>{if(!r?.ok)toast(r?.error||"No se pudo pulsar STOP.");});
function stopVote(v){socket.emit("stop:vote",{vote:v},r=>{if(!r?.ok)toast(r?.error||"No se pudo guardar el voto.");});}
$("stopAccept").onclick=()=>stopVote(1);$("stopReject").onclick=()=>stopVote(-1);$("stopNewGame").onclick=()=>socket.emit("room:newGame",r=>{if(!r?.ok)toast(r?.error||"No se pudo reiniciar.");});

function autoSubmitGartic(){const g=room?.gartic;if(!g||g.mySubmitted)return;const key=[g.sessionId,g.phase,g.stage,g.iceIndex,g.deadline].join(":");if(window._garticAutoSubmitted===key)return;window._garticAutoSubmitted=key;let payload={};if(g.phase==="prompts")payload={value:$ ("garticPhrase").value.trim()||"(Sin frase)"};else if(g.phase==="draw")payload={image:gCanvas.toDataURL("image/jpeg",0.72)};else if(g.phase==="describe")payload={value:$ ("garticDescribeText").value.trim()||"(Sin descripción)"};else return;socket.emit("gartic:submit",payload,r=>{if(!r?.ok){window._garticAutoSubmitted="";toast(r?.error||"No se pudo enviar automáticamente.");}else{if(g.phase==="prompts")$("garticPhrase").value="";if(g.phase==="describe")$("garticDescribeText").value="";toast("⏱️ ¡Tiempo! Tu contenido se ha enviado automáticamente.");}});}
function updateGarticCountdown(){const g=room?.gartic,el=$("garticCountdown");if(!g?.deadline){el.textContent="";el.classList.remove("low");gRingPlayed=false;return;}const left=Math.max(0,Math.ceil((g.deadline-Date.now())/1000)),m=Math.floor(left/60),s=left%60;el.textContent=`⏱ ${m}:${String(s).padStart(2,"0")}`;el.classList.toggle("low",left<=10);if(left<=10&&!gRingPlayed){gRing();gRingPlayed=true;}if(left>10)gRingPlayed=false;if(left===0&&!g.mySubmitted)autoSubmitGartic();}setInterval(updateGarticCountdown,250);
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
    const autoKey=[g.sessionId,g.phase,g.stage,g.iceIndex,g.deadline].join(":");if(window._garticAutoPhase!==autoKey){window._garticAutoPhase=autoKey;window._garticAutoSubmitted="";}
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
document.addEventListener("keydown",ev=>{const t=ev.target;if(t&&(t.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(t.tagName)))return;if($("snakePage").classList.contains("hidden"))return;const key=ev.key.length===1?ev.key.toLowerCase():ev.key;const m={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};if(m[key]){ev.preventDefault();snakeTurn(...m[key]);}});
document.querySelectorAll("[data-snake-dir]").forEach(button=>button.addEventListener("pointerdown",ev=>{ev.preventDefault();const [x,y]=button.dataset.snakeDir.split(",").map(Number);snakeTurn(x,y);}));
$("snakeStart").onclick=()=>{$("snakeMessage").textContent="¡Recoge monedas!";snakeReset();};
$("snakeClaim").onclick=()=>{const reward=Math.floor(snakeScore/100);if(reward<1)return toast("Necesitas 100 puntos por Gastersito.");socket.emit("clicker:claim",{clicks:Math.min(100,reward*100)},r=>{if(!r?.ok)return toast(r?.error||"No se pudo canjear.");profile=r.profile;updateProfile();snakeScore%=100;$("snakeScore").textContent=snakeScore;$("snakeMessage").textContent=`¡Has conseguido ${r.reward} Gastersitos!`;});};
snakeDraw();

// DINO RUN disponible desde la pestaña en cualquier juego.
const dinoCanvas=$("dinoCanvas"),dctx=dinoCanvas.getContext("2d");
let dinoRunning=false,dinoScore=0,dinoY=165,dinoV=0,dinoObs=760,dinoFrame=0,dinoLast=0;
function dinoDraw(){dctx.clearRect(0,0,760,230);dctx.fillStyle="#333";dctx.fillRect(0,190,760,3);dctx.font="34px sans-serif";dctx.fillText("🦖",65,dinoY);dctx.fillText("🌵",dinoObs,188);dctx.font="16px sans-serif";dctx.fillText("CLINTY RUN",12,24);}
function dinoLoop(t){if(!dinoRunning)return;const dt=Math.min(32,t-dinoLast||16);dinoLast=t;dinoV+=.0018*dt;dinoY+=dinoV*dt;if(dinoY>165){dinoY=165;dinoV=0;}dinoObs-=.32*dt;if(dinoObs< -30){dinoObs=760;dinoScore+=10;}if(dinoObs<100&&dinoObs>55&&dinoY>140){dinoRunning=false;$("dinoMessage").textContent="¡Fin! Puntos: "+dinoScore;}else if(dinoObs<100&&dinoObs>55&&dinoY<=140)dinoScore+=1;$("dinoScore").textContent=dinoScore;dinoDraw();if(dinoRunning)dinoFrame=requestAnimationFrame(dinoLoop);}
function dinoJump(){if(dinoRunning&&dinoY>=165)dinoV=-.55;}
$("dinoStart").onclick=()=>{cancelAnimationFrame(dinoFrame);dinoRunning=true;dinoScore=0;dinoY=165;dinoV=0;dinoObs=760;dinoLast=0;$("dinoScore").textContent="0";$("dinoMessage").textContent="¡Corre!";dinoFrame=requestAnimationFrame(dinoLoop);};
dinoCanvas.addEventListener("pointerdown",dinoJump);
document.addEventListener("keydown",e=>{if((e.code==="Space"||e.code==="ArrowUp")&&!$("dinoPage").classList.contains("hidden")){e.preventDefault();dinoJump();}});
$("dinoClaim").onclick=()=>{const reward=Math.floor(dinoScore/100);if(reward<1)return toast("Necesitas 100 puntos por Gastersito.");socket.emit("clicker:claim",{clicks:Math.min(100,reward*100)},r=>{if(!r?.ok)return toast(r?.error||"No se pudo canjear.");profile=r.profile;updateProfile();dinoScore%=100;$("dinoScore").textContent=dinoScore;$("dinoMessage").textContent="¡Has conseguido "+r.reward+" Gastersitos!";});};
dinoDraw();

// GIVE GIFTS GIVE LIFE: niveles progresivos con obstáculos y más espíritus.
const puppetCanvas=$("puppetCanvas"),puppetCtx=puppetCanvas.getContext("2d");
let puppetPos={x:360,y:360},puppetKeys={},puppetLevel=Math.max(1,Number(localStorage.getItem("clinty_puppet_level_"+profileId))||1),puppetKids=[],puppetObstacles=[],puppetNearby=-1,puppetGifts=0,puppetBusy=false;
function puppetBuildLevel(){const count=Math.min(3+puppetLevel,14);puppetKids=[];for(let i=0;i<count;i++){let x=65+(i%5)*145,y=105+Math.floor(i/5)*105;puppetKids.push({x,y,emoji:["👧","👦","🧒","👧","👦"][i%5],given:false});}puppetObstacles=[];const n=Math.min(puppetLevel+1,9);for(let i=0;i<n;i++){puppetObstacles.push({x:110+(i%4)*155,y:165+Math.floor(i/4)*100,w:48,h:42,emoji:i%2?"🪑":"📦"});}puppetPos={x:360,y:370};puppetDraw();$("puppetMessage").textContent=`Nivel ${puppetLevel}: entrega regalos a ${count} espíritus. ¡Cuidado con los obstáculos!`;}
function puppetHitsObstacle(x,y){return puppetObstacles.some(o=>x>o.x-24&&x<o.x+o.w+24&&y>o.y-24&&y<o.y+o.h+24);}
function puppetDraw(){if(!puppetCtx)return;puppetCtx.clearRect(0,0,720,420);puppetCtx.fillStyle="#263345";puppetCtx.fillRect(0,0,720,420);puppetCtx.strokeStyle="#53647a";puppetCtx.lineWidth=5;puppetCtx.strokeRect(12,12,696,396);puppetCtx.fillStyle="#3b2e4e";puppetCtx.fillRect(270,20,180,48);puppetCtx.fillStyle="#fff";puppetCtx.font="bold 18px sans-serif";puppetCtx.fillText("PIZZERÍA · NIVEL "+puppetLevel,285,51);puppetObstacles.forEach(o=>{puppetCtx.font="34px sans-serif";puppetCtx.fillText(o.emoji,o.x,o.y+30);});puppetKids.forEach(k=>{puppetCtx.font="32px sans-serif";puppetCtx.fillText(k.given?"🌟":k.emoji,k.x-16,k.y+10);puppetCtx.font="12px sans-serif";puppetCtx.fillStyle=k.given?"#a7f3d0":"#fff";puppetCtx.fillText(k.given?"¡Feliz!":"ESPÍRITU",k.x-28,k.y+29);});puppetCtx.save();puppetCtx.translate(puppetPos.x,puppetPos.y);puppetCtx.fillStyle="#111018";puppetCtx.beginPath();puppetCtx.ellipse(0,27,17,25,0,0,Math.PI*2);puppetCtx.fill();puppetCtx.fillStyle="#ececf4";puppetCtx.beginPath();puppetCtx.ellipse(0,-5,22,25,0,0,Math.PI*2);puppetCtx.fill();puppetCtx.fillStyle="#111018";puppetCtx.beginPath();puppetCtx.ellipse(-8,-9,4,6,0,0,Math.PI*2);puppetCtx.ellipse(8,-9,4,6,0,0,Math.PI*2);puppetCtx.fill();puppetCtx.fillStyle="#8d5be8";puppetCtx.fillRect(-12,10,5,12);puppetCtx.fillRect(7,10,5,12);puppetCtx.restore();puppetNearby=puppetKids.findIndex(k=>!k.given&&Math.hypot(k.x-puppetPos.x,k.y-puppetPos.y)<58);puppetCtx.font="bold 14px sans-serif";puppetCtx.fillStyle="#ffe08a";puppetCtx.fillText(puppetNearby>=0?"¡Estás cerca! Elige un regalo abajo.":"Acércate a un espíritu para entregar un regalo.",170,398);document.querySelectorAll("[data-puppet-gift]").forEach(b=>b.disabled=puppetNearby<0||puppetBusy);}
function puppetMove(dx,dy){const nx=Math.max(42,Math.min(678,puppetPos.x+dx)),ny=Math.max(70,Math.min(380,puppetPos.y+dy));if(!puppetHitsObstacle(nx,ny)){puppetPos.x=nx;puppetPos.y=ny;}puppetDraw();}
function puppetLoop(){if(!$ ("puppetPage").classList.contains("hidden")){let dx=0,dy=0;if(puppetKeys.ArrowLeft||puppetKeys.a)dx-=3;if(puppetKeys.ArrowRight||puppetKeys.d)dx+=3;if(puppetKeys.ArrowUp||puppetKeys.w)dy-=3;if(puppetKeys.ArrowDown||puppetKeys.s)dy+=3;if(dx||dy)puppetMove(dx,dy);}requestAnimationFrame(puppetLoop);}
document.addEventListener("keydown",e=>{const t=e.target;if(t&&(t.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(t.tagName)))return;if($("puppetPage").classList.contains("hidden"))return;const key=e.key.length===1?e.key.toLowerCase():e.key;if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight","w","a","s","d"].includes(key)){puppetKeys[key]=true;e.preventDefault();}});document.addEventListener("keyup",e=>{puppetKeys[e.key]=false;});window.addEventListener("blur",()=>puppetKeys={});
document.querySelectorAll("[data-puppet-dir]").forEach(b=>{const [dx,dy]=b.dataset.puppetDir.split(",").map(Number);const key=dx<0?"ArrowLeft":dx>0?"ArrowRight":dy<0?"ArrowUp":"ArrowDown";b.addEventListener("pointerdown",e=>{e.preventDefault();puppetKeys[key]=true;});for(const ev of ["pointerup","pointercancel","pointerleave"])b.addEventListener(ev,()=>puppetKeys[key]=false);});
document.querySelectorAll("[data-puppet-gift]").forEach(button=>button.onclick=()=>{if(puppetNearby<0||puppetBusy)return;const kid=puppetKids[puppetNearby];if(kid.given)return;puppetBusy=true;puppetDraw();socket.emit("puppet:gift",{giftId:button.dataset.puppetGift},r=>{puppetBusy=false;if(!r?.ok){puppetDraw();return toast(r?.error||"No se pudo entregar el regalo.");}kid.given=true;puppetGifts++;profile=r.profile;updateProfile();const names={star:"estrella",heart:"corazón",balloon:"globo",plush:"peluchito"};if(puppetKids.every(k=>k.given)){puppetLevel++;localStorage.setItem("clinty_puppet_level_"+profileId,String(puppetLevel));puppetBuildLevel();toast("¡Nivel completado! Ahora hay más espíritus y obstáculos.");}else{$("puppetMessage").textContent=`¡Regalo entregado: ${names[button.dataset.puppetGift]}! +${r.reward} Gastersitos. Nivel ${puppetLevel} · ${puppetKids.filter(k=>!k.given).length} por alegrar.`;puppetDraw();}});});
puppetBuildLevel();puppetLoop();

// MINIJUEGO: UN VASO DE AGUA = 1 GASTERSITO.
$("drinkWater").onclick=()=>{const b=$("drinkWater");b.disabled=true;socket.emit("water:drink",{},r=>{b.disabled=false;if(!r?.ok)return toast(r?.error||"No se pudo registrar el vaso.");profile=r.profile;updateProfile();$("waterMessage").textContent=`¡Vaso virtual registrado! Total: ${profile.waterCups||0}. +1 Gastersito. Puedes registrar otro en 30 segundos.`;});};

// PESCA Y GALERÍA PERSISTENTE COMPARTIDA.
function renderMyFish(){if(!profile)return;const fish=profile.fishGallery||[];$("myFishGallery").innerHTML=fish.length?fish.slice().reverse().map(f=>`<div class="shop-item"><div class="shop-icon">${esc(f.emoji)}</div><strong>${esc(f.name)}</strong><div class="small">${esc(f.rarity)}</div></div>`).join(""):'<p class="muted">Todavía no has pescado nada.</p>';}
function loadPublicFish(){socket.emit("fishing:gallery:get",{},r=>{if(!r?.ok)return;$("publicFishGalleries").innerHTML=r.galleries.length?r.galleries.map(g=>`<div class="shop-item"><strong>${esc(g.owner)}</strong><div class="small">${g.fish.map(f=>esc(f.emoji)).join(" ")}</div><div class="small">${g.fish.length} capturas · ${g.fish.slice(-8).map(f=>esc(f.name)).join(", ")}</div></div>`).join(""):'<p class="muted">Aún no hay galerías públicas.</p>';});}
$("refreshFishGalleries").onclick=loadPublicFish;
$("fishButton").onclick=()=>{const b=$("fishButton");b.disabled=true;$("fishingScene").textContent="🎣 🫧 🫧";$("fishMessage").textContent="Esperando a que pique…";setTimeout(()=>socket.emit("fishing:catch",{},r=>{b.disabled=false;if(!r?.ok){$("fishMessage").textContent=r?.error||"No se pudo pescar.";return;}profile=r.profile;updateProfile();renderMyFish();loadPublicFish();$("fishingScene").textContent="🎣 ✨ "+r.fish.emoji;$("fishMessage").textContent=`¡Has pescado ${r.fish.name}! Rareza: ${r.fish.rarity}. Se ha añadido a tu galería.`;}),900);};

// IMPOSTOR: la información del rol y la palabra llega solo al jugador correspondiente.
function renderImpostor(){const g=room?.impostor;if(!g)return;const me=room.players.find(p=>p.isMe);const left=Math.max(0,Math.ceil(((g.deadline||0)-Date.now())/1000));$("impostorCountdown").textContent=`⏱ ${Math.floor(left/60)}:${String(left%60).padStart(2,"0")}`;$("impostorCountdown").classList.toggle("low",left<=10);$("impostorPhaseTitle").textContent=g.phase==="talk"?`💬 Charla · Ronda ${g.round}`:g.phase==="vote"?"🗳️ Votación": "🏁 Partida terminada";$("impostorStatus").textContent=room.lastMessage||"";const impostor=g.myRole==="impostor";$("impostorChatArea").classList.toggle("hidden",g.phase!=="talk");$("impostorChatMessages").innerHTML=(g.chat||[]).map(m=>`<p style="margin:5px 0"><strong>${esc(m.name)}:</strong> ${esc(m.message)}</p>`).join("")||"<p class=\"small muted\">Todavía no hay mensajes. ¡Empezad preguntando!</p>";$("impostorChatMessages").scrollTop=$("impostorChatMessages").scrollHeight;$("impostorRoleTitle").textContent=impostor?"🔴 ERES IMPOSTOR":"🟢 ERES CIVIL";$("impostorSecretText").textContent=impostor?(g.myCategory?`Categoría: ${g.myCategory}`:"No tienes palabra. ¡Disimula!"):`Tu palabra: ${g.myWord||"—"}`;$("impostorSecretCard").style.borderColor=impostor?"#e05252":"#36b37e";$("impostorAlivePlayers").innerHTML=g.players.map(p=>`<div class="player ${p.alive?"":"guessed"}">${avatarHTML(room.players.find(x=>x.id===p.id)?.avatar,p.isMe)}<h3>${esc(p.name)} ${p.isMe?"(TÚ)":""}</h3><div class="small">${p.alive?"🟢 Sigue en partida":"❌ Expulsado"}</div></div>`).join("");const canVote=g.phase==="vote"&&me&&g.alive.some(p=>p.id===socket.id)&&!g.myVoted;$("impostorVoteArea").classList.toggle("hidden",g.phase!=="vote");$("impostorVoteButtons").innerHTML=canVote?g.players.filter(p=>p.alive&&!p.isMe).map(p=>`<button class="secondary" data-impostor-vote="${p.id}">Votar a ${esc(p.name)}</button>`).join(""):"";$("impostorVoteStatus").textContent=g.phase==="vote"?(g.myVoted?"Tu voto ya está registrado.":`Votos recibidos: ${g.votes}/${g.requiredVotes}`):"";document.querySelectorAll("[data-impostor-vote]").forEach(b=>b.onclick=()=>socket.emit("impostor:vote",{targetId:b.dataset.impostorVote},r=>{if(!r?.ok)toast(r?.error||"No se pudo votar.");else renderImpostor();}));$("impostorGuessArea").classList.toggle("hidden",!impostor||!g.canGuess||g.phase==="finished");if(g.phase==="finished"){$("impostorFinished").classList.remove("hidden");$("impostorWinnerTitle").textContent=g.result==="civiles"?"🏆 ¡GANAN LOS CIVILES!":"🕵️ ¡GANAN LOS IMPOSTORES!";$ ("impostorReveal").textContent=`La palabra era: ${g.myWord||"(revelada al terminar)"}. ${room.lastMessage}`;$("impostorNewGame").classList.toggle("hidden",room.hostId!==socket.id);$("impostorHostWait").textContent=room.hostId===socket.id?"Puedes preparar otra partida.":"Esperando al anfitrión para una nueva partida.";}else{$("impostorFinished").classList.add("hidden");}}
function sendImpostorChat(){const message=$("impostorChatInput").value.trim();if(!message)return;$("impostorChatSend").disabled=true;socket.emit("impostor:chat",{message},r=>{$("impostorChatSend").disabled=false;if(!r?.ok)toast(r?.error||"No se pudo enviar.");else{$("impostorChatInput").value="";}});}
$("impostorChatSend").onclick=sendImpostorChat;$("impostorChatInput").addEventListener("keydown",e=>{if(e.key==="Enter"){e.preventDefault();sendImpostorChat();}});
$("impostorGuessBtn").onclick=()=>{const word=$("impostorGuessInput").value.trim();if(!word)return;socket.emit("impostor:guess",{word},r=>{$("impostorGuessMessage").textContent=r?.ok?"¡Has acertado!":(r?.error||"No se pudo comprobar.");if(!r?.ok)$ ("impostorGuessInput").select();});};
$("impostorNewGame").onclick=()=>socket.emit("room:newGame",r=>{if(!r?.ok)toast(r?.error||"No se pudo preparar otra partida.");});
setInterval(()=>{if(room?.mode==="impostor"&&(room.started||room.finished))renderImpostor();},300);

// CLINTYCOINS: conversión 1:10 y mercado de arte.
$("exchangeBtn").onclick=()=>socket.emit("currency:exchange",{amount:Number($("exchangeAmount").value)},r=>{if(!r?.ok){$("exchangeMessage").textContent=r?.error||"No se pudo canjear.";return;}profile=r.profile;updateProfile();$("exchangeMessage").textContent=`¡Canje realizado! +${r.received} Gastersitos.`;});
const artCanvas=$("artCanvas"),artCtx=artCanvas.getContext("2d");artCtx.fillStyle="#fff";artCtx.fillRect(0,0,600,420);let artDown=false,artLast=null,artTool="pencil",artHistory=[];
function artSaveUndo(){if(artHistory.length>=40)artHistory.shift();artHistory.push(artCtx.getImageData(0,0,600,420));}
function artPoint(e){const r=artCanvas.getBoundingClientRect();return{x:(e.clientX-r.left)*600/r.width,y:(e.clientY-r.top)*420/r.height};}
function artSetTool(tool){artTool=tool;["artPencil","artEraser","artFill"].forEach(id=>$(id).className=(id==="art"+tool[0].toUpperCase()+tool.slice(1))?"":"secondary");}
function artFloodFill(x,y){const w=600,h=420,img=artCtx.getImageData(0,0,w,h),d=img.data,ix=Math.max(0,Math.min(w-1,Math.floor(x))),iy=Math.max(0,Math.min(h-1,Math.floor(y))),start=(iy*w+ix)*4,target=[d[start],d[start+1],d[start+2],d[start+3]],rgb=$("artColor").value,fill=[parseInt(rgb.slice(1,3),16),parseInt(rgb.slice(3,5),16),parseInt(rgb.slice(5,7),16),255];if(target.every((v,i)=>v===fill[i]))return;const stack=[iy*w+ix],seen=new Uint8Array(w*h);while(stack.length){const n=stack.pop();if(n<0||n>=w*h||seen[n])continue;seen[n]=1;const k=n*4;if(Math.abs(d[k]-target[0])+Math.abs(d[k+1]-target[1])+Math.abs(d[k+2]-target[2])>30||d[k+3]!==target[3])continue;d[k]=fill[0];d[k+1]=fill[1];d[k+2]=fill[2];d[k+3]=fill[3];const px=n%w,py=(n/w)|0;if(px>0)stack.push(n-1);if(px<w-1)stack.push(n+1);if(py>0)stack.push(n-w);if(py<h-1)stack.push(n+w);}artCtx.putImageData(img,0,0);}
artCanvas.addEventListener("pointerdown",e=>{const p=artPoint(e);if(artTool==="fill"){artSaveUndo();artFloodFill(p.x,p.y);return;}artSaveUndo();artDown=true;artLast=p;artCanvas.setPointerCapture(e.pointerId);artCtx.fillStyle=artTool==="eraser"?"#ffffff":$("artColor").value;artCtx.beginPath();artCtx.arc(p.x,p.y,Number($("artSize").value)/2,0,Math.PI*2);artCtx.fill();});
artCanvas.addEventListener("pointermove",e=>{if(!artDown)return;const p=artPoint(e);artCtx.strokeStyle=artTool==="eraser"?"#ffffff":$("artColor").value;artCtx.lineWidth=Number($("artSize").value);artCtx.lineCap="round";artCtx.lineJoin="round";artCtx.beginPath();artCtx.moveTo(artLast.x,artLast.y);artCtx.lineTo(p.x,p.y);artCtx.stroke();artLast=p;});for(const ev of ["pointerup","pointercancel","pointerleave"])artCanvas.addEventListener(ev,()=>artDown=false);
$("artPencil").onclick=()=>artSetTool("pencil");$("artEraser").onclick=()=>artSetTool("eraser");$("artFill").onclick=()=>artSetTool("fill");$("artUndo").onclick=()=>{const prev=artHistory.pop();if(prev)artCtx.putImageData(prev,0,0);};
function loadArtMarket(){socket.emit("art:market:get",{},r=>{if(!r?.ok)return;$("artMarket").innerHTML=r.items.length?r.items.map(a=>`<div class="shop-item"><img src="${a.image}" alt="${esc(a.title)}" style="width:100%;height:160px;object-fit:contain;background:white;border-radius:8px"><h3>${esc(a.title)}</h3><div class="small">Por ${esc(a.seller)}</div><strong>🪙 ${a.price} ClintyCoins</strong><button data-art-buy="${esc(a.id)}">Comprar</button></div>`).join(""):'<p class="muted">Todavía no hay obras a la venta.</p>';$("artMarket").querySelectorAll("[data-art-buy]").forEach(b=>b.onclick=()=>socket.emit("art:buy",{artId:b.dataset.artBuy},r=>{if(!r?.ok)return toast(r?.error||"No se pudo comprar.");profile=r.profile;updateProfile();loadArtMarket();toast("¡Obra comprada!");}));});}
$("artPublish").onclick=()=>{const image=artCanvas.toDataURL("image/png");socket.emit("art:publish",{title:$("artTitle").value,image,price:Number($("artPrice").value)},r=>{if(!r?.ok){$("artMessage").textContent=r?.error||"No se pudo publicar.";return;}$("artMessage").textContent="¡Tu dibujo está a la venta!";loadArtMarket();});};
socket.on("art:market:changed",()=>{if(!$('artPage').classList.contains('hidden'))loadArtMarket();});

// SLITHER MULTIJUGADOR: posiciones y colisiones validadas por servidor.
const slitherCanvas=$("slitherCanvas"),slitherCtx=slitherCanvas.getContext("2d");let slitherLastMove=0;
function renderSlither(){if(!room?.slither)return;const g=room.slither;const me=g.snakes.find(s=>s.id===socket.id);const cx=me?.body?.[0]?.x||1000,cy=me?.body?.[0]?.y||800,ox=cx-450,oy=cy-325;slitherCtx.fillStyle="#10231d";slitherCtx.fillRect(0,0,900,650);slitherCtx.strokeStyle="#1c4438";for(let x=Math.floor(ox/50)*50;x<ox+900;x+=50){slitherCtx.beginPath();slitherCtx.moveTo(x-ox,0);slitherCtx.lineTo(x-ox,650);slitherCtx.stroke();}for(let y=Math.floor(oy/50)*50;y<oy+650;y+=50){slitherCtx.beginPath();slitherCtx.moveTo(0,y-oy);slitherCtx.lineTo(900,y-oy);slitherCtx.stroke();}slitherCtx.strokeStyle="#e4d27a";slitherCtx.strokeRect(-ox,-oy,2000,1600);g.food.forEach(f=>{const x=f.x-ox,y=f.y-oy;if(x<0||y<0||x>900||y>650)return;slitherCtx.fillStyle="#ffe66d";slitherCtx.beginPath();slitherCtx.arc(x,y,4,0,Math.PI*2);slitherCtx.fill();});const colors=["#ff6b8a","#6be7ff","#b78aff","#7af0a7","#ffa94d","#f4f4f4"];g.snakes.forEach((sn,i)=>{if(!sn.alive)return;sn.body.forEach((b,j)=>{const x=b.x-ox,y=b.y-oy;if(x< -20||y< -20||x>920||y>670)return;slitherCtx.fillStyle=colors[i%colors.length];slitherCtx.beginPath();slitherCtx.arc(x,y,j===0?10:7,0,Math.PI*2);slitherCtx.fill();});const head=sn.body[0];slitherCtx.fillStyle="#fff";slitherCtx.font="12px system-ui";slitherCtx.fillText(sn.name,head.x-ox+10,head.y-oy-10);});$("slitherPlayers").innerHTML=g.snakes.map(sn=>`<div class="shop-item"><strong>${esc(sn.name)}</strong><div>${sn.alive?"🟢 Vivo":"💀 Eliminado"}</div><div class="small">Tamaño: ${sn.body.length}</div></div>`).join("");if(room.finished)$("slitherMessage").textContent=room.lastMessage;}
$("slitherStart").onclick=()=>socket.emit("game:start",r=>{if(!r?.ok)toast(r?.error||"No se pudo iniciar Slither.");});
function slitherMove(dx,dy){if(!room||room.mode!=="slither"||!room.started)return;const now=Date.now();if(now-slitherLastMove<65)return;slitherLastMove=now;socket.emit("slither:move",{dx,dy});}
window.addEventListener("keydown",e=>{const target=e.target;const typing=target&&(target.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(target.tagName));if(typing)return;const key=e.key.length===1?e.key.toLowerCase():e.key;const dirs={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};if(dirs[key]&&room?.mode==="slither"){e.preventDefault();slitherMove(...dirs[key]);}});

// PAC-MAN LOCAL CON NIVELES PROGRESIVOS.
let pacRun=false,pacLevel=1,pacScore=0,pacPos={x:1,y:1},pacDir={x:0,y:0},pacDots=[],pacGhosts=[];const pacC=$("pacmanCanvas"),pacX=pacC.getContext("2d"),PAC_W=20,PAC_H=17;
function pacBuild(){pacPos={x:1,y:1};pacDir={x:0,y:0};pacDots=[];for(let y=1;y<PAC_H-1;y++)for(let x=1;x<PAC_W-1;x++)if((x*7+y*11+pacLevel)%5!==0)pacDots.push({x,y});pacGhosts=Array.from({length:Math.min(2+pacLevel,6)},(_,i)=>({x:10+i%3,y:7+Math.floor(i/3)}));$("pacLevel").textContent=pacLevel;}
function pacDraw(){pacX.fillStyle="#050510";pacX.fillRect(0,0,600,520);const cw=30,ch=30;for(let y=0;y<PAC_H;y++)for(let x=0;x<PAC_W;x++){if(x===0||y===0||x===PAC_W-1||y===PAC_H-1||((x*3+y*5+pacLevel)%13===0)){pacX.fillStyle="#253cff";pacX.fillRect(x*cw+2,y*ch+2,cw-4,ch-4);}}pacX.fillStyle="#ffe56b";for(const d of pacDots)pacX.beginPath(),pacX.arc(d.x*cw+15,d.y*ch+15,3,0,Math.PI*2),pacX.fill();pacX.fillStyle="#ffdf35";pacX.beginPath();pacX.arc(pacPos.x*cw+15,pacPos.y*ch+15,12,.25,Math.PI*1.75);pacX.lineTo(pacPos.x*cw+15,pacPos.y*ch+15);pacX.fill();pacGhosts.forEach((g,i)=>{pacX.fillStyle=["#ff526c","#55e9ff","#ff9bdf","#ffa94d"][i%4];pacX.beginPath();pacX.arc(g.x*cw+15,g.y*ch+15,12,Math.PI,0);pacX.lineTo(g.x*cw+27,g.y*ch+27);pacX.lineTo(g.x*cw+3,g.y*ch+27);pacX.fill();});$("pacScore").textContent=pacScore;}
function pacTick(){if(!pacRun)return;let nx=pacPos.x+pacDir.x,ny=pacPos.y+pacDir.y;if(nx>0&&ny>0&&nx<PAC_W-1&&ny<PAC_H-1&&!((nx*3+ny*5+pacLevel)%13===0)){pacPos={x:nx,y:ny};const i=pacDots.findIndex(d=>d.x===nx&&d.y===ny);if(i>=0){pacDots.splice(i,1);pacScore+=10;}}pacGhosts.forEach((g,i)=>{const opts=[[1,0],[-1,0],[0,1],[0,-1]].filter(([dx,dy])=>g.x+dx>0&&g.y+dy>0&&g.x+dx<PAC_W-1&&g.y+dy<PAC_H-1&&!((((g.x+dx)*3+(g.y+dy)*5+pacLevel)%13)===0));if(opts.length){opts.sort((a,b)=>{const da=Math.abs(g.x+a[0]-pacPos.x)+Math.abs(g.y+a[1]-pacPos.y),db=Math.abs(g.x+b[0]-pacPos.x)+Math.abs(g.y+b[1]-pacPos.y);return (i%2?db-da:da-db);});const d=Math.random()<.78?opts[0]:opts[Math.floor(Math.random()*opts.length)];g.x+=d[0];g.y+=d[1];}});if(pacGhosts.some(g=>g.x===pacPos.x&&g.y===pacPos.y)){pacRun=false;$("pacMessage").textContent="¡Te ha pillado un fantasma! Pulsa reiniciar.";}else if(!pacDots.length){pacLevel++;pacBuild();$("pacMessage").textContent="¡Nivel superado! Más fantasmas y dificultad.";}pacDraw();if(pacRun)setTimeout(pacTick,Math.max(105,145-pacLevel*3));}
$("pacStart").onclick=()=>{pacLevel=1;pacScore=0;pacBuild();pacRun=true;pacDraw();pacTick();$("pacMessage").textContent="¡Come todos los puntos!";};window.addEventListener("keydown",e=>{
 const target=e.target;
 const typing=target&&(target.isContentEditable||["INPUT","TEXTAREA","SELECT"].includes(target.tagName));
 if(typing||$("pacmanPage").classList.contains("hidden"))return;
 const key=e.key.length===1?e.key.toLowerCase():e.key;
 const m={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};
 if(m[key]){e.preventDefault();pacDir={x:m[key][0],y:m[key][1]};}
});pacBuild();pacDraw();
document.querySelectorAll("[data-pac-dir]").forEach(button=>button.addEventListener("pointerdown",e=>{e.preventDefault();const [x,y]=button.dataset.pacDir.split(",").map(Number);pacDir={x,y};}));


// SIMULADOR DE YOUTUBER: canal, miniaturas dibujadas, comentarios y pala destructible.
const ytState=JSON.parse(localStorage.getItem("clinty_youtuber_v1")||'{"subs":0,"views":0,"coins":0,"videos":[],"thumb":"🎮"}');
if(!Array.isArray(ytState.videos))ytState.videos=[];ytState.videos.forEach(v=>{if(!v.comments)v.comments=[];});
function ytSave(){localStorage.setItem("clinty_youtuber_v1",JSON.stringify(ytState));}
const ytCanvas=$("ytThumbCanvas"),ytCtx=ytCanvas.getContext("2d");let ytTool="pencil",ytDown=false,ytLast=null,ytHistory=[];
function ytInitCanvas(){ytCtx.fillStyle="#ffffff";ytCtx.fillRect(0,0,640,360);ytCtx.fillStyle="#45236b";ytCtx.font="bold 34px system-ui";ytCtx.fillText("¡NUEVO VÍDEO!",22,52);ytCtx.font="100px system-ui";ytCtx.fillText("🎮",260,230);ytHistory=[];}
ytInitCanvas();
function ytSaveUndo(){if(ytHistory.length>=35)ytHistory.shift();ytHistory.push(ytCtx.getImageData(0,0,640,360));}
function ytPoint(e){const r=ytCanvas.getBoundingClientRect();return{x:(e.clientX-r.left)*640/r.width,y:(e.clientY-r.top)*360/r.height};}
function ytSetTool(t){ytTool=t;["ytPencil","ytEraser","ytFill"].forEach(id=>$(id).className=id==="yt"+t[0].toUpperCase()+t.slice(1)?"":"secondary");}
function ytFloodFill(x,y){const w=640,h=360,img=ytCtx.getImageData(0,0,w,h),d=img.data,ix=Math.max(0,Math.min(w-1,Math.floor(x))),iy=Math.max(0,Math.min(h-1,Math.floor(y))),k0=(iy*w+ix)*4,target=[d[k0],d[k0+1],d[k0+2],d[k0+3]],c=$("ytColor").value,fill=[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16),255];if(target.every((v,i)=>v===fill[i]))return;const stack=[iy*w+ix],seen=new Uint8Array(w*h);while(stack.length){const n=stack.pop();if(n<0||n>=w*h||seen[n])continue;seen[n]=1;const k=n*4;if(Math.abs(d[k]-target[0])+Math.abs(d[k+1]-target[1])+Math.abs(d[k+2]-target[2])>30||d[k+3]!==target[3])continue;d[k]=fill[0];d[k+1]=fill[1];d[k+2]=fill[2];d[k+3]=255;const px=n%w,py=(n/w)|0;if(px)stack.push(n-1);if(px<w-1)stack.push(n+1);if(py)stack.push(n-w);if(py<h-1)stack.push(n+w);}ytCtx.putImageData(img,0,0);}
ytCanvas.addEventListener("pointerdown",e=>{const p=ytPoint(e);if(ytTool==="fill"){ytSaveUndo();ytFloodFill(p.x,p.y);return;}ytSaveUndo();ytDown=true;ytLast=p;ytCanvas.setPointerCapture(e.pointerId);ytCtx.fillStyle=ytTool==="eraser"?"#fff":$("ytColor").value;ytCtx.beginPath();ytCtx.arc(p.x,p.y,Number($("ytSize").value)/2,0,Math.PI*2);ytCtx.fill();});
ytCanvas.addEventListener("pointermove",e=>{if(!ytDown)return;const p=ytPoint(e);ytCtx.strokeStyle=ytTool==="eraser"?"#fff":$("ytColor").value;ytCtx.lineWidth=Number($("ytSize").value);ytCtx.lineCap="round";ytCtx.lineJoin="round";ytCtx.beginPath();ytCtx.moveTo(ytLast.x,ytLast.y);ytCtx.lineTo(p.x,p.y);ytCtx.stroke();ytLast=p;});for(const ev of ["pointerup","pointercancel","pointerleave"])ytCanvas.addEventListener(ev,()=>ytDown=false);
$("ytPencil").onclick=()=>ytSetTool("pencil");$("ytEraser").onclick=()=>ytSetTool("eraser");$("ytFill").onclick=()=>ytSetTool("fill");$("ytUndo").onclick=()=>{const prev=ytHistory.pop();if(prev)ytCtx.putImageData(prev,0,0);};$("ytThumbClear").onclick=()=>{ytSaveUndo();ytCtx.fillStyle="#fff";ytCtx.fillRect(0,0,640,360);};
function ytRender(){
 $("ytSubs").textContent=ytState.subs.toLocaleString("es-ES");$("ytViews").textContent=ytState.views.toLocaleString("es-ES");$("ytCoins").textContent=ytState.coins;
 $("ytVideos").innerHTML=ytState.videos.length?ytState.videos.slice().reverse().map(v=>`<article class="shop-item"><img src="${v.thumbImage||""}" alt="Miniatura de ${esc(v.title)}" style="width:100%;max-width:420px;aspect-ratio:16/9;object-fit:contain;background:white;border-radius:9px"><strong>${esc(v.title)}</strong><p class="small">${esc(v.description)}</p><p>👁️ ${v.views} · 👍 ${v.likes} · 👥 +${v.subs}</p></article>`).join(""):'<p class="muted">Todavía no has publicado vídeos.</p>';
 const comments=ytState.videos.flatMap((v,vi)=>v.comments.map((c,ci)=>({v,vi,c,ci})));
 $("ytComments").innerHTML=comments.length?comments.slice().reverse().map(({v,vi,c,ci})=>`<div class="shop-item" style="text-align:left"><strong>${esc(c.name)}</strong><p>${esc(c.text)}</p>${c.reply?`<p class="status">Tu respuesta: ${esc(c.reply)}</p>`:`<input id="ytReply${vi}_${ci}" maxlength="180" placeholder="Escribe una respuesta"><button data-yt-reply="${vi},${ci}">Responder</button>`}</div>`).join(""):'<p class="muted">Los comentarios aparecerán cuando publiques vídeos.</p>';
 $("ytComments").querySelectorAll("[data-yt-reply]").forEach(b=>b.onclick=()=>{const [vi,ci]=b.dataset.ytReply.split(",").map(Number),field=$("ytReply"+vi+"_"+ci),reply=field.value.trim();if(!reply)return;ytState.videos[vi].comments[ci].reply=reply;ytSave();ytRender();});
}
$("ytPublish").onclick=()=>{const title=$("ytTitle").value.trim(),description=$("ytDescription").value.trim();if(title.length<3){$("ytMessage").textContent="Escribe un título de al menos 3 caracteres.";return;}const views=35+Math.floor(Math.random()*966),likes=Math.floor(views*(.04+Math.random()*.16)),subs=Math.max(1,Math.floor(likes*(.08+Math.random()*.2))),reward=Math.max(1,Math.floor(views/180));const names=["PixelFan","LunaGamer","PezAzul","ClintyEnjoyer","RetroKid","Nube_23"],texts=["¡Buen vídeo!","Haz una segunda parte.","La miniatura me llamó la atención.","Me he reído mucho 😂","¿Puedes probar otro juego?"];ytState.videos.push({title,description,thumbImage:ytCanvas.toDataURL("image/png"),views,likes,subs,comments:Array.from({length:Math.min(4,1+Math.floor(Math.random()*4))},()=>({name:names[Math.floor(Math.random()*names.length)],text:texts[Math.floor(Math.random()*texts.length)],reply:""}))});ytState.views+=views;ytState.subs+=subs;ytState.coins+=reward;ytSave();$("ytTitle").value="";$("ytDescription").value="";$("ytMessage").textContent=`¡Vídeo publicado! +${subs} suscriptores, ${views} visualizaciones y ${reward} monedas del canal.`;ytRender();};
let ytShovelBusy=false;$("ytDestroyShovel").onclick=()=>{if(ytShovelBusy)return;ytShovelBusy=true;const el=$("ytShovel");el.textContent="🪏";el.style.transition="transform .65s ease-in, opacity .65s ease-in";el.style.transform="rotate(110deg) scale(1.7)";el.style.opacity="0";$("ytShovelMessage").textContent="¡CRAAASH! ¡Has destruido la pala!";setTimeout(()=>{el.textContent="💥 🪵 🪏";el.style.transition="none";el.style.transform="scale(.7) rotate(-20deg)";el.style.opacity="1";setTimeout(()=>{el.textContent="🪏";el.style.transition="transform .25s";el.style.transform="none";ytShovelBusy=false;},1100);},700);};
ytRender();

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
