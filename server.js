
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const path = require("path");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 5e6 });
app.use(express.static(path.join(__dirname, "public")));

const rooms = new Map();
const TURN_SECONDS = 50;

function code() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  return Array.from({length:5}, () => chars[Math.floor(Math.random()*chars.length)]).join("");
}
function publicRoom(room) {
  return {
    code: room.code,
    players: room.players.map(p => ({id:p.id, name:p.name, ready:p.ready})),
    cards: room.cards,
    started: room.started,
    turnIndex: room.turnIndex,
    deadline: room.deadline,
    lastMessage: room.lastMessage
  };
}
function emitRoom(room) { io.to(room.code).emit("room:update", publicRoom(room)); }
function startTurn(room) {
  if (!room.started || room.players.length < 2) return;
  room.deadline = Date.now() + TURN_SECONDS * 1000;
  emitRoom(room);
}
function advance(room, reason) {
  if (!room.players.length) return;
  room.lastMessage = reason;
  room.turnIndex = (room.turnIndex + 1) % room.players.length;
  startTurn(room);
}
setInterval(() => {
  for (const room of rooms.values()) {
    if (room.started && room.deadline && Date.now() >= room.deadline) {
      advance(room, "¡Se acabó el tiempo! Turno siguiente.");
    }
  }
}, 250);

io.on("connection", socket => {
  socket.on("room:create", ({name}, cb) => {
    let c = code();
    while (rooms.has(c)) c = code();
    const room = {code:c, players:[{id:socket.id,name:String(name||"Jugador").slice(0,20),ready:false}],cards:[],started:false,turnIndex:0,deadline:null,lastMessage:""};
    rooms.set(c, room); socket.join(c); socket.data.room=c;
    cb({ok:true, code:c, room:publicRoom(room)});
  });
  socket.on("room:join", ({code:c,name}, cb) => {
    const room = rooms.get(String(c||"").toUpperCase());
    if (!room) return cb({ok:false,error:"No existe esa sala."});
    if (room.started) return cb({ok:false,error:"La partida ya ha empezado."});
    if (room.players.length >= 8) return cb({ok:false,error:"La sala está llena (máximo 8)."});
    if (room.players.some(p=>p.name.toLowerCase()===String(name||"").toLowerCase())) return cb({ok:false,error:"Ese nombre ya está en uso."});
    room.players.push({id:socket.id,name:String(name||"Jugador").slice(0,20),ready:false});
    socket.join(room.code); socket.data.room=room.code;
    emitRoom(room); cb({ok:true,room:publicRoom(room)});
  });
  socket.on("card:add", ({name,image}, cb) => {
    const room=rooms.get(socket.data.room);
    if (!room || room.started) return cb({ok:false,error:"No puedes añadir ahora."});
    if (room.cards.some(c=>c.owner===socket.id)) return cb({ok:false,error:"Ya has añadido tu personaje."});
    if (!name || !image || image.length > 4e6) return cb({ok:false,error:"Añade un nombre y una imagen válida."});
    room.cards.push({id:socket.id,owner:socket.id,name:String(name).slice(0,32),image});
    emitRoom(room); cb({ok:true});
  });
  socket.on("game:start", cb => {
    const room=rooms.get(socket.data.room);
    if (!room) return cb({ok:false,error:"Sala no encontrada."});
    if (room.players.length<2 || room.cards.length!==room.players.length) return cb({ok:false,error:"Cada jugador debe subir un personaje antes de empezar."});
    room.started=true; room.turnIndex=0; room.lastMessage="¡Partida iniciada!"; startTurn(room); cb({ok:true});
  });
  socket.on("game:guess", ({guess}, cb) => {
    const room=rooms.get(socket.data.room);
    if (!room || !room.started) return cb({ok:false,error:"No hay partida activa."});
    const current=room.players[room.turnIndex];
    if (!current || current.id!==socket.id) return cb({ok:false,error:"No es tu turno."});
    const target=room.cards.find(c=>c.owner!==socket.id);
    const ok=target && String(guess||"").trim().toLowerCase()===target.name.toLowerCase();
    if (ok) {
      room.lastMessage=`${current.name} ha acertado: ${target.name}. ¡Victoria!`;
      room.started=false; room.deadline=null; room.winner=current.id;
      emitRoom(room); return cb({ok:true,correct:true});
    }
    advance(room, `${current.name} ha fallado. Turno siguiente.`);
    cb({ok:true,correct:false});
  });
  socket.on("disconnect", () => {
    const c=socket.data.room, room=rooms.get(c);
    if (!room) return;
    const idx=room.players.findIndex(p=>p.id===socket.id);
    if (idx<0) return;
    room.players.splice(idx,1);
    room.cards=room.cards.filter(x=>x.owner!==socket.id);
    if (!room.players.length) { rooms.delete(c); return; }
    if (room.started) {
      room.turnIndex = room.turnIndex % room.players.length;
      room.started=false; room.deadline=null;
      room.lastMessage="Un jugador se ha desconectado. Cread una nueva partida.";
    }
    emitRoom(room);
  });
});

const PORT=process.env.PORT||3000;
server.listen(PORT,()=>console.log(`Juego listo en http://localhost:${PORT}`));
