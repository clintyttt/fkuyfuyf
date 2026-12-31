
const express = require("express");
const http = require("http");
const path = require("path");
const fs = require("fs");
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

const SHOP_ITEMS = [
    {id:"sound_pop",name:"Pop!",description:"A funny pop sound.",category:"sounds",price:30,icon:"🔊"},
    {id:"sound_magic",name:"Magic",description:"A magical sound.",category:"sounds",price:60,icon:"✨"},
    {id:"sound_error",name:"Error!",description:"An error sound.",category:"sounds",price:45,icon:"💥"},
    {id:"sound_victory",name:"Victory!",description:"Celebrate your victory.",category:"sounds",price:85,icon:"🏆"},
    {id:"sound_bell",name:"Golden Bell",description:"A beautiful bell sound.",category:"sounds",price:70,icon:"🔔"},
    {id:"sound_ghost",name:"Ghost Noise",description:"A mysterious ghost sound.",category:"sounds",price:90,icon:"👻"},
    {id:"sound_8bit",name:"8-Bit",description:"Retro arcade sound.",category:"sounds",price:55,icon:"🎮"},
    {id:"sound_laugh",name:"Laugh",description:"A funny laugh sound.",category:"sounds",price:75,icon:"😂"},

    {id:"sticker_ghost",name:"Ghost Sticker",description:"A cute ghost.",category:"stickers",price:40,icon:"👻"},
    {id:"sticker_skull",name:"Skull Sticker",description:"A mysterious skull.",category:"stickers",price:55,icon:"💀"},
    {id:"sticker_star",name:"Star Sticker",description:"A shining star.",category:"stickers",price:35,icon:"⭐"},
    {id:"sticker_diamond",name:"Diamond Sticker",description:"A precious diamond.",category:"stickers",price:100,icon:"💎"},
    {id:"sticker_heart",name:"Heart Sticker",description:"A lovely heart.",category:"stickers",price:45,icon:"💜"},
    {id:"sticker_gaster",name:"Gaster Sticker",description:"A mysterious visitor.",category:"stickers",price:150,icon:"☠️"},
    {id:"sticker_crown",name:"Crown Sticker",description:"For a true champion.",category:"stickers",price:110,icon:"👑"},
    {id:"sticker_sparkle",name:"Sparkle Sticker",description:"Shiny decoration.",category:"stickers",price:65,icon:"🌟"},

    {id:"frame_gold",name:"Golden Frame",description:"A luxurious golden frame.",category:"frames",price:120,icon:"🏆"},
    {id:"frame_purple",name:"Purple Frame",description:"A beautiful purple frame.",category:"frames",price:90,icon:"💜"},
    {id:"frame_cyan",name:"Cyber Frame",description:"A futuristic cyan frame.",category:"frames",price:100,icon:"💠"},
    {id:"frame_red",name:"Ruby Frame",description:"A ruby red frame.",category:"frames",price:110,icon:"❤️"},
    {id:"frame_rainbow",name:"Rainbow Frame",description:"A colourful frame.",category:"frames",price:200,icon:"🌈"},
    {id:"frame_dark",name:"Dark Frame",description:"A mysterious dark frame.",category:"frames",price:150,icon:"🌑"},
    {id:"frame_emerald",name:"Emerald Frame",description:"An emerald green frame.",category:"frames",price:130,icon:"💚"},
    {id:"frame_gaster",name:"Gaster Frame",description:"A strange frame from another world.",category:"frames",price:250,icon:"☠️"}
];

const ACHIEVEMENTS = [
    {id:"bronze",name:"First Steps",subtitle:"Bronze",description:"Adivina 1 personaje.",requirement:1,reward:25,icon:"🥉"},
    {id:"silver",name:"Getting Smarter",subtitle:"Silver",description:"Adivina 10 personajes.",requirement:10,reward:75,icon:"🥈"},
    {id:"gold",name:"Master Detective",subtitle:"Gold",description:"Adivina 30 personajes.",requirement:30,reward:150,icon:"🥇"},
    {id:"secret17",name:"17",subtitle:"SECRET ACHIEVEMENT",description:'Pon a "Gaster" como personaje.',requirement:null,reward:200,icon:"❓",secret:true}
];

let database = {version:2,profiles:{}};

if (fs.existsSync(DATA_FILE)) {
    try {
        const saved = JSON.parse(fs.readFileSync(DATA_FILE,"utf8"));
        if (saved && saved.profiles) database = saved;
    } catch (error) {
        console.error("Database error:",error);
        throw error;
    }
}

let saveQueue = Promise.resolve();

function saveDatabase() {
    saveQueue = saveQueue.then(() => {
        const temp = DATA_FILE + ".tmp";
        fs.writeFileSync(temp,JSON.stringify(database,null,2),"utf8");
        fs.renameSync(temp,DATA_FILE);
    }).catch(error => console.error("Save error:",error));
    return saveQueue;
}

function getProfile(id) {
    if (typeof id !== "string" || id.length < 10 || id.length > 100) return null;

    if (!database.profiles[id]) {
        database.profiles[id] = {
            coins:0,
            inventory:[],
            equipped:{sound:null,frame:null,sticker:null},
            totalWins:0,
            totalGames:0,
            totalGuesses:0,
            achievements:[]
        };
    }

    const p = database.profiles[id];

    p.coins = Math.max(0,Number(p.coins)||0);
    p.inventory = Array.isArray(p.inventory)?p.inventory:[];
    p.achievements = Array.isArray(p.achievements)?p.achievements:[];
    p.equipped = p.equipped || {sound:null,frame:null,sticker:null};
    p.totalWins = Number(p.totalWins)||0;
    p.totalGames = Number(p.totalGames)||0;
    p.totalGuesses = Number(p.totalGuesses)||0;

    return p;
}

function profilePayload(p) {
    return {
        coins:p.coins,
        inventory:p.inventory,
        equipped:p.equipped,
        totalWins:p.totalWins,
        totalGames:p.totalGames,
        totalGuesses:p.totalGuesses,
        achievements:p.achievements,
        catalog:SHOP_ITEMS,
        achievementCatalog:ACHIEVEMENTS
    };
}

function unlockAchievement(profile, id) {
    if (profile.achievements.includes(id)) return null;

    const achievement = ACHIEVEMENTS.find(a=>a.id===id);
    if (!achievement) return null;

    profile.achievements.push(id);
    profile.coins += achievement.reward;

    return achievement;
}

function checkAchievements(profile) {
    const unlocked = [];

    for (const achievement of ACHIEVEMENTS) {
        if (achievement.secret) continue;

        if (
            profile.totalGuesses >= achievement.requirement &&
            !profile.achievements.includes(achievement.id)
        ) {
            const result = unlockAchievement(profile,achievement.id);
            if (result) unlocked.push(result);
        }
    }

    return unlocked;
}

function makeCode() {
    const chars="ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    return Array.from({length:5},()=>chars[Math.floor(Math.random()*chars.length)]).join("");
}

function shuffle(array) {
    const result=[...array];
    for(let i=result.length-1;i>0;i--){
        const j=Math.floor(Math.random()*(i+1));
        [result[i],result[j]]=[result[j],result[i]];
    }
    return result;
}

// NOMÉS ES CRIDA QUAN COMENÇA UNA PARTIDA NOVA.
function distribute(room) {
    const players=room.players;
    if(players.length<2)return false;

    let shuffled;
    do {
        shuffled=shuffle(players);
    } while(players.some((p,i)=>p.id===shuffled[i].id));

    room.assignments={};

    players.forEach((player,i)=>{
        room.assignments[player.id]=shuffled[i].id;
    });

    return true;
}

function startTimer(room) {
    room.deadline=Date.now()+TURN_SECONDS*1000;
}

function sendStates(room) {
    for(const viewer of room.players) {
        const visiblePlayers=room.players.map(player=>{
            const owner=room.assignments[player.id];
            const card=room.cards[owner];

            return {
                id:player.id,
                name:player.name,
                avatar:player.avatar||null,
                isMe:player.id===viewer.id,
                character:room.started && player.id!==viewer.id && card
                    ?{name:card.name,image:card.image}:null,
                hasCard:!!room.cards[player.id],
                guessed:room.guessed.includes(player.id),
                rank:room.rankings.findIndex(e=>e.playerId===player.id)+1
            };
        });

        const client=io.sockets.sockets.get(viewer.id);

        if(client&&client.connected) {
            client.emit("room:update",{
                code:room.code,
                players:visiblePlayers,
                hostId:room.hostId,
                started:room.started,
                finished:room.finished,
                winner:room.winner,
                turnPlayerId:room.players[room.turnIndex]?.id||null,
                deadline:room.deadline,
                lastMessage:room.lastMessage,
                cardsCount:Object.keys(room.cards).length,
                round:room.round,
                rankings:room.rankings,
                rewards:room.rewards
            });
        }
    }
}

function finishMatch(room) {
    room.started=false;
    room.finished=true;
    room.deadline=null;
    room.rewards={};

    room.rankings.forEach((entry,index)=>{
        const player=room.players.find(p=>p.id===entry.playerId);
        if(!player)return;

        const profile=getProfile(player.profileId);
        if(!profile)return;

        const reward=[100,75,50][index]??25;
        profile.coins+=reward;
        profile.totalWins++;
        profile.totalGames++;
        room.rewards[player.id]=reward;
    });

    saveDatabase();

    room.winner=room.rankings[0]?.playerId||null;
    room.lastMessage="¡Todos han adivinado su personaje! ¡Partida completada!";
    sendStates(room);
}

// NO ES NECESSARI TORNAR A REPARTIR ELS PERSONATGES.
function nextTurn(room,message) {
    room.lastMessage=message;

    const total=room.players.length;

    for(let i=1;i<=total;i++) {
        const index=(room.turnIndex+i)%total;
        const player=room.players[index];

        if(player && !room.guessed.includes(player.id) &&
           !room.roundDone.includes(player.id)) {
            room.turnIndex=index;
            startTimer(room);
            sendStates(room);
            return;
        }
    }

    const remaining=room.players.filter(p=>!room.guessed.includes(p.id));

    if(remaining.length===0) {
        finishMatch(room);
        return;
    }

    // Nova ronda. Les assignacions NO es modifiquen.
    room.round++;
    room.roundDone=[];

    room.turnIndex=room.players.findIndex(
        p=>!room.guessed.includes(p.id)
    );

    room.lastMessage="¡RONDA "+room.round+"! Los personajes siguen siendo los mismos.";
    startTimer(room);
    sendStates(room);
}

function finishTurn(room,message) {
    const current=room.players[room.turnIndex];
    if(!current)return;

    if(!room.roundDone.includes(current.id)) {
        room.roundDone.push(current.id);
    }

    nextTurn(room,message);
}

io.on("connection",socket=>{

    socket.on("profile:get",({profileId},cb)=>{
        const profile=getProfile(profileId);
        if(!profile)return cb({ok:false,error:"Perfil no válido."});
        socket.data.profileId=profileId;
        cb({ok:true,profile:profilePayload(profile)});
    });

    socket.on("shop:buy",({itemId},cb)=>{
        const profile=getProfile(socket.data.profileId);
        if(!profile)return cb({ok:false,error:"Perfil no disponible."});

        const item=SHOP_ITEMS.find(i=>i.id===itemId);
        if(!item)return cb({ok:false,error:"Objeto inexistente."});
        if(profile.inventory.includes(item.id))
            return cb({ok:false,error:"Ya tienes este objeto."});
        if(profile.coins<item.price)
            return cb({ok:false,error:"No tienes suficientes Gastersitos."});

        profile.coins-=item.price;
        profile.inventory.push(item.id);
        saveDatabase();
        cb({ok:true,profile:profilePayload(profile)});
    });

    socket.on("shop:equip",({itemId},cb)=>{
        const profile=getProfile(socket.data.profileId);
        if(!profile)return cb({ok:false,error:"Perfil no disponible."});

        const item=SHOP_ITEMS.find(i=>i.id===itemId);
        if(!item||!profile.inventory.includes(itemId))
            return cb({ok:false,error:"No tienes este objeto."});

        const slot={sounds:"sound",frames:"frame",stickers:"sticker"}[item.category];
        if(!slot)return cb({ok:false,error:"Categoría no válida."});

        profile.equipped[slot]=profile.equipped[slot]===itemId?null:itemId;
        saveDatabase();
        cb({ok:true,profile:profilePayload(profile)});
    });

    socket.on("game:sound",({itemId},cb)=>{
        const room=rooms.get(socket.data.room);
        const profile=getProfile(socket.data.profileId);

        if(!room||!profile)
            return cb({ok:false,error:"No estás en una sala."});

        if(profile.equipped.sound!==itemId)
            return cb({ok:false,error:"Sonido no equipado."});

        const item=SHOP_ITEMS.find(i=>i.id===itemId&&i.category==="sounds");
        if(!item)return cb({ok:false,error:"Sonido no válido."});

        io.to(room.code).emit("game:sound",{playerId:socket.id,itemId});
        cb({ok:true});
    });

    socket.on("room:create",({name},cb)=>{
        if(!socket.data.profileId)
            return cb({ok:false,error:"Carga primero tu perfil."});

        let code=makeCode();
        while(rooms.has(code))code=makeCode();

        const room={
            code,
            hostId:socket.id,
            players:[{
                id:socket.id,
                profileId:socket.data.profileId,
                name:String(name||"Jugador").slice(0,20),
                avatar:null
            }],
            cards:{},
            assignments:{},
            started:false,
            finished:false,
            winner:null,
            turnIndex:0,
            deadline:null,
            guessed:[],
            roundDone:[],
            rankings:[],
            rewards:{},
            round:0,
            lastMessage:""
        };

        rooms.set(code,room);
        socket.join(code);
        socket.data.room=code;
        cb({ok:true,code});
        sendStates(room);
    });

    socket.on("room:join",({code,name},cb)=>{
        if(!socket.data.profileId)
            return cb({ok:false,error:"Carga primero tu perfil."});

        const room=rooms.get(String(code||"").toUpperCase());
        if(!room)return cb({ok:false,error:"No existe esa sala."});
        if(room.started||room.finished)
            return cb({ok:false,error:"La partida ya ha empezado."});
        if(room.players.length>=8)
            return cb({ok:false,error:"Sala llena."});

        const playerName=String(name||"Jugador").slice(0,20);

        if(room.players.some(p=>p.name.toLowerCase()===playerName.toLowerCase()))
            return cb({ok:false,error:"Ese nombre ya está en uso."});

        room.players.push({
            id:socket.id,
            profileId:socket.data.profileId,
            name:playerName,
            avatar:null
        });

        socket.join(room.code);
        socket.data.room=room.code;
        cb({ok:true});
        sendStates(room);
    });

    socket.on("avatar:save",({image},cb)=>{
        const room=rooms.get(socket.data.room);
        if(!room||room.started)
            return cb({ok:false,error:"No puedes cambiar el avatar ahora."});

        const player=room.players.find(p=>p.id===socket.id);
        if(!player||!image||image.length>3e6)
            return cb({ok:false,error:"Imagen no válida."});

        player.avatar=image;
        sendStates(room);
        cb({ok:true});
    });

    socket.on("card:add",({name,image},cb)=>{
        const room=rooms.get(socket.data.room);

        if(!room||room.started)
            return cb({ok:false,error:"No puedes cambiar ahora."});

        if(room.cards[socket.id])
            return cb({ok:false,error:"Ya has subido tu personaje."});

        if(!name||!String(name).trim()||!image||image.length>4e6)
            return cb({ok:false,error:"Imagen o nombre no válidos."});

        const cleanName=String(name).trim().slice(0,32);

        room.cards[socket.id]={name:cleanName,image};

        // Logro secreto: el jugador que sube Gaster.
        if(cleanName.toLowerCase()==="gaster") {
            const profile=getProfile(socket.data.profileId);
            const achievement=profile&&unlockAchievement(profile,"secret17");

            if(achievement) {
                saveDatabase();
                socket.emit("achievement:unlocked",{
                    achievement,
                    coins:profile.coins
                });
            }
        }

        sendStates(room);
        cb({ok:true});
    });

    socket.on("game:start",cb=>{
        const room=rooms.get(socket.data.room);
        if(!room)return cb({ok:false,error:"Sala no encontrada."});
        if(room.hostId!==socket.id)
            return cb({ok:false,error:"Solo el anfitrión puede empezar."});
        if(room.started)
            return cb({ok:false,error:"La partida ya está en marcha."});
        if(room.players.length<2)
            return cb({ok:false,error:"Necesitáis al menos 2 jugadores."});
        if(room.players.some(p=>!room.cards[p.id]))
            return cb({ok:false,error:"Todos deben subir un personaje."});

        if(!distribute(room))
            return cb({ok:false,error:"No se pudieron repartir los personajes."});

        room.started=true;
        room.finished=false;
        room.winner=null;
        room.guessed=[];
        room.roundDone=[];
        room.rankings=[];
        room.rewards={};
        room.round=1;
        room.turnIndex=0;
        room.lastMessage="¡Nueva partida! Los personajes ya están asignados.";

        startTimer(room);
        cb({ok:true});
        sendStates(room);
    });

    socket.on("game:guess",({guess},cb)=>{
        const room=rooms.get(socket.data.room);

        if(!room||!room.started)
            return cb({ok:false,error:"No hay partida activa."});

        const current=room.players[room.turnIndex];

        if(!current||current.id!==socket.id)
            return cb({ok:false,error:"No es tu turno."});

        if(room.guessed.includes(socket.id)||room.roundDone.includes(socket.id))
            return cb({ok:false,error:"Ya has jugado."});

        const owner=room.assignments[socket.id];
        const card=room.cards[owner];

        const correct=card&&
            String(guess||"").trim().toLowerCase()===card.name.trim().toLowerCase();

        if(correct) {
            room.guessed.push(socket.id);

            room.rankings.push({
                playerId:socket.id,
                name:current.name
            });

            const rank=room.rankings.length;
            const profile=getProfile(current.profileId);
            let unlocked=[];

            if(profile) {
                profile.totalGuesses++;
                unlocked=checkAchievements(profile);
                saveDatabase();
            }

            room.lastMessage="🏆 "+current.name+" ha acertado. ¡TOP "+rank+"!";

            if(room.guessed.length===room.players.length) {
                finishMatch(room);
            } else {
                const nextIndex=room.players.findIndex(
                    p=>!room.guessed.includes(p.id)
                );

                if(!room.roundDone.includes(current.id)) {
                    room.roundDone.push(current.id);
                }

                const next=getNextTurnIndex(room);

                if(next!==-1) {
                    room.turnIndex=next;
                    startTimer(room);
                } else {
                    room.round++;
                    room.roundDone=[];
                    room.turnIndex=nextIndex;
                    startTimer(room);
                }

                sendStates(room);
            }

            if(unlocked.length) {
                socket.emit("achievements:unlocked",{
                    achievements:unlocked,
                    profile:profilePayload(profile)
                });
            }

            cb({ok:true,correct:true,rank});
            return;
        }

        finishTurn(room,current.name+" ha fallado. Pierde el turno.");
        cb({ok:true,correct:false});
    });

    socket.on("disconnect",()=>{
        const room=rooms.get(socket.data.room);
        if(!room)return;

        room.players=room.players.filter(p=>p.id!==socket.id);
        delete room.cards[socket.id];
        delete room.assignments[socket.id];

        room.guessed=room.guessed.filter(id=>id!==socket.id);
        room.roundDone=room.roundDone.filter(id=>id!==socket.id);
        room.rankings=room.rankings.filter(e=>e.playerId!==socket.id);

        if(!room.players.length) {
            rooms.delete(room.code);
            return;
        }

        if(room.hostId===socket.id)room.hostId=room.players[0].id;

        room.started=false;
        room.finished=false;
        room.deadline=null;
        room.assignments={};
        room.guessed=[];
        room.roundDone=[];
        room.rankings=[];
        room.rewards={};
        room.winner=null;
        room.turnIndex=0;
        room.lastMessage="Un jugador se ha desconectado. Preparad una nueva partida.";

        sendStates(room);
    });
});

function getNextTurnIndex(room) {
    for(let i=1;i<=room.players.length;i++) {
        const index=(room.turnIndex+i)%room.players.length;
        const player=room.players[index];

        if(player&&!room.guessed.includes(player.id)&&
           !room.roundDone.includes(player.id))return index;
    }

    return -1;
}

setInterval(()=>{
    for(const room of rooms.values()) {
        if(room.started&&room.deadline&&Date.now()>=room.deadline) {
            finishTurn(room,"¡Se acabó el minuto! Turno siguiente.");
        }
    }
},250);

server.listen(PORT,"0.0.0.0",()=>{
    console.log("Servidor iniciado en puerto "+PORT);
});
