
const express = require("express");
const http = require("http");
const path = require("path");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 10e6 });

app.use(express.static(path.join(__dirname, "public")));

const rooms = new Map();
const TURN_SECONDS = 60;

function makeCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from({length:5}, () =>
        chars[Math.floor(Math.random() * chars.length)]
    ).join("");
}

function shuffle(array) {
    const result = [...array];

    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }

    return result;
}

function distribute(room) {
    const players = room.players;

    if (players.length < 2) return false;

    let shuffled;

    do {
        shuffled = shuffle(players);
    } while (players.some((p, i) => p.id === shuffled[i].id));

    room.assignments = {};

    players.forEach((player, i) => {
        room.assignments[player.id] = shuffled[i].id;
    });

    return true;
}

function sendStates(room) {
    for (const viewer of room.players) {
        const visiblePlayers = room.players.map(player => {
            const owner = room.assignments[player.id];
            const card = room.cards[owner];

            return {
                id: player.id,
                name: player.name,
                avatar: player.avatar || null,
                isMe: player.id === viewer.id,

                character:
                    room.started &&
                    player.id !== viewer.id &&
                    card
                    ? {
                        name: card.name,
                        image: card.image
                    }
                    : null,

                hasCard: !!room.cards[player.id]
            };
        });

        const client = io.sockets.sockets.get(viewer.id);

        if (client && client.connected) {
            client.emit("room:update", {
                code: room.code,
                players: visiblePlayers,
                hostId: room.hostId,
                started: room.started,
                finished: room.finished,
                winner: room.winner,
                turnPlayerId: room.players[room.turnIndex]?.id || null,
                deadline: room.deadline,
                lastMessage: room.lastMessage,
                cardsCount: Object.keys(room.cards).length
            });
        }
    }
}

function startTimer(room) {
    room.deadline = Date.now() + TURN_SECONDS * 1000;
    sendStates(room);
}

function endMatch(room, message, winner = null) {
    room.started = false;
    room.finished = true;
    room.deadline = null;
    room.winner = winner;
    room.lastMessage = message;
    sendStates(room);
}

function nextTurn(room, message) {
    room.lastMessage = message;

    const total = room.players.length;

    for (let i = 1; i <= total; i++) {
        const index = (room.turnIndex + i) % total;
        const player = room.players[index];

        if (!room.done.includes(player.id)) {
            room.turnIndex = index;
            startTimer(room);
            return;
        }
    }

    endMatch(
        room,
        "¡Partida terminada! Nadie ha conseguido adivinar su personaje."
    );
}

function finishTurn(room, message) {
    const current = room.players[room.turnIndex];

    if (!current) return;

    room.done.push(current.id);
    nextTurn(room, message);
}

io.on("connection", socket => {

    socket.on("room:create", ({name}, cb) => {
        let code = makeCode();

        while (rooms.has(code)) code = makeCode();

        const room = {
            code,
            hostId: socket.id,
            players: [{
                id: socket.id,
                name: String(name || "Jugador").slice(0,20),
                avatar: null
            }],
            cards: {},
            assignments: {},
            started: false,
            finished: false,
            winner: null,
            turnIndex: 0,
            deadline: null,
            done: [],
            lastMessage: ""
        };

        rooms.set(code, room);
        socket.join(code);
        socket.data.room = code;

        cb({ok:true, code});
        sendStates(room);
    });

    socket.on("room:join", ({code, name}, cb) => {
        const room = rooms.get(String(code || "").toUpperCase());

        if (!room)
            return cb({ok:false,error:"No existe esa sala."});

        if (room.started)
            return cb({ok:false,error:"La partida ya ha empezado."});

        if (room.players.length >= 8)
            return cb({ok:false,error:"Sala llena."});

        const playerName = String(name || "Jugador").slice(0,20);

        if (room.players.some(p =>
            p.name.toLowerCase() === playerName.toLowerCase()
        )) {
            return cb({ok:false,error:"Ese nombre ya está en uso."});
        }

        room.players.push({
            id: socket.id,
            name: playerName,
            avatar: null
        });

        socket.join(room.code);
        socket.data.room = room.code;

        cb({ok:true});
        sendStates(room);
    });

    // Guardar avatar dibujado por el jugador.
    socket.on("avatar:save", ({image}, cb) => {
        const room = rooms.get(socket.data.room);
        if (!room || room.started)
            return cb({ok:false,error:"No puedes cambiar el avatar ahora."});

        const player = room.players.find(p => p.id === socket.id);

        if (!player || !image || image.length > 3e6)
            return cb({ok:false,error:"Imagen no válida."});

        player.avatar = image;

        sendStates(room);
        cb({ok:true});
    });

    // Personaje que otro jugador tendrá que adivinar.
    socket.on("card:add", ({name,image}, cb) => {
        const room = rooms.get(socket.data.room);

        if (!room || room.started)
            return cb({ok:false,error:"No puedes cambiar ahora."});

        if (room.cards[socket.id])
            return cb({ok:false,error:"Ya has subido tu personaje."});

        if (!name || !image || image.length > 4e6)
            return cb({ok:false,error:"Imagen o nombre no válidos."});

        room.cards[socket.id] = {
            name: String(name).trim().slice(0,32),
            image
        };

        sendStates(room);
        cb({ok:true});
    });

    // Iniciar una partida nueva.
    socket.on("game:start", cb => {
        const room = rooms.get(socket.data.room);

        if (!room)
            return cb({ok:false,error:"Sala no encontrada."});

        if (room.hostId !== socket.id)
            return cb({ok:false,error:"Solo el anfitrión puede empezar."});

        if (room.players.length < 2)
            return cb({ok:false,error:"Necesitáis al menos 2 jugadores."});

        if (room.players.some(p => !room.cards[p.id]))
            return cb({ok:false,error:"Todos deben subir un personaje."});

        if (!distribute(room))
            return cb({ok:false,error:"No se pudieron repartir los personajes."});

        room.started = true;
        room.finished = false;
        room.winner = null;
        room.done = [];
        room.turnIndex = 0;
        room.lastMessage = "¡Nueva partida! Los personajes ya están asignados.";

        startTimer(room);
        cb({ok:true});
    });

    // Adivinar.
    socket.on("game:guess", ({guess}, cb) => {
        const room = rooms.get(socket.data.room);

        if (!room || !room.started)
            return cb({ok:false,error:"No hay partida activa."});

        const current = room.players[room.turnIndex];

        if (!current || current.id !== socket.id)
            return cb({ok:false,error:"No es tu turno."});

        if (room.done.includes(socket.id))
            return cb({ok:false,error:"Ya has jugado."});

        const owner = room.assignments[socket.id];
        const card = room.cards[owner];

        const correct = card &&
            String(guess || "").trim().toLowerCase() ===
            card.name.trim().toLowerCase();

        if (correct) {
            endMatch(
                room,
                current.name + " ha adivinado su personaje: " +
                card.name + ". ¡HA GANADO!",
                current.id
            );

            cb({ok:true,correct:true});
            return;
        }

        finishTurn(
            room,
            current.name + " ha fallado. Pierde el turno."
        );

        cb({ok:true,correct:false});
    });

    // Abandonos.
    socket.on("disconnect", () => {
        const room = rooms.get(socket.data.room);
        if (!room) return;

        room.players = room.players.filter(p => p.id !== socket.id);
        delete room.cards[socket.id];

        if (room.players.length === 0) {
            rooms.delete(room.code);
            return;
        }

        if (room.hostId === socket.id) {
            room.hostId = room.players[0].id;
        }

        room.started = false;
        room.finished = false;
        room.deadline = null;
        room.assignments = {};
        room.done = [];
        room.winner = null;
        room.turnIndex = 0;
        room.lastMessage =
            "Un jugador se ha desconectado. Preparad una nueva partida.";

        sendStates(room);
    });
});

// Un único temporizador por servidor.
setInterval(() => {
    for (const room of rooms.values()) {
        if (
            room.started &&
            room.deadline &&
            Date.now() >= room.deadline
        ) {
            finishTurn(
                room,
                "¡Se acabó el minuto! Turno siguiente."
            );
        }
    }
}, 250);

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
    console.log("Servidor iniciado en puerto " + PORT);
});
