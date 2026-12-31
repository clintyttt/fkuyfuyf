
const express = require("express");
const http = require("http");
const path = require("path");
const fs = require("fs");
const crypto = require("crypto");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 10e6 });

app.use(express.static(path.join(__dirname, "public")));

const PORT = process.env.PORT || 3000;
const TURN_SECONDS = 60;
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "gastersitos.json");

fs.mkdirSync(DATA_DIR, { recursive: true });

const rooms = new Map();

const REWARDS = [100, 75, 50];
const DEFAULT_REWARD = 25;

// Catàleg de la botiga.
// Els identificadors i preus sempre es validen al servidor.
const SHOP_ITEMS = [
    {
        id: "sound_pop",
        name: "Pop!",
        description: "Un so curt i divertit.",
        category: "sounds",
        price: 30,
        icon: "🔊"
    },
    {
        id: "sound_magic",
        name: "Magic",
        description: "Un so màgic per celebrar.",
        category: "sounds",
        price: 60,
        icon: "✨"
    },
    {
        id: "sound_error",
        name: "Error!",
        description: "Un so per quan alguna cosa falla.",
        category: "sounds",
        price: 45,
        icon: "💥"
    },
    {
        id: "sticker_ghost",
        name: "Ghost Sticker",
        description: "Un fantasma per al teu perfil.",
        category: "stickers",
        price: 40,
        icon: "👻"
    },
    {
        id: "sticker_skull",
        name: "Skull Sticker",
        description: "Una calavera decorativa.",
        category: "stickers",
        price: 55,
        icon: "💀"
    },
    {
        id: "sticker_star",
        name: "Star Sticker",
        description: "Una estrella brillant.",
        category: "stickers",
        price: 35,
        icon: "⭐"
    },
    {
        id: "frame_gold",
        name: "Golden Frame",
        description: "Un marc daurat per al teu avatar.",
        category: "frames",
        price: 120,
        icon: "🏆"
    },
    {
        id: "frame_purple",
        name: "Purple Frame",
        description: "Un marc lila per al teu avatar.",
        category: "frames",
        price: 90,
        icon: "💜"
    },
    {
        id: "frame_cyan",
        name: "Cyber Frame",
        description: "Un marc cian futurista.",
        category: "frames",
        price: 100,
        icon: "💠"
    }
];

function loadDatabase() {
    try {
        if (!fs.existsSync(DATA_FILE)) {
            return { version: 1, profiles: {} };
        }

        const data = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));

        if (!data.profiles || typeof data.profiles !== "object") {
            return { version: 1, profiles: {} };
        }

        return data;
    } catch (error) {
        console.error("Error llegint la base de dades:", error);
        throw error;
    }
}

const database = loadDatabase();

let saveQueue = Promise.resolve();

function saveDatabase() {
    saveQueue = saveQueue.then(() => {
        const temporaryFile = DATA_FILE + ".tmp";

        fs.writeFileSync(
            temporaryFile,
            JSON.stringify(database, null, 2),
            "utf8"
        );

        fs.renameSync(temporaryFile, DATA_FILE);
    }).catch(error => {
        console.error("Error guardant les dades:", error);
    });

    return saveQueue;
}

function getProfile(profileId) {
    if (
        typeof profileId !== "string" ||
        profileId.length < 10 ||
        profileId.length > 100
    ) {
        return null;
    }

    if (!database.profiles[profileId]) {
        database.profiles[profileId] = {
            coins: 0,
            inventory: [],
            equipped: {
                sound: null,
                frame: null,
                sticker: null
            },
            totalWins: 0,
            totalGames: 0
        };

        saveDatabase();
    }

    const profile = database.profiles[profileId];

    // Compatibilitat amb perfils de versions anteriors.
    profile.coins = Math.max(0, Number(profile.coins) || 0);
    profile.inventory = Array.isArray(profile.inventory)
        ? profile.inventory
        : [];

    profile.equipped = profile.equipped || {
        sound: null,
        frame: null,
        sticker: null
    };

    profile.totalWins = Number(profile.totalWins) || 0;
    profile.totalGames = Number(profile.totalGames) || 0;

    return profile;
}

function makeCode() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    return Array.from({ length: 5 }, () =>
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
    const active = room.players.filter(
        player => !room.guessed.includes(player.id)
    );

    if (active.length < 2) return false;

    let shuffled;

    do {
        shuffled = shuffle(active);
    } while (active.some((player, index) =>
        player.id === shuffled[index].id
    ));

    room.assignments = {};

    active.forEach((player, index) => {
        room.assignments[player.id] = shuffled[index].id;
    });

    return true;
}

function startTimer(room) {
    room.deadline = Date.now() + TURN_SECONDS * 1000;
}

function getNextActiveIndex(room) {
    const total = room.players.length;

    for (let i = 1; i <= total; i++) {
        const index = (room.turnIndex + i) % total;
        const player = room.players[index];

        if (
            player &&
            !room.guessed.includes(player.id) &&
            !room.roundDone.includes(player.id)
        ) {
            return index;
        }
    }

    return -1;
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

                hasCard: !!room.cards[player.id],
                guessed: room.guessed.includes(player.id),
                rank: room.rankings.findIndex(
                    entry => entry.playerId === player.id
                ) + 1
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
                turnPlayerId:
                    room.players[room.turnIndex]?.id || null,
                deadline: room.deadline,
                lastMessage: room.lastMessage,
                cardsCount: Object.keys(room.cards).length,
                round: room.round,
                rankings: room.rankings,
                rewards: room.rewards || {}
            });
        }
    }
}

function finishMatch(room) {
    room.started = false;
    room.finished = true;
    room.deadline = null;

    room.rewards = {};

    room.rankings.forEach((entry, index) => {
        const player = room.players.find(
            p => p.id === entry.playerId
        );

        if (!player) return;

        const profile = getProfile(player.profileId);
        if (!profile) return;

        const reward = REWARDS[index] ?? DEFAULT_REWARD;

        profile.coins += reward;
        profile.totalGames += 1;

        room.rewards[player.id] = reward;
    });

    saveDatabase();

    room.winner = room.rankings[0]?.playerId || null;

    room.lastMessage =
        "¡Todos han adivinado su personaje! ¡Partida completada!";

    sendStates(room);
}

function nextTurn(room, message) {
    room.lastMessage = message;

    const nextIndex = getNextActiveIndex(room);

    if (nextIndex !== -1) {
        room.turnIndex = nextIndex;
        startTimer(room);
        sendStates(room);
        return;
    }

    // Tothom que encara no havia encertat ja ha tingut el seu torn.
    const active = room.players.filter(
        player => !room.guessed.includes(player.id)
    );

    if (active.length === 0) {
        finishMatch(room);
        return;
    }

    // Comença una nova ronda automàticament.
    room.round++;
    room.roundDone = [];

    distribute(room);

    const firstActive = room.players.findIndex(
        player => !room.guessed.includes(player.id)
    );

    room.turnIndex = firstActive;
    room.lastMessage =
        "¡Ronda " + room.round + "! Los jugadores restantes siguen jugando.";

    startTimer(room);
    sendStates(room);
}

function finishTurn(room, message) {
    const current = room.players[room.turnIndex];

    if (!current) return;

    if (!room.roundDone.includes(current.id)) {
        room.roundDone.push(current.id);
    }

    nextTurn(room, message);
}

function getProfilePayload(profile) {
    return {
        coins: profile.coins,
        inventory: profile.inventory,
        equipped: profile.equipped,
        totalWins: profile.totalWins,
        totalGames: profile.totalGames,
        catalog: SHOP_ITEMS
    };
}

io.on("connection", socket => {

    // PERFIL PERSISTENT
    socket.on("profile:get", ({ profileId }, cb) => {
        const profile = getProfile(profileId);

        if (!profile) {
            return cb({ ok: false, error: "Perfil no válido." });
        }

        socket.data.profileId = profileId;

        cb({
            ok: true,
            profile: getProfilePayload(profile)
        });
    });

    // COMPRAR OBJECTE
    socket.on("shop:buy", ({ itemId }, cb) => {
        const profile = getProfile(socket.data.profileId);

        if (!profile) {
            return cb({ ok: false, error: "Perfil no disponible." });
        }

        const item = SHOP_ITEMS.find(i => i.id === itemId);

        if (!item) {
            return cb({ ok: false, error: "Objeto inexistente." });
        }

        if (profile.inventory.includes(item.id)) {
            return cb({ ok: false, error: "Ya tienes este objeto." });
        }

        if (profile.coins < item.price) {
            return cb({
                ok: false,
                error: "No tienes suficientes Gastersitos."
            });
        }

        profile.coins -= item.price;
        profile.inventory.push(item.id);

        saveDatabase();

        cb({
            ok: true,
            profile: getProfilePayload(profile)
        });
    });

    // EQUIPAR / DESEQUIPAR
    socket.on("shop:equip", ({ itemId }, cb) => {
        const profile = getProfile(socket.data.profileId);

        if (!profile) {
            return cb({ ok: false, error: "Perfil no disponible." });
        }

        const item = SHOP_ITEMS.find(i => i.id === itemId);

        if (!item || !profile.inventory.includes(itemId)) {
            return cb({ ok: false, error: "No tienes este objeto." });
        }

        const slot = {
            sounds: "sound",
            frames: "frame",
            stickers: "sticker"
        }[item.category];

        if (!slot) {
            return cb({ ok: false, error: "Categoría no válida." });
        }

        profile.equipped[slot] =
            profile.equipped[slot] === itemId ? null : itemId;

        saveDatabase();

        cb({
            ok: true,
            profile: getProfilePayload(profile)
        });
    });

    // ENVIAR UN SONIDO A LOS JUGADORES DE LA SALA
    socket.on("game:sound", ({ itemId }, cb) => {
        const room = rooms.get(socket.data.room);
        const profile = getProfile(socket.data.profileId);

        if (!room || !profile) {
            return cb({ ok: false, error: "No estás en una sala." });
        }

        if (profile.equipped.sound !== itemId) {
            return cb({ ok: false, error: "No tienes equipado ese sonido." });
        }

        const item = SHOP_ITEMS.find(
            i => i.id === itemId && i.category === "sounds"
        );

        if (!item) {
            return cb({ ok: false, error: "Sonido no válido." });
        }

        io.to(room.code).emit("game:sound", {
            playerId: socket.id,
            itemId
        });

        cb({ ok: true });
    });

    // CREAR SALA
    socket.on("room:create", ({ name }, cb) => {
        if (!socket.data.profileId) {
            return cb({ ok: false, error: "Carga primero tu perfil." });
        }

        let code = makeCode();

        while (rooms.has(code)) code = makeCode();

        const room = {
            code,
            hostId: socket.id,

            players: [{
                id: socket.id,
                profileId: socket.data.profileId,
                name: String(name || "Jugador").slice(0, 20),
                avatar: null
            }],

            cards: {},
            assignments: {},
            started: false,
            finished: false,
            winner: null,
            turnIndex: 0,
            deadline: null,

            guessed: [],
            roundDone: [],
            rankings: [],
            rewards: {},
            round: 0,

            lastMessage: ""
        };

        rooms.set(code, room);
        socket.join(code);
        socket.data.room = code;

        cb({ ok: true, code });
        sendStates(room);
    });

    // UNIRSE
    socket.on("room:join", ({ code, name }, cb) => {
        if (!socket.data.profileId) {
            return cb({ ok: false, error: "Carga primero tu perfil." });
        }

        const room = rooms.get(String(code || "").toUpperCase());

        if (!room) {
            return cb({ ok: false, error: "No existe esa sala." });
        }

        if (room.started || room.finished) {
            return cb({ ok: false, error: "La partida ya ha empezado." });
        }

        if (room.players.length >= 8) {
            return cb({ ok: false, error: "Sala llena." });
        }

        const playerName = String(name || "Jugador").slice(0, 20);

        if (room.players.some(p =>
            p.name.toLowerCase() === playerName.toLowerCase()
        )) {
            return cb({ ok: false, error: "Ese nombre ya está en uso." });
        }

        room.players.push({
            id: socket.id,
            profileId: socket.data.profileId,
            name: playerName,
            avatar: null
        });

        socket.join(room.code);
        socket.data.room = room.code;

        cb({ ok: true });
        sendStates(room);
    });

    // GUARDAR AVATAR
    socket.on("avatar:save", ({ image }, cb) => {
        const room = rooms.get(socket.data.room);

        if (!room || room.started) {
            return cb({
                ok: false,
                error: "No puedes cambiar el avatar ahora."
            });
        }

        const player = room.players.find(p => p.id === socket.id);

        if (!player || !image || image.length > 3e6) {
            return cb({ ok: false, error: "Imagen no válida." });
        }

        player.avatar = image;

        sendStates(room);
        cb({ ok: true });
    });

    // SUBIR PERSONAJE
    socket.on("card:add", ({ name, image }, cb) => {
        const room = rooms.get(socket.data.room);

        if (!room || room.started) {
            return cb({ ok: false, error: "No puedes cambiar ahora." });
        }

        if (room.cards[socket.id]) {
            return cb({ ok: false, error: "Ya has subido tu personaje." });
        }

        if (
            !name ||
            !image ||
            image.length > 4e6 ||
            !String(name).trim()
        ) {
            return cb({
                ok: false,
                error: "Imagen o nombre no válidos."
            });
        }

        room.cards[socket.id] = {
            name: String(name).trim().slice(0, 32),
            image
        };

        sendStates(room);
        cb({ ok: true });
    });

    // INICIAR PARTIDA
    socket.on("game:start", cb => {
        const room = rooms.get(socket.data.room);

        if (!room) {
            return cb({ ok: false, error: "Sala no encontrada." });
        }

        if (room.hostId !== socket.id) {
            return cb({
                ok: false,
                error: "Solo el anfitrión puede empezar."
            });
        }

        if (room.started) {
            return cb({
                ok: false,
                error: "La partida ya está en marcha."
            });
        }

        if (room.players.length < 2) {
            return cb({
                ok: false,
                error: "Necesitáis al menos 2 jugadores."
            });
        }

        if (room.players.some(p => !room.cards[p.id])) {
            return cb({
                ok: false,
                error: "Todos deben subir un personaje."
            });
        }

        room.guessed = [];
        room.roundDone = [];
        room.rankings = [];
        room.rewards = {};
        room.round = 1;

        if (!distribute(room)) {
            return cb({
                ok: false,
                error: "No se pudieron repartir los personajes."
            });
        }

        room.started = true;
        room.finished = false;
        room.winner = null;
        room.turnIndex = 0;
        room.lastMessage = "¡Empieza la partida! ¡Buena suerte!";

        startTimer(room);

        cb({ ok: true });
        sendStates(room);
    });

    // ADIVINAR
    socket.on("game:guess", ({ guess }, cb) => {
        const room = rooms.get(socket.data.room);

        if (!room || !room.started) {
            return cb({
                ok: false,
                error: "No hay partida activa."
            });
        }

        const current = room.players[room.turnIndex];

        if (!current || current.id !== socket.id) {
            return cb({ ok: false, error: "No es tu turno." });
        }

        if (
            room.guessed.includes(socket.id) ||
            room.roundDone.includes(socket.id)
        ) {
            return cb({ ok: false, error: "Ya has jugado." });
        }

        const owner = room.assignments[socket.id];
        const card = room.cards[owner];

        const correct = card &&
            String(guess || "").trim().toLowerCase() ===
            card.name.trim().toLowerCase();

        if (correct) {
            room.guessed.push(socket.id);

            room.rankings.push({
                playerId: socket.id,
                name: current.name
            });

            const rank = room.rankings.length;

            room.lastMessage =
                "🏆 " + current.name +
                " ha acertado y consigue el TOP " + rank + "!";

            if (room.guessed.length === room.players.length) {
                finishMatch(room);
            } else {
                // El jugador acertado queda fuera de las siguientes rondas.
                const active = room.players.filter(
                    p => !room.guessed.includes(p.id)
                );

                if (active.length >= 2) {
                    room.roundDone = room.roundDone.filter(
                        id => !room.guessed.includes(id)
                    );

                    const nextIndex = getNextActiveIndex(room);

                    if (nextIndex !== -1) {
                        room.turnIndex = nextIndex;
                        startTimer(room);
                    } else {
                        room.round++;
                        room.roundDone = [];
                        distribute(room);
                        room.turnIndex = room.players.findIndex(
                            p => !room.guessed.includes(p.id)
                        );
                        startTimer(room);
                    }
                } else {
                    room.roundDone = [];
                    room.turnIndex = room.players.findIndex(
                        p => !room.guessed.includes(p.id)
                    );
                    startTimer(room);
                }

                sendStates(room);
            }

            cb({
                ok: true,
                correct: true,
                rank
            });

            return;
        }

        finishTurn(
            room,
            current.name + " ha fallado. Pierde el turno."
        );

        cb({ ok: true, correct: false });
    });

    // DESCONECTARSE
    socket.on("disconnect", () => {
        const room = rooms.get(socket.data.room);

        if (!room) return;

        room.players = room.players.filter(
            p => p.id !== socket.id
        );

        delete room.cards[socket.id];
        delete room.assignments[socket.id];

        room.guessed = room.guessed.filter(
            id => id !== socket.id
        );

        room.roundDone = room.roundDone.filter(
            id => id !== socket.id
        );

        room.rankings = room.rankings.filter(
            entry => entry.playerId !== socket.id
        );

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
        room.guessed = [];
        room.roundDone = [];
        room.rankings = [];
        room.rewards = {};
        room.winner = null;
        room.turnIndex = 0;

        room.lastMessage =
            "Un jugador se ha desconectado. Preparad una nueva partida.";

        sendStates(room);
    });
});

// TEMPORIZADOR GLOBAL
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

server.listen(PORT, "0.0.0.0", () => {
    console.log("Servidor iniciado en puerto " + PORT);
});
