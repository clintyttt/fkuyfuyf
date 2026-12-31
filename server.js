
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

function makeCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from({length: 5}, () =>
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

// Cada personaje se asigna a un jugador diferente.
function distribute(room) {
    const players = room.players;

    if (players.length < 2) return;

    let shuffled;
    do {
        shuffled = shuffle(players);
    } while (players.some((p, i) => p.id === shuffled[i].id));

    room.assignments = {};

    players.forEach((player, i) => {
        room.assignments[player.id] = shuffled[i].id;
    });
}

// Estado personalizado para cada jugador.
// Nunca enviamos el personaje propio.
function sendStates(room) {
    for (const viewer of room.players) {
        const visiblePlayers = room.players.map(player => {
            const cardOwner = room.assignments[player.id];
            const card = room.cards[cardOwner];

            return {
                id: player.id,
                name: player.name,
                isMe: player.id === viewer.id,
                character: (
                    room.started &&
                    player.id !== viewer.id &&
                    card
                ) ? {
                    name: card.name,
                    image: card.image
                } : null,
                hasCard: !!room.cards[player.id]
            };
        });

        io.to(viewer.id).emit("room:update", {
            code: room.code,
            players: visiblePlayers,
            started: room.started,
            round: room.round,
            turnPlayerId: room.players[room.turnIndex]?.id || null,
            deadline: room.deadline,
            lastMessage: room.lastMessage,
            cardsCount: Object.keys(room.cards).length
        });
    }
}

function startTimer(room) {
    room.deadline = Date.now() + TURN_SECONDS * 1000;
    sendStates(room);
}

function startRound(room) {
    room.round++;
    room.done = [];
    room.lastMessage = `¡Comienza la ronda ${room.round}! Se han cambiado los personajes.`;

    distribute(room);

    room.turnIndex = 0;
    room.started = true;

    startTimer(room);
}

function nextTurn(room, message) {
    room.lastMessage = message;

    const total = room.players.length;

    // Buscar al siguiente jugador que aún no ha tenido su turno.
    for (let i = 1; i <= total; i++) {
        const index = (room.turnIndex + i) % total;
        const player = room.players[index];

        if (!room.done.includes(player.id)) {
            room.turnIndex = index;
            startTimer(room);
            return;
        }
    }

    // Todos han jugado: comienza otra ronda.
    startRound(room);
}

function finishTurn(room, message) {
    const current = room.players[room.turnIndex];

    if (!current) return;

    room.done.push(current.id);
    nextTurn(room, message);
}

// Temporizador del servidor.
setInterval(() => {
    for (const room of rooms.values()) {
        if (
            room.started &&
            room.deadline &&
            Date.now() >= room.deadline
        ) {
            finishTurn(
                room,
                "¡Se acabó el tiempo! Turno siguiente."
            );
        }
    }
}, 250);

io.on("connection", socket => {

    socket.on("room:create", ({ name }, cb) => {
        let code = makeCode();

        while (rooms.has(code)) {
            code = makeCode();
        }

        const room = {
            code,
            players: [{
                id: socket.id,
                name: String(name || "Jugador").slice(0, 20)
            }],
            cards: {},
            assignments: {},
            started: false,
            round: 0,
            turnIndex: 0,
            deadline: null,
            done: [],
            lastMessage: ""
        };

        rooms.set(code, room);
        socket.join(code);
        socket.data.room = code;

        cb({ ok: true, code });
        sendStates(room);
    });

    socket.on("room:join", ({ code, name }, cb) => {
        const room = rooms.get(String(code || "").toUpperCase());

        if (!room)
            return cb({ ok: false, error: "No existe esa sala." });

        if (room.started)
            return cb({ ok: false, error: "La partida ya ha empezado." });

        if (room.players.length >= 8)
            return cb({ ok: false, error: "La sala está llena." });

        const playerName = String(name || "Jugador").slice(0, 20);

        if (room.players.some(p =>
            p.name.toLowerCase() === playerName.toLowerCase()
        )) {
            return cb({ ok: false, error: "Ese nombre ya está en uso." });
        }

        room.players.push({
            id: socket.id,
            name: playerName
        });

        socket.join(room.code);
        socket.data.room = room.code;

        cb({ ok: true });
        sendStates(room);
    });

    socket.on("card:add", ({ name, image }, cb) => {
        const room = rooms.get(socket.data.room);

        if (!room || room.started)
            return cb({ ok: false, error: "No puedes añadir ahora." });

        if (room.cards[socket.id])
            return cb({ ok: false, error: "Ya has subido tu personaje." });

        if (!name || !image || image.length > 4e6)
            return cb({ ok: false, error: "Imagen o nombre no válidos." });

        room.cards[socket.id] = {
            name: String(name).slice(0, 32),
            image
        };

        sendStates(room);
        cb({ ok: true });
    });

    socket.on("game:start", cb => {
        const room = rooms.get(socket.data.room);

        if (!room)
            return cb({ ok: false, error: "Sala no encontrada." });

        if (room.players.length < 2)
            return cb({ ok: false, error: "Necesitáis dos jugadores." });

        if (room.players.some(p => !room.cards[p.id]))
            return cb({ ok: false, error: "Todos deben subir un personaje." });

        startRound(room);
        cb({ ok: true });
    });

    socket.on("game:guess", ({ guess }, cb) => {
        const room = rooms.get(socket.data.room);

        if (!room || !room.started)
            return cb({ ok: false, error: "No hay partida activa." });

        const current = room.players[room.turnIndex];

        if (!current || current.id !== socket.id)
            return cb({ ok: false, error: "No es tu turno." });

        if (room.done.includes(socket.id))
            return cb({ ok: false, error: "Ya has jugado este turno." });

        const assignedOwner = room.assignments[socket.id];
        const assignedCard = room.cards[assignedOwner];

        const correct = assignedCard &&
            String(guess || "").trim().toLowerCase() ===
            assignedCard.name.trim().toLowerCase();

        if (correct) {
            finishTurn(
                room,
                `${current.name} ha acertado su personaje. ¡Bien hecho!`
            );

            cb({ ok: true, correct: true });
        } else {
            finishTurn(
                room,
                `${current.name} ha fallado. ¡Turno siguiente!`
            );

            cb({ ok: true, correct: false });
        }
    });

    socket.on("disconnect", () => {
        const code = socket.data.room;
        const room = rooms.get(code);

        if (!room) return;

        room.players = room.players.filter(p => p.id !== socket.id);
        delete room.cards[socket.id];

        if (room.players.length === 0) {
            rooms.delete(code);
            return;
        }

        if (room.started) {
            room.started = false;
            room.deadline = null;
            room.assignments = {};
            room.done = [];
            room.lastMessage =
                "Un jugador se ha desconectado. Preparad una nueva partida.";
        }

        room.turnIndex = 0;
        sendStates(room);
    });
});

const PORT = process.env.PORT || 3000;

server.listen(PORT, "0.0.0.0", () => {
    console.log("Juego iniciado en el puerto " + PORT);
});
