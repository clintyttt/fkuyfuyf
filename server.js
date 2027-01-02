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
const DATA_DIR = process.env.DATA_DIR ? path.resolve(process.env.DATA_DIR) : path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "gastersitos.json");
if (!process.env.DATA_DIR) {
    console.warn("DATA_DIR is not set. For persistence across deployments, mount a persistent volume and set DATA_DIR to its mount path.");
}

fs.mkdirSync(DATA_DIR, { recursive: true });

const rooms = new Map();
// Flush de seguridad: útil en discos persistentes; en hosting efímero configura DATA_DIR a un volumen persistente.
setInterval(()=>{ try { saveDatabase(); } catch(error) { console.error("Periodic database flush:",error); } },60000).unref?.();
process.on("SIGINT",()=>{saveDatabase();process.exit(0);});
process.on("SIGTERM",()=>{saveDatabase();process.exit(0);});

const IMPOSTOR_CATEGORIES = {
  "FNaF":["Fredbear", "Spring Bonnie", "Endo Springlock", "Freddy", "Bonnie", "Chica", "Foxy", "Golden Freddy", "Endo-01", "Mr. Cupcake", "Toy Freddy", "Toy Bonnie", "Toy Chica", "Toy Cupcake", "Mangle", "Balloon Boy", "JJ", "Puppet", "Withered Freddy", "Withered Bonnie", "Withered Chica", "Withered Foxy", "Withered Golden Freddy", "Shadow Freddy", "RWQFSFASXC", "Endo-02", "Springtrap", "Phantom Freddy", "Phantom Chica", "Phantom Foxy", "Phantom Balloon Boy", "Phantom Mangle", "Phantom Puppet", "Shadow Cupcake", "Nightmare Freddy", "Nightmare Bonnie", "Nightmare Chica", "Nightmare Cupcake", "Nightmare Foxy", "Nightmare Fredbear", "Nightmare", "Plushtrap", "Jack-O-Bonnie", "Jack-O-Chica", "Jack-O'-Lantern", "Nightmare Balloon Boy", "Nightmare Mangle", "Nightmarionne", "Nightmare Endo", "8-Bit Fredbear", "Circus Baby", "Ballora", "Funtime Freddy", "Funtime Foxy", "Bon-Bon", "Bidybab", "Electrobab", "Minireena", "Minireena 2", "Yenndo", "Bonnet", "Lolbit", "Ennard", "Funtime Chica", "Funtime Cupcake", "Music Man", "El Chip", "Bucket Bob", "No. 1 Crate", "Mr. Hugs", "Pan Stan", "Mr. Can-do", "Happy Frog", "Mr. Hippo", "Pigpatch", "Neddbear", "Orville Elephant", "Helpy", "Molten Freddy", "Scrap Baby", "Scraptrap", "Lefty", "Security Puppet", "Candy Cadet", "Glitchtrap", "Blacklight Freddy", "Dark Freddy", "Party Freddy", "Neon Bonnie", "Blacklight Bonnie", "Neon Chica", "Blacklight Chica", "Blacklight Cupcake", "Burnt Foxy", "Blacklight Foxy", "Plushbaby", "Scrap Plushbaby", "Plushkin", "Dreadbear", "Grimm Foxy", "Flamethrower Bare Endo", "Dark Water Bare Endo", "Firework Freddy", "Glamrock Freddy", "Glamrock Bonnie", "Glamrock Chica", "Montgomery Gator", "Roxanne Wolf", "Mini Music Man", "DJ Music Man", "Shattered Freddy", "Shattered Chica", "Shattered Montgomery Gator", "Shattered Roxanne Wolf", "S.T.A.F.F Bot", "Map Bot", "Alien Bot", "Wet Floor Bot", "Daycare Attendant", "Glamrock Endo", "Ruined Freddy", "Ruined Bonnie", "Ruined Chica", "Ruined Montgomery Gator", "Ruined Roxanne Wolf", "M.X.E.S", "Ruined Candy Cadet", "Mimic", "Eclipse", "Carnie", "Burnt Carnie", "Mistyc Hippo", "Jackie", "BIG TOP", "Dollie", "Molten Dollie", "Sharpay", "Birthday Puppy", "Elephant Mascot Suit", "Lion Mascot Suit", "Party Time Chica", "Swingbee", "Jugband Frogs", "Diving Seal", "Bub", "Jug Band Monty", "Jug Band Hippo", "Lasso Pig", "Juggling Duck", "Lyrical Lemur", "Captain Springlock", "Dead Eye Roxy", "Hand Unit", "Arnold", "William Afton", "F10-N4", "Henry Emily", "Dread Unit", "Tutorial Unit", "Dee Dee", "XOR", "Old Man Consequences", "Princess", "Old Man", "Vanessa", "Michael Afton", "Party Time Cupcake", "Proto Freddy", "Proto Bonnie", "Proto Chica", "Proto Foxy", "Proto Cupcake", "Dispatch", "Bite Victim", "HAPPS", "Mendo", "Security", "Mini P", "Elizabeth Afton", "Edwin Murray", "David Murray", "Fionna Murray", "Charlotte Emily", "Mrs. Afton", "Mrs. Emily", "Mr. Helpful", "Mrs. Helpful", "Penguin Mascot Suit", "Micellium Men", "Clean-O-Vac", "Murray's Magic Coat Rack", "Tiger Rock", "Jest", "Hedgehog Hudgie", "Cassie", "M2RND", "Glamrock Cupcake", "Gabriel", "Jeremy", "Susie", "Fritz", "Cassidy", "Andrew", "TOYSNHK", "Animdude", "Felix", "Sea Bonnies", "Stay Up Latte", "Carter Caterpillar", "Digi Typer", "Five Nights at Freddy's", "Five Nights at Freddy's 2", "Five Nights at Freddy's 3", "Five Nights at Freddy's 4", "Five Nights at Freddy's Sister Location", "FNAF World", "Egg Baby", "Gumball Swivelhands", "Freddy Fazbear's Pizzeria Simulator", "Sleepy Moon", "Data Diver", "Faz-Wrench", "Five Nights at Freddy's VR Help Wanted", "Five Nights at Freddy's Special Delivery AR", "Five Nights at Freddy's Security Breach", "Five Nights at Freddy's Security Breach RUIN", "Five Nights at Freddy's HW 2", "Five Nights at Freddy's Secret of the Mimic", "Fredbear's Family Diner", "Freddy Fazbear's Pizza", "Fazbear Fanverse", "THE BIG BITE", "MCI", "DCI", "The Bite of 87", "Adventure Freddy", "Adventure Bonnie", "Stitchwraith", "Jake", "Agony", "The Silver Eyes", "The Fourth Closet", "The Tiwsted Ones", "Into the Pit", "To Be Beautyful", "Count the Ways", "Fetch", "Lonely Freddy", "Out of Stock", "1:35 AM", "Room for One More", "The New Kid", "Step Closer", "Dance With Me", "Coming Home", "Bunny Call", "In the Flesh", "The Man in the Room 1280", "Blackbird", "The Real Jake", "Hide-and-Seek", "The Cliffs", "The Breaking Wheel", "He Told Me Everything", "Gumdrop Angel", "Sergio's Lucky Day", "What We Found", "The Puppet Carver", "Jump For Tickets", "Pizza Kit", "Friendly Face", "Together Forever", "Prankster", "Kids at Play", "Find Player Two", "Felix the Shark", "The Scoop", "You're the Band"],
  "Marcas":["Jaguar", "Chanel", "Apple", "Samsung", "NVIDIA", "Nintendo", "Adidas", "LEGO", "IKEA", "Sony", "SEGA", "Microsoft"],
  "Animales":["Cerdo", "Perro", "Gato", "Calamar", "Hipopótamo", "Ajolote", "Pingüino", "Capibara", "Wombat", "Okapi", "Narval", "Quokka", "Hampter"],
  "Colores":["Azul", "Rojo", "Amarillo", "Verde", "Morado", "Turquesa", "Naranja", "Rosa", "Granate", "Cian", "Lavanda", "Ocre"],
  "Series":["Peaky Blinders", "JoJo's", "Rick y Morty", "Los Simpsons", "Doraemon", "Stranger Things", "One Piece", "Hora de Aventuras", "Breaking Bad", "The Office", "Bluey", "Arcane"],
  "Videojuegos":["Minecraft", "Roblox", "Undertale", "Deltarune", "Portal", "Terraria", "Cuphead", "Hollow Knight", "Celeste", "Omori", "Stardew Valley", "Outer Wilds"],
  "Comida":["Pizza", "Sushi", "Hamburguesa", "Tacos", "Paella", "Croquetas", "Ramen", "Tortilla", "Kimchi", "Durian", "Hákarl", "Arepa"],
  "Países":["España", "Japón", "México", "Brasil", "Italia", "Canadá", "Egipto", "Australia", "Bután", "Kiribati", "Tuvalu", "Islandia"],
  "Objetos":["Paraguas", "Mochila", "Reloj", "Linterna", "Telescopio", "Patinete", "Llave", "Auriculares", "Astrolabio", "Clavicordio", "Dedal", "Mandolina"],
  "Películas":["Shrek", "Toy Story", "Avatar", "Cars", "Jurassic Park", "Coco", "WALL·E", "Harry Potter", "Interstellar", "Spider-Man", "Matrix", "El viaje de Chihiro"],
  "Deportes":["Fútbol", "Baloncesto", "Tenis", "Natación", "Ciclismo", "Voleibol", "Rugby", "Atletismo", "Bádminton", "Esgrima", "Curling", "Waterpolo"],
  "Música":["Guitarra", "Piano", "Batería", "Violín", "Flauta", "Saxofón", "Arpa", "Trompeta", "Theremín", "Nyckelharpa", "Didyeridú", "Clavicordio"],
  "Internet":["YouTube", "Twitch", "Reddit", "Discord", "Wikipedia", "4chan", "Tumblr", "TikTok", "Vine", "Newgrounds", "Speedrun.com", "Know Your Meme"],
  "Memes":["Doge", "Cheems", "Trollface", "Pepe the Frog", "Nyan Cat", "Big Floppa", "Maxwell the Cat", "Skibidi Toilet", "Quandale Dingle", "Gigachad", "Pop Cat", "Hampter", "Grumpy Cat", "Keyboard Cat", "Rickroll", "This is fine"],
};
function normalizeImpostorWord(v){return String(v||"").trim().toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g,"");}
function impostorPublicState(g,viewerId){return {phase:g.phase,deadline:g.deadline,round:g.round,alive:g.alive.map(id=>({id,name:g.names[id]})),votes:Object.keys(g.votes||{}).length,requiredVotes:g.alive.length,eliminated:g.eliminated||null,result:g.result||null,config:{impostors:g.config.impostors,talkSeconds:g.config.talkSeconds,voteSeconds:g.config.voteSeconds,hint:g.config.hint},myRole:g.roles[viewerId]||null,myWord:g.roles[viewerId]==="civil"?g.word:null,myCategory:g.roles[viewerId]==="impostor"&&g.config.hint?g.category:null,canGuess:g.roles[viewerId]==="impostor"&&g.alive.includes(viewerId)&&g.phase==="talk"&&!g.guessesUsed?.[viewerId],myGuessUsed:!!g.guessesUsed?.[viewerId],myVoted:Object.prototype.hasOwnProperty.call(g.votes||{},viewerId),myAbstained:Object.prototype.hasOwnProperty.call(g.votes||{},viewerId)&&g.votes[viewerId]===null,chat:(g.chat||[]).slice(-60),players:g.players.map(p=>({id:p.id,name:p.name,alive:g.alive.includes(p.id),isMe:p.id===viewerId}))};}
function finishImpostor(room,winner,message){const g=room.impostor;if(!g||g.phase==="finished")return;g.phase="finished";g.result=winner;g.deadline=null;room.started=false;room.finished=true;room.winner=winner;room.lastMessage=message;for(const p of room.players){const profile=getProfile(p.profileId);if(!profile)continue;profile.totalGames=(Number(profile.totalGames)||0)+1;if((winner==="impostores"&&g.roles[p.id]==="impostor")||(winner==="civiles"&&g.roles[p.id]==="civil")){profile.totalWins=(Number(profile.totalWins)||0)+1;profile.coins=(Number(profile.coins)||0)+50;} }saveDatabase();sendStates(room);}
function beginImpostorVote(room){const g=room.impostor;if(!g||g.phase!=="talk")return;g.phase="vote";g.votes={};g.deadline=Date.now()+g.config.voteSeconds*1000;room.lastMessage="¡Se acabó la charla! Votad a quién queréis expulsar.";sendStates(room);}
function resolveImpostorVote(room){const g=room.impostor;if(!g||g.phase!=="vote")return;const counts={};for(const target of Object.values(g.votes))if(g.alive.includes(target))counts[target]=(counts[target]||0)+1;const max=Math.max(0,...Object.values(counts));const leaders=Object.keys(counts).filter(id=>counts[id]===max);if(!max||leaders.length!==1){g.round++;g.phase="talk";g.votes={};g.guessesUsed={};g.deadline=Date.now()+g.config.talkSeconds*1000;room.lastMessage="¡Empate! Nadie ha sido expulsado. Vuelve la charla.";sendStates(room);return;}const out=leaders[0];g.alive=g.alive.filter(id=>id!==out);g.eliminated=g.names[out];const impostorCount=g.alive.filter(id=>g.roles[id]==="impostor").length;if(impostorCount===0){finishImpostor(room,"civiles",`${g.names[out]} era el último impostor. ¡Ganan los civiles! La palabra era ${g.word}.`);return;}if(impostorCount>=g.alive.length-impostorCount){finishImpostor(room,"impostores",`${g.names[out]} era civil. ¡Los impostores igualan o superan a los civiles y ganan! La palabra era ${g.word}.`);return;}g.phase="talk";g.votes={};g.guessesUsed={};g.deadline=Date.now()+g.config.talkSeconds*1000;room.lastMessage=`${g.names[out]} era civil. ¡La partida continúa!`;sendStates(room);}

const FLY_MOON_CATEGORIES={
"Animales":["Perro","Gato","Caballo","Delfín","Ajolote","Okapi","Wombat"],
"Cosas que se hacen con los ojos cerrados":["Dormir","Soñar","Meditar","Ducharse","Besar","Estornudar","Hacer una voltereta"],
"Cosas que vuelan":["Avión","Pájaro","Mariposa","Murciélago","Cometa","Albatros","Dragón volador"],
"Comida":["Pizza","Hamburguesa","Sushi","Paella","Kimchi","Durian","Hákarl"],
"Cosas del espacio":["Luna","Sol","Planeta","Cometa","Nebulosa","Magnetar","Cuásar"],
"Instrumentos musicales":["Guitarra","Piano","Batería","Violín","Arpa","Theremín","Nyckelharpa"],
"Personajes de videojuegos":["Mario","Sonic","Steve","Sans","Hornet","GLaDOS","Rouxls Kaard"],
"Cosas que encuentras en un baño":["Jabón","Toalla","Cepillo","Bañera","Bidé","Desatascador","Piedra pómez"],
"Países":["España","Francia","Japón","Islandia","Bután","Kiribati","Tuvalu"],
"Cosas redondas":["Pelota","Moneda","Rueda","Naranja","Canica","Astrolabio","Esfera armilar"],
"Profesiones":["Médico","Profesor","Bombero","Astrónomo","Micólogo","Tanatopractor","Vulcanólogo"],
"Cosas que hacen ruido":["Campana","Motor","Timbre","Trueno","Theremín","Didyeridú","Rana coquí"],
"Animales marinos":["Tiburón","Delfín","Pulpo","Medusa","Narval","Pez gota","Dragón azul"],
"Cosas que se pueden coleccionar":["Monedas","Sellos","Cartas","Cromos","Minerales","Fósiles","Dedales"],
"Cosas que hay en una cocina":["Plato","Vaso","Sartén","Batidora","Mortero","Mandolina","Soplete culinario"],
"Fenómenos naturales":["Lluvia","Nieve","Terremoto","Aurora","Manga marina","Fuego de San Telmo","Nube lenticular"],
"Cosas que brillan":["Sol","Bombilla","Estrella","Luciernaga","Ópalo","Triboluminiscencia","Vela de ignición"],
"Cosas que se hacen antes de dormir":["Lavarse los dientes","Ponerse el pijama","Leer","Estirar","Escribir un diario","Preparar una infusión","Hacer una lista de sueños"],
"Medios de transporte":["Coche","Tren","Avión","Barco","Teleférico","Hovercraft","Trineo de perros"],
"Plantas":["Rosa","Pino","Cactus","Bambú","Welwitschia","Rafflesia","Lithops"],
"Cosas que puedes encontrar en un bosque":["Árbol","Seta","Ardilla","Musgo","Tronco hueco","Hongo melena de león","Nido de oropéndola"],
"Bebidas":["Agua","Leche","Café","Té","Kombucha","Kéfir","Chicha morada"],
"Cosas que tienen teclas":["Piano","Teclado","Mando","Calculadora","Acordeón","Clavicordio","Caja registradora antigua"],
"Criaturas mitológicas":["Dragón","Unicornio","Sirena","Grifo","Basilisco","Qilin","Ammit"]
};
function flyNorm(v){return String(v||"").trim().toLocaleLowerCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[^a-z0-9 ]/g,"").replace(/\s+/g," ");}
function flyView(room,viewerId){const g=room.flymoon;if(!g)return null;return{phase:g.phase,round:g.round,totalRounds:g.config.rounds,category:g.category,deadline:g.deadline,mySubmitted:!!g.answers[viewerId],answers:g.phase==="reveal"?g.revealItems:[],ranking:room.players.map(p=>({id:p.id,name:p.name,score:g.scores[p.id]||0})).sort((a,b)=>b.score-a.score)};}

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
    {id:"frame_gaster",name:"Gaster Frame",description:"A strange frame from another world.",category:"frames",price:250,icon:"☠️"},

    {id:"sound_glitch",name:"Glitch Signal",description:"A corrupted digital signal.",category:"sounds",price:125,icon:"📡"},
    {id:"sound_orbit",name:"Orbit",description:"A tiny cosmic melody.",category:"sounds",price:140,icon:"🪐"},
    {id:"sound_coin",name:"Coin Drop",description:"A classic arcade reward.",category:"sounds",price:95,icon:"🪙"},
    {id:"sound_bubble",name:"Bubble Pop",description:"A bubbly little sound.",category:"sounds",price:80,icon:"🫧"},

    {id:"sticker_moon",name:"Moon Sticker",description:"A little moon for your profile.",category:"stickers",price:75,icon:"🌙"},
    {id:"sticker_flame",name:"Flame Sticker",description:"A blazing decoration.",category:"stickers",price:90,icon:"🔥"},
    {id:"sticker_cat",name:"Cat Sticker",description:"A mysterious little cat.",category:"stickers",price:65,icon:"🐈"},
    {id:"sticker_mushroom",name:"Mushroom Sticker",description:"A rare forest friend.",category:"stickers",price:85,icon:"🍄"},
    {id:"sticker_robot",name:"Robot Sticker",description:"Beep boop!",category:"stickers",price:100,icon:"🤖"},

    {id:"frame_sunset",name:"Sunset Frame",description:"Warm sunset colours.",category:"frames",price:145,icon:"🌅"},
    {id:"frame_ice",name:"Ice Frame",description:"Cold and bright.",category:"frames",price:145,icon:"🧊"},
    {id:"frame_neon",name:"Neon Frame",description:"A bright arcade frame.",category:"frames",price:180,icon:"💡"},
    {id:"frame_void",name:"Void Frame",description:"A frame from the void.",category:"frames",price:220,icon:"🕳️"},

    {id:"profile_avatar_custom",name:"Foto de perfil personalizada",description:"Desbloquea la opción de guardar una imagen como tu foto de perfil.",category:"profile",price:900,icon:"🖼️"},

    // Semillas del huerto. Se pueden comprar repetidamente.
    {id:"seed_carrot",name:"Semillas de zanahoria",description:"Crece en 30 segundos. Venta: 18 Gastersitos.",category:"seeds",price:8,icon:"🥕",crop:"carrot"},
    {id:"seed_tomato",name:"Semillas de tomate",description:"Crece en 60 segundos. Venta: 42 Gastersitos.",category:"seeds",price:18,icon:"🍅",crop:"tomato"},
    {id:"seed_pumpkin",name:"Semillas de calabaza",description:"Crece en 120 segundos. Venta: 100 Gastersitos.",category:"seeds",price:40,icon:"🎃",crop:"pumpkin"},
    {id:"seed_crystal",name:"Semillas mágicas",description:"Crece en 240 segundos. Venta: 250 Gastersitos.",category:"seeds",price:90,icon:"💎",crop:"crystal"}
];

// La tienda tiene precios más altos en esta versión.
SHOP_ITEMS.push(
 {id:"pet_cat",name:"Gatito acompañante",description:"Una mascota que te sigue por el perfil.",category:"pets",price:350,icon:"🐈"},
 {id:"pet_dog",name:"Perrito acompañante",description:"Leal y juguetón.",category:"pets",price:400,icon:"🐕"},
 {id:"pet_slime",name:"Slime mascota",description:"Un slime pequeñito y adorable.",category:"pets",price:500,icon:"🟢"},
 {id:"pet_ghost",name:"Fantasmita mascota",description:"Flota a tu lado.",category:"pets",price:650,icon:"👻"},
 {id:"pet_axolotl",name:"Ajolote mascota",description:"Un ajolote para tu colección.",category:"pets",price:800,icon:"🦎"}
);
for (const item of SHOP_ITEMS) item.price = Math.round(item.price * 4);

const CROPS = {
    carrot:{name:"Zanahoria",icon:"🥕",growMs:30_000,sell:18},
    tomato:{name:"Tomate",icon:"🍅",growMs:60_000,sell:42},
    pumpkin:{name:"Calabaza",icon:"🎃",growMs:120_000,sell:100},
    crystal:{name:"Fruta mágica",icon:"💎",growMs:240_000,sell:250}
};
const GARDEN_PLOTS = 6;

const ACHIEVEMENTS = [
    {id:"bronze",name:"First Steps",subtitle:"Bronze",description:"Adivina 1 personaje.",requirement:1,reward:25,icon:"🥉"},
    {id:"silver",name:"Getting Smarter",subtitle:"Silver",description:"Adivina 10 personajes.",requirement:10,reward:75,icon:"🥈"},
    {id:"gold",name:"Master Detective",subtitle:"Gold",description:"Adivina 30 personajes.",requirement:30,reward:150,icon:"🥇"},
    {id:"secret17",name:"17",subtitle:"SECRET ACHIEVEMENT",description:'Pon a "Gaster" como personaje.',requirement:null,reward:200,icon:"❓",secret:true},
    {id:"guess50",name:"Rastreador experto",subtitle:"PLATINO",description:"Adivina 50 personajes.",requirement:50,stat:"totalGuesses",reward:250,icon:"🔍"},
    {id:"guess100",name:"Leyenda detectivesca",subtitle:"DIAMANTE",description:"Adivina 100 personajes.",requirement:100,stat:"totalGuesses",reward:500,icon:"💎"},
    {id:"games5",name:"Ya eres habitual",subtitle:"BRONCE",description:"Completa 5 partidas.",requirement:5,stat:"totalGames",reward:100,icon:"🎮"},
    {id:"games10",name:"No te cansas",subtitle:"PLATA",description:"Completa 10 partidas.",requirement:10,stat:"totalGames",reward:200,icon:"🕹️"},
    {id:"games25",name:"Veterano del misterio",subtitle:"ORO",description:"Completa 25 partidas.",requirement:25,stat:"totalGames",reward:400,icon:"🏅"},
    {id:"wins10",name:"Jugador constante",subtitle:"ORO",description:"Completa 10 partidas.",requirement:10,stat:"totalWins",reward:250,icon:"👑"},
    {id:"avatar",name:"Cambio de look",subtitle:"BRONCE",description:"Guarda tu primer avatar.",requirement:null,reward:40,icon:"🎨"},
    {id:"click1000",name:"Dedo veloz",subtitle:"PLATA",description:"Haz 1.000 clics en el minijuego.",requirement:1000,stat:"totalClicks",reward:150,icon:"🖱️"},
    {id:"gartic1",name:"Primer garabato",subtitle:"BRONCE",description:"Completa una partida de Gartic Phone.",requirement:1,stat:"totalGartic",reward:60,icon:"✏️"},
    {id:"gartic5",name:"Artista habitual",subtitle:"PLATA",description:"Completa 5 partidas de Gartic Phone.",requirement:5,stat:"totalGartic",reward:150,icon:"🎨"},
    {id:"gartic15",name:"Clinty Picasso",subtitle:"ORO",description:"Completa 15 partidas de Gartic Phone.",requirement:15,stat:"totalGartic",reward:350,icon:"🖼️"}
];

let database = {version:3,profiles:{},accounts:{}};
if(!database.accounts)database.accounts={};

if (fs.existsSync(DATA_FILE)) {
    try {
        const saved = JSON.parse(fs.readFileSync(DATA_FILE,"utf8"));
        if (saved && saved.profiles) database = saved;
        if(!database.accounts)database.accounts={};
    } catch (error) {
        console.error("Database error:",error);
        const backup=DATA_FILE+".bak";
        if(fs.existsSync(backup)){try{const recovered=JSON.parse(fs.readFileSync(backup,"utf8"));if(recovered&&recovered.profiles){database=recovered;if(!database.accounts)database.accounts={};console.warn("Database recovered from backup.");}}catch(backupError){console.error("Backup recovery failed:",backupError);throw error;}}else throw error;
    }
} else if (fs.existsSync(DATA_FILE + ".bak")) {
    try {
        const recovered = JSON.parse(fs.readFileSync(DATA_FILE + ".bak", "utf8"));
        if (recovered && recovered.profiles) {
            database = recovered;
            if (!database.accounts) database.accounts = {};
            console.warn("Database restored from backup because the primary file was missing.");
        }
    } catch (error) {
        console.error("Could not restore database backup:", error);
        throw error;
    }
}

function saveDatabase() {
    try {
        fs.mkdirSync(DATA_DIR,{recursive:true});
        const temp = DATA_FILE + ".tmp";
        const backup = DATA_FILE + ".bak";
        const serialized = JSON.stringify(database);
        if (fs.existsSync(DATA_FILE)) {
            const backupTemp = backup + ".tmp";
            fs.copyFileSync(DATA_FILE, backupTemp);
            fs.renameSync(backupTemp, backup);
        }
        fs.writeFileSync(temp, serialized, "utf8");
        const fd = fs.openSync(temp, "r");
        try { fs.fsyncSync(fd); } finally { fs.closeSync(fd); }
        fs.renameSync(temp, DATA_FILE);
        return true;
    } catch (error) {
        console.error("Save error:",error);
        return false;
    }
}

function getProfile(id) {
    if (typeof id !== "string" || id.length < 10 || id.length > 100) return null;

    if (!database.profiles[id]) {
        database.profiles[id] = {
            coins:0,
            inventory:[],
            avatar:null,
            equipped:{sound:null,frame:null,sticker:null,pet:null},
            totalWins:0,
            totalGames:0,
            totalGuesses:0,
            totalClicks:0,
            achievements:[],
            seeds:{carrot:0,tomato:0,pumpkin:0,crystal:0},
            garden:Array.from({length:GARDEN_PLOTS},()=>null),
            fishGallery:[], pokemonDex:[], pokemonBalls:{poke:5,super:0,ultra:0,master:0}, waterCups:0, clintyCoins:0, pets:[], friendships:{}, publicName:"Jugador"
        };
    }

    const p = database.profiles[id];

    p.coins = Math.max(0,Number(p.coins)||0);
    p.inventory = Array.isArray(p.inventory)?p.inventory:[];
    p.avatar = typeof p.avatar === "string" && p.avatar.length <= 3e6 ? p.avatar : null;
    p.achievements = Array.isArray(p.achievements)?p.achievements:[];
    p.equipped = p.equipped || {sound:null,frame:null,sticker:null,pet:null};
    if(!Object.prototype.hasOwnProperty.call(p.equipped,"pet"))p.equipped.pet=null;
    p.petName=String(p.petName||"").slice(0,20);
    p.totalWins = Number(p.totalWins)||0;
    p.totalGames = Number(p.totalGames)||0;
    p.totalGuesses = Number(p.totalGuesses)||0;
    p.totalClicks = Number(p.totalClicks)||0;
    p.totalGartic = Number(p.totalGartic)||0;
    p.seeds = p.seeds && typeof p.seeds === "object" ? p.seeds : {};
    for (const cropId of Object.keys(CROPS)) p.seeds[cropId] = Math.max(0,Math.floor(Number(p.seeds[cropId])||0));
    p.garden = Array.isArray(p.garden) ? p.garden : [];
    while (p.garden.length < GARDEN_PLOTS) p.garden.push(null);
    p.garden = p.garden.slice(0,GARDEN_PLOTS);
    p.fishGallery = Array.isArray(p.fishGallery) ? p.fishGallery.slice(-100) : [];
    p.pokemonDex = Array.isArray(p.pokemonDex) ? p.pokemonDex.slice(0,151) : [];
    p.pokemonBalls = p.pokemonBalls && typeof p.pokemonBalls === "object" ? p.pokemonBalls : {poke:5,super:0,ultra:0,master:0};
    for (const ballType of ["poke","super","ultra","master"]) p.pokemonBalls[ballType] = Math.max(0, Math.min(999, Math.floor(Number(p.pokemonBalls[ballType])||0)));
    p.waterCups = Math.max(0, Math.floor(Number(p.waterCups)||0));
    p.clintyCoins = Math.max(0,Math.floor(Number(p.clintyCoins)||0));
    p.pets = Array.isArray(p.pets)?p.pets:[];
    p.friendships = p.friendships && typeof p.friendships === "object" ? p.friendships : {};
    p.publicName = String(p.publicName||"Jugador").slice(0,20);

    return p;
}

function profilePayload(p) {
    return {
        coins:p.coins,
        inventory:p.inventory,
        avatar:p.avatar||null,
        equipped:p.equipped, petName:p.petName||"",
        totalWins:p.totalWins,
        totalGames:p.totalGames,
        totalGuesses:p.totalGuesses,
        totalClicks:p.totalClicks,
        totalGartic:p.totalGartic,
        achievements:p.achievements,
        seeds:p.seeds,
        garden:p.garden,
        fishGallery:p.fishGallery,
        pokemonDex:p.pokemonDex,
        pokemonBalls:p.pokemonBalls,
        waterCups:p.waterCups,
        clintyCoins:p.clintyCoins, pets:p.pets, purchasedArt:p.purchasedArt||[],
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

        const stat = achievement.stat || "totalGuesses";
        if (
            achievement.requirement !== null &&
            Number(profile[stat] || 0) >= achievement.requirement &&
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
    const players = room.players;
    if (players.length < 2) return false;

    const previous = { ...(room.assignments || {}) };
    let chosen = null;

    for (let attempt = 0; attempt < 5000; attempt++) {
        const candidate = shuffle(players);
        const valid = players.every((player, index) =>
            candidate[index].id !== player.id &&
            (players.length < 3 || previous[player.id] !== candidate[index].id)
        );

        if (valid) {
            chosen = candidate;
            break;
        }
    }

    // Con dos jugadores solo existe un reparto posible sin autoasignación.
    if (!chosen) {
        const offset = players.length > 2 ? 2 : 1;
        chosen = players.map((_, index) => players[(index + offset) % players.length]);
    }

    room.assignments = {};
    players.forEach((player, index) => {
        room.assignments[player.id] = chosen[index].id;
    });

    return true;
}

function startTimer(room) {
    room.deadline=Date.now()+TURN_SECONDS*1000;
}

function escribilloViewFor(room,viewerId) {
 const e=room.escribillo;if(!e)return null;
 const drawer=room.players.find(p=>p.id===e.drawerId);
 const isDrawer=e.drawerId===viewerId;
 const now=Date.now();
 const revealed=(e.hints||[]).filter(h=>h.at<=now).map(h=>h.index);
 let letterIndex=0;let mask="";for(const ch of Array.from(e.word||"")){if(/\s/u.test(ch)){mask+="   ";continue;}if(ch==="-"){mask+="-";continue;}mask+=(revealed.includes(letterIndex)?ch:"•")+" ";letterIndex++;}mask=mask.trimEnd();
 return {phase:e.phase,round:e.round,totalRounds:e.totalRounds,drawerId:e.drawerId,drawerName:drawer?.name||"Jugador",isDrawer,options:isDrawer?e.options:[],word:isDrawer?e.word:"",mask,maskCount:(e.word||"").replace(/[\s-]/g,"").length,deadline:e.deadline,drawSeconds:e.drawSeconds,clueCount:e.clueCount,drawing:e.drawing||"",attempts:(e.attempts||[]).filter(a=>!a.correct).map(a=>({name:room.players.find(p=>p.id===a.playerId)?.name||"Jugador",guess:a.guess,correct:false})),guessed:(e.guessed||[]).map(x=>({id:x.playerId,name:room.players.find(p=>p.id===x.playerId)?.name||"Jugador",time:x.time})),myGuessed:(e.guessed||[]).some(x=>x.playerId===viewerId),scores:e.scores||{},votes:e.votes||{},myVote:e.votes?.[viewerId]??null,hasMyVote:Object.prototype.hasOwnProperty.call(e.votes||{},viewerId),ranking:room.players.map(p=>({id:p.id,name:p.name,score:e.scores?.[p.id]||0})).sort((a,b)=>b.score-a.score)};
}

function torresViewFor(room,viewerId){const g=room.torres;if(!g)return null;return {phase:g.phase,limit:g.limit,turnId:g.turnId,pending:g.pending?{fromName:room.players.find(p=>p.id===g.pending.from)?.name||"Jugador",toName:room.players.find(p=>p.id===g.pending.to)?.name||"Jugador",word:g.pending.word,forMe:g.pending.to===viewerId}:null,players:room.players.map(p=>({id:p.id,name:p.name,category:p.id===viewerId?(g.towers[p.id]?.category||"Sin categoría"):null,count:(g.towers[p.id]?.words||[]).length,words:p.id===viewerId?(g.towers[p.id]?.words||[]):undefined,isMe:p.id===viewerId})),myCategory:g.towers[viewerId]?.category||"",myWords:g.towers[viewerId]?.words||[],canAsk:g.phase==="play"&&!g.pending&&g.turnId===viewerId,finished:g.phase==="finished"};}

function stopViewFor(room,viewerId) {
 const g=room.stop;if(!g)return null;
 const current=g.categories[g.categoryIndex]||"";
 return {phase:g.phase,letter:g.letter,round:g.round,totalRounds:g.totalRounds,seconds:g.seconds,deadline:g.deadline,
 categories:g.categories,categoryIndex:g.categoryIndex,category:current,myAnswers:g.answers?.[viewerId]||{},
 players:room.players.map(p=>({id:p.id,name:p.name,score:g.scores?.[p.id]||0,answers:g.answers?.[p.id]||{}})),
 answers:g.phase==="review"?room.players.map(p=>({id:p.id,name:p.name,word:g.answers?.[p.id]?.[current]||""})).filter(x=>x.word):[],
 reviewIndex:g.reviewIndex||0,reviewItem:g.reviewItems?.[g.reviewIndex]?{...g.reviewItems[g.reviewIndex],name:room.players.find(p=>p.id===g.reviewItems[g.reviewIndex].playerId)?.name||"Jugador"}:null,myVote:g.votes?.[viewerId]?.[g.reviewIndex]||null,
 locked:!!g.locked,stopperName:g.stopperName||"",scores:g.scores||{}};
}
function finishStopRound(room){
 const g=room.stop;if(!g)return;
 if(g.round>=g.totalRounds){g.phase="podium";g.deadline=null;room.started=false;room.finished=true;room.lastMessage="🏆 ¡Partida de Stop terminada!";sendStates(room);return;}
 g.round++;g.phase="roulette";g.letter="ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random()*26)];g.categories=shuffle([...(g.allCategories||g.categories)]).slice(0,10);g.answers={};g.votes={};g.reviewItems=[];g.reviewIndex=0;g.locked=false;g.stopperName="";g.deadline=Date.now()+4200;room.round=g.round;room.lastMessage=`🎡 ¡Ruleta de la ronda ${g.round}!`;sendStates(room);
}
function beginStopReview(room,stopperName){
 const g=room.stop;if(!g||g.phase!=="write")return;
 g.phase="review";g.locked=true;g.deadline=null;g.stopperName=stopperName||"El tiempo";g.reviewItems=[];
 for(const category of g.categories){for(const player of room.players){const word=String(g.answers?.[player.id]?.[category]||"").trim();if(word)g.reviewItems.push({category,playerId:player.id,word});}}
 g.reviewIndex=0;g.votes={};g.reviewStartedAt=Date.now();room.lastMessage=`¡STOP! ${g.stopperName} ha parado la ronda. Validación categoría por categoría.`;
 if(!g.reviewItems.length){finishStopRound(room);return;}sendStates(room);
}
function advanceStopReview(room){const g=room.stop;if(!g)return;const item=g.reviewItems[g.reviewIndex];if(item){let yes=0,no=0;for(const p of room.players){const v=g.votes?.[p.id]?.[g.reviewIndex];if(v===1)yes++;else if(v===-1)no++;}if(yes>no)g.scores[item.playerId]=(g.scores[item.playerId]||0)+10;}
 g.reviewIndex++;g.votes={};g.reviewStartedAt=Date.now();if(g.reviewIndex>=g.reviewItems.length)finishStopRound(room);else{room.lastMessage=`Validando ${g.reviewItems[g.reviewIndex].category}.`;sendStates(room);}}

function garticViewFor(room,viewerId) {
 const g=room.gartic;if(!g)return null;
 const assigned=g.assignments?.[viewerId];
 const isHost=room.hostId===viewerId;
 const selectedId=g.selectedAlbumId||room.players[0]?.id||viewerId;
 const album=g.phase==="album"?(g.personalAlbums?.[selectedId]||[]):[];
 const albumList=room.players.map(p=>({id:p.id,name:p.name}));
 const viewerIndex=room.players.findIndex(player=>player.id===viewerId);
 const promptIndex=g.mode==="ice"&&room.players.length?(viewerIndex+1+(g.iceIndex||0))%room.players.length:-1;
 const icePrompt=promptIndex>=0?(g.prompts?.[promptIndex]||null):null;
 const stage=Number(g.stage||1),target=assigned,chain=target?(g.personalAlbums?.[target.playerId]?.[0]||null):null,source=stage<=1?null:(chain?.entries||[])[stage-2]||null;
 return {phase:g.phase,mode:g.mode,sessionId:g.sessionId||0,stage,totalStages:room.players.length,
 currentPhrase:g.phase==="draw"?(stage===1?(target?.text||""):(source?.text||"")):"",
 currentDrawing:g.phase==="describe"?(source?.image||""):"",
 currentText:g.mode==="fanfict"&&g.phase==="describe"?(stage===1?(target?.text||""):(source?.text||"")):"",
 mySubmitted:!!g.submissions?.[viewerId],submittedCount:Object.keys(g.submissions||{}).length,
 playerCount:room.players.length,iceIndex:g.iceIndex||0,prompts:g.prompts||[],
 album,albumList,selectedAlbumId:selectedId,revealCount:g.revealCounts?.[selectedId]||0,deadline:g.deadline||null,lastMessage:g.lastMessage||""};
}

function icePromptForPlayer(room,playerId) {
    const g=room.gartic;
    const playerIndex=room.players.findIndex(player=>player.id===playerId);
    if(playerIndex<0 || !room.players.length) return null;
    return g.prompts[(playerIndex+1+(g.iceIndex||0))%room.players.length]||null;
}

function beginIceDrawing(room) {
    const g=room.gartic;
    if(!g || !g.prompts.length) return finishGartic(room);
    g.phase="draw";
    g.drawings={};
    g.deadline=Date.now()+g.drawSeconds*1000;
    g.lastMessage=`🧊 Rompehielos: ronda ${g.iceIndex+1} de ${room.players.length}. ¡Cada jugador tiene una frase distinta!`;
    sendStates(room);
}

function completeIceDrawing(room) {
    const g=room.gartic;
    if(!g || g.mode!=="ice" || g.phase!=="draw") return;
    g.personalAlbums=g.personalAlbums||{};
    for(const player of room.players) {
        const prompt=icePromptForPlayer(room,player.id);
        if(!prompt) continue;
        const drawing=g.drawings[player.id];
        if(!g.personalAlbums[prompt.playerId]) g.personalAlbums[prompt.playerId]=[{phrase:prompt.text,drawings:[]}];
        g.personalAlbums[prompt.playerId][0].drawings.push({playerName:player.name,image:drawing?.image||""});
    }
    g.iceIndex++;
    if(g.iceIndex>=room.players.length) return finishGartic(room);
    beginIceDrawing(room);
}

function normalizeEscribilloAnswer(v){return String(v||"").toLocaleLowerCase("en").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[’'`.!,?;:"“”]/g,"").replace(/\s+/g," ").trim();}
function editDistanceAtMostOne(a,b){if(Math.abs(a.length-b.length)>1)return false;let i=0,j=0,d=0;while(i<a.length&&j<b.length){if(a[i]===b[j]){i++;j++;continue;}if(++d>1)return false;if(a.length>b.length)i++;else if(b.length>a.length)j++;else{i++;j++;}}if(i<a.length||j<b.length)d++;return d<=1;}
function escribilloAnswersMatch(input,target){const a=normalizeEscribilloAnswer(input),b=normalizeEscribilloAnswer(target);if(a===b)return true;const aa=a.split(" "),bb=b.split(" ");if(aa.length!==bb.length)return false;return aa.every((w,k)=>w===bb[k]||editDistanceAtMostOne(w,bb[k]));}
function advanceEscribillo(room){const e=room.escribillo;if(!e)return;e.drawerIndex++;if(e.drawerIndex>=room.players.length){e.drawerIndex=0;e.round++;}if(e.round>e.totalRounds){room.started=false;room.finished=true;e.phase="podium";e.deadline=null;room.lastMessage="🏆 ¡Podio final de Escribillo!";sendStates(room);return;}e.drawerId=room.players[e.drawerIndex].id;e.options=shuffle([...e.words]).slice(0,5);e.word="";e.drawing="";e.guessed=[];e.attempts=[];e.votes={};e.hints=[];e.bonusAwarded=false;e.phase="choose";e.deadline=null;room.round=e.round;room.lastMessage=`Ronda ${e.round}/${e.totalRounds}: ${room.players[e.drawerIndex].name} elige una palabra.`;}

function buildNormalGarticAlbums(room) {
    const g=room.gartic;
    if(!g)return;
    g.personalAlbums={};
    const prompts=g.prompts||[];
    for(const prompt of prompts) {
        g.personalAlbums[prompt.playerId]=[{phrase:prompt.text,authorName:prompt.playerName||room.players.find(p=>p.id===prompt.playerId)?.name||"Jugador",drawings:[]}];
    }
    // Assign each player the next player's phrase so every original phrase
    // receives one drawing and therefore every player gets an album.
    room.players.forEach((player,index)=>{
        if(room.players.length<2)return;
        const prompt=prompts.find(p=>p.playerId===room.players[(index+1)%room.players.length].id);
        if(!prompt)return;
        const drawing=g.drawings?.[player.id];
        const album=g.personalAlbums[prompt.playerId];
        if(album)album[0].drawings.push({playerName:player.name,image:drawing?.image||""});
    });
}

function startGarticSession(room) {
    if(!room || room.mode!=="gartic") return {ok:false,error:"Esta sala no es de Gartic Phone."};
    if(room.players.length<2) return {ok:false,error:"Necesitáis al menos 2 jugadores."};
    const mode=["normal","ice","masterpiece","fanfict"].includes(room.garticMode)?room.garticMode:"normal";
    const writeSeconds=Math.max(30,Math.min(300,Number(room.garticWriteSeconds)||120));
    const drawSeconds=mode==="masterpiece"?Math.max(600,Number(room.garticDrawSeconds)||600):Math.max(30,Math.min(900,Number(room.garticDrawSeconds)||60));
    room.started=true; room.finished=false; room.round=1; room.winner=null;
    room.gartic={sessionId:Date.now(),mode,phase:mode==="masterpiece"?"draw":"prompts",prompts:[],assignments:{},drawings:{},submissions:{},stage:1,personalAlbums:{},revealCounts:{},selectedAlbumId:null,revealCount:0,album:[],iceIndex:0,writeSeconds,drawSeconds,deadline:Date.now()+(mode==="masterpiece"?drawSeconds:writeSeconds)*1000,lastMessage:mode==="ice"?"Cada jugador escribe una frase para compartir con todos.":mode==="masterpiece"?"🏆 Obra Maestra: cada jugador tiene mucho tiempo para crear un único dibujo libre.":mode==="fanfict"?"📖 Fanfict: escribid una historia y pasadla a otro jugador para que la continúe.":"Todos escriben una frase y después dibujan simultáneamente una frase ajena."};
    room.lastMessage=room.gartic.lastMessage;
    return {ok:true};
}

function finishGartic(room) {
    const g=room.gartic;
    if(!g)return;
    if(g.mode==="ice"){
        g.personalAlbums=g.personalAlbums||{};
        for(const prompt of (g.prompts||[])) if(!g.personalAlbums[prompt.playerId]) g.personalAlbums[prompt.playerId]=[{phrase:prompt.text,drawings:[]}];
    }
    g.phase="album";
    g.selectedAlbumId=room.players[0]?.id||null;
    g.revealCounts=g.revealCounts||{};
    g.deadline=null;
    g.lastMessage="¡El álbum está listo! El anfitrión irá revelando cada parte.";
    room.started=false;
    room.finished=true;
    for(const player of room.players){
        const profile=getProfile(player.profileId);
        if(!profile)continue;
        profile.totalGartic=(Number(profile.totalGartic)||0)+1;
        profile.totalGames++;
        const unlocked=checkAchievements(profile);
        if(unlocked.length){
            const client=io.sockets.sockets.get(player.id);
            if(client)client.emit("achievements:unlocked",{achievements:unlocked,profile:profilePayload(profile)});
        }
    }
    saveDatabase();
    sendStates(room);
}

function nextGarticStep(room) {
    const g=room.gartic;
    if(!g)return;
    if(g.mode==="ice"){
        g.phase="ice";
        g.deadline=null;
        return sendStates(room);
    }
    const chain=g.chains[g.chainIndex];
    if(!chain){finishGartic(room);return;}
    g.stepIndex++;
    if(g.stepIndex>=chain.order.length){
        g.chainIndex++;
        g.stepIndex=0;
        if(g.chainIndex>=g.chains.length){finishGartic(room);return;}
    }
    const active=g.chains[g.chainIndex];
    if(!active){finishGartic(room);return;}
    g.phase=g.stepIndex%2===0?"draw":"guess";
    g.deadline=Date.now()+60_000;
    g.lastMessage=g.phase==="draw"?"¡Turno de dibujar!":"¡Turno de adivinar qué representa el dibujo!";
    sendStates(room);
}

function memeViewFor(room,viewerId){const g=room.meme;const current=g.items?.[g.currentIndex]||null;return {phase:g.phase,round:g.round,totalRounds:g.totalRounds,deadline:g.deadline,config:g.config,submitted:Object.keys(g.submissions||{}).length,playerCount:room.players.length,mySubmitted:!!g.submissions?.[viewerId],currentItem:current?{id:current.id,playerName:current.playerName,image:current.image,caption:current.caption,votes:Object.keys(g.votes||{}).length,requiredVotes:room.players.length,myVote:g.votes?.[viewerId]||null}:null,ranking:room.players.map(p=>({id:p.id,name:p.name,score:g.scores?.[p.id]||0})).sort((a,b)=>b.score-a.score)};}
function beginMemeReveal(room){const g=room.meme;if(!g||g.phase!="cook")return;for(const p of room.players){if(!g.submissions[p.id])g.submissions[p.id]={id:p.id,playerName:p.name,image:"",caption:"(Sin frase)"};}g.items=shuffle(Object.values(g.submissions));g.currentIndex=0;g.votes={};g.phase="vote";g.deadline=Date.now()+g.config.voteSeconds*1000;room.lastMessage="¡Empieza la votación de memes!";sendStates(room);}
function advanceMeme(room){const g=room.meme;if(!g||g.phase!=="vote")return;const item=g.items[g.currentIndex];if(item){for(const [voter,vote] of Object.entries(g.votes||{})){if(voter===item.id)continue;const delta=vote==="god"?10:vote==="trash"?-5:0;g.scores[voter]=(g.scores[voter]||0);g.scores[item.id]=(g.scores[item.id]||0)+delta;}}g.currentIndex++;g.votes={};if(g.currentIndex>=g.items.length){if(g.round>=g.totalRounds){g.phase="podium";g.deadline=null;room.started=false;room.finished=true;room.lastMessage="🏆 ¡Podio final de Make It Meme!";}else{g.round++;g.phase="cook";g.submissions={};g.items=[];g.currentIndex=0;g.deadline=Date.now()+g.config.cookSeconds*1000;room.lastMessage=`Ronda ${g.round}/${g.totalRounds}: ¡a cocinar memes!`;}}else{g.deadline=Date.now()+g.config.voteSeconds*1000;room.lastMessage=`Votad el meme ${g.currentIndex+1}/${g.items.length}.`;}sendStates(room);}

function potatoView(room,viewerId){const g=room.potato;return{phase:g.phase,category:g.category,turnPlayerId:g.turnPlayerId,currentPlayerId:g.currentPlayerId,currentWord:g.currentWord,deadline:g.deadline,myVote:g.votes?.[viewerId]??null,voteCount:Object.keys(g.votes||{}).length,playerCount:room.players.length,players:room.players.map(p=>({id:p.id,name:p.name,score:g.scores?.[p.id]||0,invalidations:g.invalidations?.[p.id]||0,eliminated:(g.eliminated||[]).includes(p.id)})),};}
function jokesView(room,viewerId){const g=room.jokes;const item=g.items?.[g.currentIndex];return{phase:g.phase,round:g.round||1,totalRounds:g.config?.rounds||1,deadline:g.deadline,currentIndex:g.currentIndex,items:g.items||[],mySubmitted:!!g.submissions?.[viewerId],currentItem:item?{id:item.id,name:item.name,text:item.text,isMine:item.id===viewerId,myVote:g.votes?.[viewerId]??null}:null,ranking:room.players.map(p=>({id:p.id,name:p.name,score:g.scores?.[p.id]||0})).sort((a,b)=>b.score-a.score)};}

function ensureYoutuberChannel(room,playerId){
    room.youtuberChannels=room.youtuberChannels||{};
    if(!room.youtuberChannels[playerId]){
        const player=room.players.find(p=>p.id===playerId);
        room.youtuberChannels[playerId]={playerId,playerName:player?.name||"Jugador",subs:0,views:0,videos:[]};
    }
    const channel=room.youtuberChannels[playerId];
    const player=room.players.find(p=>p.id===playerId);
    if(player)channel.playerName=player.name;
    if(!Array.isArray(channel.videos))channel.videos=[];
    return channel;
}
function youtuberViewFor(room){
    return {channels:room.players.map(player=>{
        const channel=ensureYoutuberChannel(room,player.id);
        return {playerId:player.id,playerName:player.name,subs:Number(channel.subs)||0,views:Number(channel.views)||0,
            videos:channel.videos.map(video=>({id:video.id,title:video.title,description:video.description,thumbImage:video.thumbImage,views:video.views,likes:video.likes,subs:video.subs,
                comments:(video.comments||[]).slice(-35).map(comment=>({id:comment.id,name:comment.name,text:comment.text,at:comment.at}))}))};
    })};
}


const CLINTY_PARTY_GAMES=[{id:"reflejos",name:"Reto de reflejos",icon:"⚡"},{id:"trivia",name:"Trivial relámpago",icon:"🧠"},{id:"memoria",name:"Memoria exprés",icon:"🧩"},{id:"ring",name:"Ring de empujones",icon:"🥊"},{id:"emoji",name:"¿Qué emoji sobra?",icon:"🧩"},{id:"math",name:"Cuenta contrarreloj",icon:"➗"},{id:"palabra",name:"Palabra revuelta",icon:"🔤"}];
const CLINTY_PARTY_TRIVIA=[
 {q:"¿Qué planeta es conocido como el planeta rojo?",options:["Venus","Marte","Júpiter","Saturno"],answer:1},
 {q:"¿Cuántos lados tiene un hexágono?",options:["5","6","7","8"],answer:1},
 {q:"¿Cuál es el océano más grande?",options:["Atlántico","Índico","Pacífico","Ártico"],answer:2},
 {q:"¿Qué animal es un mamífero?",options:["Tiburón","Delfín","Pulpo","Trucha"],answer:1},
 {q:"¿Cuánto es 9 × 7?",options:["56","63","72","79"],answer:1},
 {q:"¿Qué instrumento tiene teclas blancas y negras?",options:["Piano","Violín","Flauta","Trompeta"],answer:0}
];
function clintyPartyViewFor(room,viewerId){const g=room.clintyParty;if(!g)return null;const m=g.minigame;return{mode:g.mode,config:g.config,phase:g.phase,positions:g.positions||{},routes:g.routes||{},order:g.order||[],turnId:g.turnId,lastRoll:g.lastRoll||null,round:g.round||1,pendingFork:g.pendingFork||null,lastBranch:g.lastBranch||null,voteOptions:CLINTY_PARTY_GAMES,voteCount:Object.keys(g.votes||{}).length,myVote:g.votes?.[viewerId]||null,players:room.players.map(p=>({id:p.id,name:p.name,avatar:p.avatar||null,isMe:p.id===viewerId})),friendship:g.friendship?{questionIndex:g.friendship.questionIndex,totalQuestions:g.friendship.totalQuestions,phase:g.friendship.phase,phaseText:g.friendship.phase==="subject"?"El jugador señalado elige su preferencia.":"Adivina qué opción ha elegido.",subjectId:g.friendship.subjectId,subjectName:room.players.find(p=>p.id===g.friendship.subjectId)?.name||"Jugador",canRespond:g.friendship.phase==="subject"?g.friendship.subjectId===viewerId:g.friendship.subjectId!==viewerId,deadline:g.friendship.deadline,prompt:g.friendship.prompt||"Pregunta de amistad",options:Array.isArray(g.friendship.options)?g.friendship.options:[],mySubmitted:g.friendship.answers?.[viewerId]!==undefined,scores:g.friendship.scores||{},matrix:g.friendship.matrix||{}}:null,minigame:m?{type:m.type,name:m.name,prompt:m.prompt,ringPlayers:m.type==="ring"?room.players.map(p=>({id:p.id,name:p.name,avatar:p.avatar||null,x:m.ring?.[p.id]?.x??50,y:m.ring?.[p.id]?.y??50,alive:m.ring?.[p.id]?.alive!==false})).filter(p=>p.alive):[],aliveCount:m.type==="ring"?Object.values(m.ring||{}).filter(p=>p.alive).length:0,pattern:m.type==="memoria"?m.pattern:null,options:Array.isArray(m.options)?m.options:[],deadline:m.deadline,myScore:m.scores?.[viewerId]||0,mySubmitted:!!m.submitted?.[viewerId],submittedCount:Object.keys(m.submitted||{}).length,scoreRows:room.players.map(p=>({id:p.id,name:p.name,avatar:p.avatar||null,score:m.scores?.[p.id]||0}))}:null,results:(g.results||[]).map(r=>({...r,avatar:room.players.find(p=>p.id===r.playerId)?.avatar||null})),finalRanking:(g.finalRanking||[]).map(r=>({...r,avatar:room.players.find(p=>p.id===r.playerId)?.avatar||null}))};}
function startClintyPartyMinigame(room,type){const g=room.clintyParty;if(!g)return;const selected=CLINTY_PARTY_GAMES.find(x=>x.id===type)||CLINTY_PARTY_GAMES[0];const now=Date.now();const m={type:selected.id,name:selected.name,prompt:"",deadline:now+12000,scores:Object.fromEntries(room.players.map(p=>[p.id,0])),submitted:{},lastTap:{}};if(selected.id==="reflejos"){m.prompt="¡Pulsa el botón tantas veces como puedas antes de que termine el tiempo! Cada pulsación suma un punto.";m.deadline=now+10000;}else if(selected.id==="trivia"){const q=CLINTY_PARTY_TRIVIA[Math.floor(Math.random()*CLINTY_PARTY_TRIVIA.length)];m.prompt=q.q;m.options=q.options;m.answer=q.answer;m.deadline=now+18000;}else if(selected.id==="ring"){m.prompt="¡Muévete con WASD o las flechas y empuja a los demás fuera del ring!";m.deadline=now+18000;m.ring=Object.fromEntries(room.players.map((p,i)=>[p.id,{x:15+(i%4)*23,y:25+Math.floor(i/4)*48,alive:true}]));m.scores=Object.fromEntries(room.players.map(p=>[p.id,0]));}else if(selected.id==="emoji"){const sets=[{q:"¿Cuál es el animal?",a:["🍕","🐙","🚲","🎸"],correct:1},{q:"¿Cuál es un instrumento?",a:["🥁","🍉","🧤","🚀"],correct:0},{q:"¿Cuál es un medio de transporte?",a:["🧁","🦋","🚂","🌵"],correct:2},{q:"¿Cuál es una fruta?",a:["🪑","🍍","🎮","🧦"],correct:1}];const q=sets[Math.floor(Math.random()*sets.length)];m.prompt=q.q;m.options=q.a;m.answer=q.correct;m.deadline=now+15000;}else if(selected.id==="math"){const a=2+Math.floor(Math.random()*18),b=2+Math.floor(Math.random()*18),op=Math.random()<.5?"+":"×",correct=op==="+"?a+b:a*b;m.prompt=`Resuelve: ${a} ${op} ${b} = ?`;m.options=shuffle([correct,correct+2,Math.max(0,correct-3),correct+5]).map(String);m.answer=m.options.indexOf(String(correct));m.deadline=now+15000;}else if(selected.id==="palabra"){const words=["CASTILLO","TORTUGA","PLANETA","PIRULETA","TECLADO","VENTANA","BICICLETA","MURCIELAGO"];const word=words[Math.floor(Math.random()*words.length)];m.prompt=`Ordena las letras para descubrir la palabra: ${word.split("").sort(()=>Math.random()-.5).join(" · ")}`;m.pattern=word;m.deadline=now+20000;}else{m.prompt="Memoriza la secuencia de números y escríbela sin espacios.";m.pattern=Array.from({length:5},()=>Math.floor(Math.random()*10)).join("");m.deadline=now+20000;}g.minigame=m;g.phase="challenge";g.votes={};room.lastMessage=`${selected.icon} ¡Empieza ${selected.name}!`;sendStates(room);}
const CLINTY_FRIEND_QUESTIONS=[{q:"¿Qué le gusta más?",a:["Salado","Dulce"]},{q:"¿Qué plan prefiere?",a:["Playa","Montaña"]},{q:"¿Qué animal elegiría?",a:["Gato","Perro"]},{q:"¿Qué bebida prefiere?",a:["Agua","Zumo"]},{q:"¿Qué estación le gusta más?",a:["Verano","Invierno"]},{q:"¿Qué escogería para cenar?",a:["Pizza","Hamburguesa"]},{q:"¿Qué mundo elegiría?",a:["Fantasía","Ciencia ficción"]},{q:"¿Qué prefiere hacer?",a:["Jugar","Ver películas"]},{q:"¿Qué sabor elegiría?",a:["Chocolate","Vainilla"]},{q:"¿Qué música prefiere?",a:["Pop","Rock"]},{q:"¿Qué horario prefiere?",a:["Madrugar","Trasnochar"]},{q:"¿Qué mascota elegiría?",a:["Conejo","Gato"]},{q:"¿Qué prefiere?",a:["Lluvia","Sol"]},{q:"¿Qué transporte elegiría?",a:["Tren","Avión"]},{q:"¿Qué postre le gusta más?",a:["Helado","Tarta"]}];
function startFriendQuestion(room){const g=room.clintyParty,f=g.friendship;if(!f)return;if(f.questionIndex>=f.totalQuestions){finishFriendship(room);return;}const subject=room.players[f.subjectIndex%room.players.length];const q=CLINTY_FRIEND_QUESTIONS[Math.floor(Math.random()*CLINTY_FRIEND_QUESTIONS.length)];f.subjectId=subject.id;g.phase="friend_answer";f.prompt=`${q.q} (${subject.name})`;f.options=q.a;f.phase="subject";f.answers={};f.deadline=Date.now()+g.config.friendSeconds*1000;room.lastMessage=`💗 ${subject.name} responde en secreto y los demás intentan acertar.`;sendStates(room);}
function finishFriendship(room){const g=room.clintyParty,f=g.friendship;f.phase="finished";g.phase="finished";for(const a of room.players){const pa=getProfile(a.profileId);if(!pa)continue;pa.friendships=pa.friendships||{};for(const b of room.players){if(a.id===b.id)continue;const pb=getProfile(b.profileId);if(!pb)continue;const value=Math.max(0,Math.min(100,Number(f.matrix[a.id]?.[b.id]??50)));pa.friendships[pb.publicName||b.name]=value;}}saveDatabase();const rows=[];for(const a of room.players)for(const b of room.players)if(a.id!==b.id){const score=f.matrix[a.id]?.[b.id]||0;rows.push({a:a.name,b:b.name,score});}g.finalRanking=room.players.map(p=>({playerId:p.id,name:p.name,score:Object.values(f.scores[p.id]||{}).reduce((a,b)=>a+b,0),position:0}));room.started=false;room.finished=true;room.rankings=g.finalRanking;room.lastMessage="💗 ¡Test de Amistad terminado! Aquí tenéis vuestros porcentajes de afinidad.";sendStates(room);}
function finishClintyParty(room){const g=room.clintyParty;if(!g||g.phase==="finished")return;const board=g.mode==="board";const finalRanking=room.players.map(p=>({playerId:p.id,name:p.name,position:g.positions?.[p.id]||0,score:g.totalScores?.[p.id]||0})).sort((a,b)=>board?(b.position-a.position):(b.score-a.score));g.phase="finished";g.deadline=null;g.finalRanking=finalRanking;room.started=false;room.finished=true;room.winner=finalRanking[0]?.playerId||null;room.rankings=finalRanking.map(x=>({playerId:x.playerId,name:x.name,score:board?x.position:x.score}));room.lastMessage=board?`🏆 ¡${finalRanking[0]?.name||"Alguien"} ha llegado al final de Clinty Party!`:`🏆 ¡Han terminado los ${g.config.minigamesCount} minijuegos de Clinty Party!`;sendStates(room);}
function resolveClintyPartyMinigame(room){const g=room.clintyParty,m=g?.minigame;if(!g||!m||g.phase!=="challenge")return;if(m.type==="ring"){for(const p of room.players){const r=m.ring?.[p.id];if(r?.alive)m.scores[p.id]=(m.scores[p.id]||0)+3;else m.scores[p.id]=m.scores[p.id]||0;}}for(const p of room.players)if(!m.submitted[p.id]&&m.type!=="reflejos"&&m.type!=="ring"){m.submitted[p.id]=true;m.scores[p.id]=m.scores[p.id]||0;}const results=room.players.map(p=>({playerId:p.id,name:p.name,score:Number(m.scores[p.id])||0})).sort((a,b)=>b.score-a.score||Math.random()-.5);g.results=results.map((r,index)=>{let move=0;if(g.mode==="board"){if(index===results.length-1&&results.length>1)move=-2;else move=Math.max(1,results.length-index-1);}if(g.mode==="minigames")g.totalScores[r.playerId]=(g.totalScores[r.playerId]||0)+r.score;else g.positions[r.playerId]=Math.max(0,Math.min(63,(g.positions[r.playerId]||0)+move));return{...r,move,position:g.positions?.[r.playerId]||0};});g.phase="results";g.deadline=Date.now()+5500;room.lastMessage=g.mode==="board"?"¡Minijuego terminado! Los resultados mueven las fichas del tablero.":"¡Minijuego terminado! Preparando la siguiente votación.";sendStates(room);}
function advanceClintyPartyAfterResults(room){const g=room.clintyParty;if(!g||g.phase!=="results")return;if(g.mode==="board"){const reached=room.players.find(p=>(g.positions[p.id]||0)>=63);if(reached){finishClintyParty(room);return;}const at=g.order.indexOf(g.lastTurnId);g.turnIndex=(at<0?0:(at+1)%g.order.length);g.turnId=g.order[g.turnIndex];g.phase="turn";g.minigame=null;g.results=[];g.deadline=null;room.lastMessage=`Turno de ${room.players.find(p=>p.id===g.turnId)?.name||"jugador"}. ¡A tirar los dados!`;sendStates(room);return;}if(g.round>=g.config.minigamesCount){finishClintyParty(room);return;}g.round++;g.phase="vote";g.minigame=null;g.results=[];g.votes={};g.deadline=null;room.lastMessage=`Ronda ${g.round}/${g.config.minigamesCount}: votad qué minijuego toca ahora.`;sendStates(room);}

function makeDobbleDeck(){const cards=[];const infinity=Array.from({length:8},(_,i)=>`✦${i+1}`);const points=[];for(let x=0;x<7;x++)for(let y=0;y<7;y++)points.push(`S${x}${y}`);for(let m=0;m<7;m++)for(let b=0;b<7;b++)cards.push([...Array.from({length:7},(_,x)=>`S${x}${(m*x+b)%7}`),`I${m}`]);for(let b=0;b<7;b++)cards.push([...Array.from({length:7},(_,y)=>`S${b}${y}`),"IV"]);cards.push(infinity.map((_,i)=>i===7?"IV":`I${i}`));const icons=["🍕","🐸","🚀","🎈","🍀","👑","⚽","🌙","🦄","🍉","🎸","🐙","🔥","🧁","🛸","💎","🌈","🐱","🦊","🍄","🎮","⭐","🧸","🍩","🦋","🎲","🪐","🍓","🐧","🎯","🧠","🎁","🧃","🪄","🦖","🧩","🍪","🌻","🛹","🧤","🦉","🛟","🧊","🎵","🪁","🪴","🧿","🦕","🍇","🦜","🧦","🛼","🧪","🪸","🥨","🛎️","🪙"];const map={};[...new Set(cards.flat())].forEach((key,i)=>map[key]=icons[i%icons.length]);return shuffle(cards).map((symbols,i)=>({id:`db${i}`,symbols:symbols.map(x=>map[x])}));}
function dobbleView(room,viewerId){const g=room.doble;if(!g)return null;const own=g.hands[viewerId]||[];const my=own[own.length-1];const players=room.players.map(p=>{const hand=g.hands[p.id]||[],card=hand[hand.length-1];const matches=p.id===viewerId||!my||!card?[]:my.symbols.filter(x=>card.symbols.includes(x));return{id:p.id,name:p.name,isMe:p.id===viewerId,count:hand.length,card:p.id===viewerId?null:(card?.symbols||[]),matches};});return{phase:g.phase,turnId:g.turnId,myTurn:g.turnId===viewerId,deckCount:g.deck.length,myCard:my?.symbols||[],players,ranking:g.ranking||[]};}
function parchisView(room,viewerId){const g=room.parchis;if(!g)return null;const me=g.players.find(p=>p.id===viewerId);return{phase:g.phase,turnId:g.turnId,myTurn:g.turnId===viewerId,lastRoll:g.lastRoll,legalMoves:g.turnId===viewerId?(g.legalMoves||[]):[],players:g.players.map(p=>({id:p.id,name:p.name,seat:p.seat,pieces:p.pieces,finished:p.pieces.filter(x=>x===57).length,home:p.pieces.filter(x=>x===-1).length})),ranking:g.ranking||[]};}
function finishDobble(room){const g=room.doble;if(!g||g.phase==="finished")return;g.phase="finished";g.ranking=room.players.map(p=>({id:p.id,name:p.name,count:g.hands[p.id]?.length||0})).sort((a,b)=>a.count-b.count);room.started=false;room.finished=true;room.rankings=g.ranking.map(p=>({playerId:p.id,name:p.name,score:-p.count}));room.winner=g.ranking[0]?.id||null;room.lastMessage=`🏆 ¡Doble terminado! Gana ${g.ranking[0]?.name||"el jugador"}, con menos cartas.`;sendStates(room);}

function sendStates(room) {
    for(const viewer of room.players) {
        const visiblePlayers=room.players.map(player=>{
            const owner=room.assignments[player.id];
            const card=room.cards[owner];

            return {
                id:player.id,
                name:player.name,
                avatar:player.avatar||null,
                fighterCharacter:player.fighterCharacter||"clinty",
                isMe:player.id===viewer.id,
                character:room.started && player.id!==viewer.id && card
                    ?{name:card.name,image:card.image}:null,
                myCharacter:player.id===viewer.id && room.guessed.includes(viewer.id) && card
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
                mode:room.mode||"who",
                garticMode:room.garticMode||"normal",
                garticWriteSeconds:room.garticWriteSeconds||120,
                garticDrawSeconds:room.garticDrawSeconds||60,
                gartic:room.gartic?garticViewFor(room,viewer.id):null,
                meme:room.meme?memeViewFor(room,viewer.id):null,
                memeConfig:room.memeConfig||{cookSeconds:90,voteSeconds:20,totalRounds:3,mediaMode:"both"},
                escribillo:room.escribillo?escribilloViewFor(room,viewer.id):null,
                stop:room.stop?stopViewFor(room,viewer.id):null,
                torres:room.torres?torresViewFor(room,viewer.id):null,
                torresSetup:room.torresSetup||{},
                torresConfig:room.torresConfig||{limit:5},
                clintyParty:room.clintyParty?clintyPartyViewFor(room,viewer.id):null,
                chess:room.chess?{board:room.chess.board,color:room.chess.color,turnId:room.chess.turnId,finished:room.chess.finished,status:room.chess.status,moves:room.chess.moves}:null,
                fighters:room.fighters?{players:room.fighters.players.map(p=>({...p,shield:!!p.shield})),status:room.fighters.status}:null,
                uno:room.uno?unoPublic(room,viewer.id):null,
                parchis:room.parchis?parchisView(room,viewer.id):null,
                doble:room.doble?dobbleView(room,viewer.id):null,
                clintyPartyConfig:room.clintyPartyConfig||{diceCount:1,mode:"board",minigamesCount:5},
                pokemonDexGalleries:room.players.map(player=>{const p=getProfile(player.profileId);return{owner:player.name,avatar:p?.avatar||null,pokemonDex:Array.isArray(p?.pokemonDex)?p.pokemonDex:[]};}),
                impostor:room.impostor?impostorPublicState(room.impostor,viewer.id):null,
                slither:room.slither?{snakes:Object.values(room.slither.snakes),food:room.slither.food}:null,
                potato:room.potato?potatoView(room,viewer.id):null,
                jokes:room.jokes?jokesView(room,viewer.id):null,
                flymoon:room.flymoon?flyView(room,viewer.id):null,
                youtuber:youtuberViewFor(room),
                flymoonConfig:room.flymoonConfig||{writeSeconds:45,rounds:5},
                impostorConfig:room.impostorConfig||{impostors:1,talkSeconds:90,voteSeconds:30,hint:false,category:"Todas"},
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

        const unlocked = checkAchievements(profile);

        if (unlocked.length) {
            const client = io.sockets.sockets.get(player.id);
            if (client) client.emit("achievements:unlocked", {
                achievements: unlocked,
                profile: profilePayload(profile)
            });
        }

        room.rewards[player.id]=reward;
    });

    saveDatabase();

    room.winner=room.rankings[0]?.playerId||null;
    room.lastMessage="¡Todos han adivinado su personaje! ¡Partida completada!";
    sendStates(room);
}

// Avanza exactamente un turno y empieza una ronda nueva cuando
// todos los jugadores pendientes ya han tenido su oportunidad.
function advanceTurn(room,message) {
    if (!room || !room.started) return;

    const current = room.players[room.turnIndex];

    if (current && !room.roundDone.includes(current.id)) {
        room.roundDone.push(current.id);
    }

    room.lastMessage = message || room.lastMessage;

    const remaining = room.players.filter(p => !room.guessed.includes(p.id));

    if (remaining.length === 0) {
        finishMatch(room);
        return;
    }

    for (let step = 1; step <= room.players.length; step++) {
        const index = (room.turnIndex + step) % room.players.length;
        const player = room.players[index];

        if (player && !room.guessed.includes(player.id) &&
            !room.roundDone.includes(player.id)) {
            room.turnIndex = index;
            startTimer(room);
            sendStates(room);
            return;
        }
    }

    room.round++;
    room.roundDone = [];

    let nextIndex = -1;

    for (let step = 1; step <= room.players.length; step++) {
        const index = (room.turnIndex + step) % room.players.length;

        if (!room.guessed.includes(room.players[index].id)) {
            nextIndex = index;
            break;
        }
    }

    if (nextIndex === -1) {
        finishMatch(room);
        return;
    }

    room.turnIndex = nextIndex;
    room.lastMessage = "¡RONDA " + room.round + "! Los personajes siguen siendo los mismos.";
    startTimer(room);
    sendStates(room);
}

function finishTurn(room,message) {
    advanceTurn(room,message);
}
function finishPotatoTurn(room){nextPotatoTurn(room);}
function eliminatePotatoPlayer(room,playerId){const g=room.potato;g.eliminated=g.eliminated||[];if(!g.eliminated.includes(playerId))g.eliminated.push(playerId);const alive=room.players.filter(p=>!g.eliminated.includes(p.id));if(alive.length<=1){g.phase="podium";g.deadline=null;room.started=false;room.finished=true;room.rankings=room.players.map(p=>({playerId:p.id,name:p.name,score:g.scores[p.id]||0,eliminated:g.eliminated.includes(p.id)})).sort((a,b)=>Number(a.eliminated)-Number(b.eliminated)||(b.score-a.score));room.lastMessage=alive.length?`🏆 ¡${alive[0].name} es la última persona en pie y gana La Patata!`:"¡Todos han sido eliminados!";sendStates(room);return false;}return true;}
function nextPotatoTurn(room){const g=room.potato;const alive=room.players.filter(p=>!(g.eliminated||[]).includes(p.id));if(!alive.length)return;const current=alive.findIndex(p=>p.id===g.turnPlayerId);const next=alive[(current+1+alive.length)%alive.length];g.turnIndex=room.players.findIndex(p=>p.id===next.id);g.turnPlayerId=next.id;g.phase="answer";g.currentPlayerId=null;g.currentWord="";g.votes={};g.turnNumber++;g.turnSeconds=g.baseSeconds;g.deadline=Date.now()+g.turnSeconds*1000;room.lastMessage=`La patata pasa a ${next.name}. ¡${g.turnSeconds} segundos!`;sendStates(room);}
function beginJokesVote(room){const g=room.jokes;g.items=shuffle(Object.values(g.submissions));g.currentIndex=0;g.phase="vote";g.votes={};g.deadline=Date.now()+g.config.voteSeconds*1000;room.lastMessage="¡Empieza el escenario! Votad XDLOL o ESCORIA.";sendStates(room);}
function advanceJokes(room){const g=room.jokes;g.currentIndex++;g.votes={};if(g.currentIndex>=g.items.length){if(g.round<g.config.rounds){g.round++;g.phase="write";g.submissions={};g.items=[];g.currentIndex=0;g.deadline=Date.now()+g.config.writeSeconds*1000;room.lastMessage=`¡Ronda ${g.round}/${g.config.rounds}! Escribid un nuevo chiste.`;}else{g.phase="podium";g.deadline=null;room.finished=true;room.started=false;room.rankings=room.players.map(p=>({playerId:p.id,name:p.name,score:g.scores[p.id]||0})).sort((a,b)=>b.score-a.score);room.lastMessage="¡Se acabó el escenario de chistes! Este es el podio.";}}else{g.deadline=Date.now()+g.config.voteSeconds*1000;room.lastMessage=`Votad el chiste ${g.currentIndex+1}/${g.items.length}.`;}sendStates(room);}

function makeUnoDeck(){const deck=[];let id=0;for(const color of ["red","blue","green","yellow"]){deck.push({id:"u"+(id++),color,value:"0"});for(let n=1;n<=9;n++)for(let k=0;k<2;k++)deck.push({id:"u"+(id++),color,value:String(n)});for(const value of ["skip","reverse","draw2"])for(let k=0;k<2;k++)deck.push({id:"u"+(id++),color,value});}for(let k=0;k<4;k++){deck.push({id:"u"+(id++),color:"wild",value:"wild"},{id:"u"+(id++),color:"wild",value:"draw4"});}return shuffle(deck);}
function unoPublic(room,viewer){const g=room.uno;if(!g)return null;return{phase:g.phase,top:g.discard[g.discard.length-1],color:g.color,turnId:g.players[g.turnIndex],direction:g.direction,pendingDraw:g.pendingDraw||0,pendingTargetId:g.pendingTargetId||null,players:room.players.map(p=>({id:p.id,name:p.name,count:g.hands[p.id]?.length||0,isMe:p.id===viewer,calledUno:!!g.calledUno[p.id]})),hand:g.hands[viewer]||[],myTurn:g.players[g.turnIndex]===viewer,calledUno:!!g.calledUno[viewer],winner:g.winner||null};}
function unoNext(room,steps=1){const g=room.uno;g.turnIndex=(g.turnIndex+g.direction*steps+g.players.length*steps)%g.players.length;}
function unoDrawCards(g,id,count=1){if(!g.hands[id])g.hands[id]=[];for(let i=0;i<count;i++){if(!g.deck.length){if(g.discard.length<=1)break;const top=g.discard.pop();g.deck=shuffle(g.discard);g.discard=[top];}if(!g.deck.length)break;g.hands[id].push(g.deck.pop());}}
function unoSetTarget(room,targetId){const g=room.uno;let targetIndex=g.players.indexOf(targetId);if(targetIndex<0||targetId===g.players[g.turnIndex])targetIndex=(g.turnIndex+g.direction+g.players.length)%g.players.length;g.turnIndex=targetIndex;g.pendingTargetId=g.players[targetIndex];}
function unoFinishIfWon(room,id){const g=room.uno;if((g.hands[id]||[]).length!==0)return false;g.winner=id;g.phase="finished";room.started=false;room.finished=true;room.winner=id;room.rankings=[{playerId:id,name:room.players.find(p=>p.id===id)?.name||"Jugador",score:1}];room.lastMessage=`🏆 ¡${room.players.find(p=>p.id===id)?.name||"Un jugador"} ha ganado al UNO!`;return true;}
function unoCanPlay(card,top,color){if(card.color==="wild")return true;if(card.color===color||card.value===top.value)return true;if(/^\d+$/.test(card.value)&&/^\d+$/.test(String(top.value))&&card.color===color)return Math.abs(Number(card.value)-Number(top.value))<=1;return false;}
function unoPlayCards(room,playerId,cards,color,targetId){const g=room.uno,hand=g.hands[playerId]||[];if(!cards.length)return{ok:false,error:"Selecciona una carta."};if(g.pendingDraw>0&&cards.some(c=>!['draw2','draw4'].includes(c.value)))return{ok:false,error:`Debes apilar un +2/+4 o aceptar las ${g.pendingDraw} cartas.`};const first=cards[0],top=g.discard[g.discard.length-1];if(cards.length===1){if(g.pendingDraw>0){if(!["draw2","draw4"].includes(first.value))return{ok:false,error:`Debes apilar un +2/+4 o aceptar las ${g.pendingDraw} cartas.`};}else if(!unoCanPlay(first,top,g.color))return{ok:false,error:"Puedes jugar el mismo color, símbolo o número, o un número adyacente (+1/-1)."};}else{if(cards.some(c=>!/^\d+$/.test(c.value))||cards.some(c=>c.color!==first.color)||first.color!==g.color)return{ok:false,error:"Las escaleras deben ser números del mismo color activo."};if(!unoCanPlay(first,top,g.color))return{ok:false,error:"La primera carta de la escalera debe poder jugarse."};const nums=cards.map(c=>Number(c.value));const diffs=nums.slice(1).map((v,i)=>v-nums[i]);if(diffs.some(d=>Math.abs(d)!==1)||!(diffs.every(d=>d===1)||diffs.every(d=>d===-1)))return{ok:false,error:"La escalera debe ser consecutiva y en orden ascendente o descendente."};}
if(first.color==="wild"&&!['red','blue','green','yellow'].includes(color))return{ok:false,error:"Elige un color para el comodín."};if(['draw2','draw4'].includes(first.value)){if(cards.length!==1)return{ok:false,error:"Los +2 y +4 se apilan de uno en uno."};if(targetId&&!g.players.includes(targetId))return{ok:false,error:"Jugador objetivo no válido."};}
for(const c of cards){const at=hand.findIndex(x=>x.id===c.id);if(at>=0)hand.splice(at,1);g.discard.push(c);}if(first.color==='wild')g.color=color;else g.color=cards[cards.length-1].color;
if(hand.length===1)g.calledUno[playerId]=false;else g.calledUno[playerId]=false;
if(unoFinishIfWon(room,playerId))return{ok:true,won:true};
if(first.value==='draw2'||first.value==='draw4'){g.pendingDraw=(g.pendingDraw||0)+(first.value==='draw2'?2:4);unoSetTarget(room,targetId);}
else if(g.pendingDraw>0){g.pendingDraw=0;g.pendingTargetId=null;unoNext(room,1);}
else if(first.value==='skip'){unoNext(room,2);}
else if(first.value==='reverse'){g.direction*=-1;unoNext(room,g.players.length===2?2:1);}
else unoNext(room,1);
return{ok:true};}

io.on("connection",socket=>{

    socket.on("uno:play",({cardId,cardIds,color,targetId}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.uno;if(!room?.started||room.mode!=="uno"||!g||g.phase!=="play")return reply({ok:false,error:"La partida de UNO no está activa."});if(g.players[g.turnIndex]!==socket.id)return reply({ok:false,error:"No es tu turno."});const ids=Array.isArray(cardIds)&&cardIds.length?cardIds:[cardId].filter(Boolean);if(ids.length>8||new Set(ids).size!==ids.length)return reply({ok:false,error:"Selección de cartas no válida."});const hand=g.hands[socket.id]||[],cards=ids.map(id=>hand.find(c=>c.id===id));if(cards.some(c=>!c))return reply({ok:false,error:"Una de esas cartas no está en tu mano."});const result=unoPlayCards(room,socket.id,cards,color,targetId);if(!result.ok)return reply(result);room.lastMessage=`${room.players.find(p=>p.id===socket.id)?.name||"Jugador"} ha jugado ${cards.map(c=>c.value==="skip"?"BARRERA":c.value).join(" → ")}.`;sendStates(room);reply(result);});
    socket.on("uno:draw",({},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.uno;if(!room?.started||room.mode!=="uno"||!g||g.players[g.turnIndex]!==socket.id)return reply({ok:false,error:"No es tu turno."});if(g.pendingDraw>0){const count=g.pendingDraw;unoDrawCards(g,socket.id,count);g.pendingDraw=0;g.pendingTargetId=null;g.calledUno[socket.id]=false;unoNext(room,1);room.lastMessage=`${room.players.find(p=>p.id===socket.id)?.name||"Jugador"} acepta +${count} cartas.`;}else{unoDrawCards(g,socket.id,1);g.calledUno[socket.id]=false;unoNext(room,1);room.lastMessage=`${room.players.find(p=>p.id===socket.id)?.name||"Jugador"} ha robado una carta.`;}sendStates(room);reply({ok:true});});
    socket.on("uno:call",({},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.uno;if(!room?.started||room.mode!=="uno"||!g||g.phase!=="play")return reply({ok:false,error:"No hay partida de UNO activa."});const hand=g.hands[socket.id]||[];if(hand.length!==1)return reply({ok:false,error:"Solo puedes cantar ¡UNO! cuando te queda exactamente una carta."});if(g.calledUno[socket.id])return reply({ok:true,correct:true,alreadyCalled:true});g.calledUno[socket.id]=true;room.lastMessage=`📣 ${room.players.find(p=>p.id===socket.id)?.name||"Jugador"} ha cantado ¡UNO!`;sendStates(room);return reply({ok:true,correct:true});});
    socket.on("uno:catch",({targetId}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.uno;if(!room?.started||!g||!g.hands[targetId]||g.hands[targetId].length!==1||g.calledUno[targetId])return reply({ok:false,error:"Ese jugador ya cantó UNO o no tiene una sola carta."});unoDrawCards(g,targetId,2);g.calledUno[targetId]=true;room.lastMessage=`¡${room.players.find(p=>p.id===targetId)?.name||"Jugador"} olvidó cantar UNO y roba 2 cartas!`;sendStates(room);reply({ok:true});});

    socket.on("chess:move",({from,to}={},cb)=>{const reply=typeof cb==="function"?cb:()=>{};const room=rooms.get(socket.data.room),g=room?.chess;if(!room?.started||room.mode!=="chess"||!g)return reply({ok:false,error:"No hay partida de ajedrez activa."});if(g.turnId!==socket.id)return reply({ok:false,error:"No es tu turno."});from=Number(from);to=Number(to);if(!Number.isInteger(from)||!Number.isInteger(to)||from<0||from>63||to<0||to>63||from===to)return reply({ok:false,error:"Movimiento inválido."});const fr=Math.floor(from/8),fc=from%8,tr=Math.floor(to/8),tc=to%8,piece=g.board[fr][fc],target=g.board[tr][tc];if(!piece||piece[0]!==g.color||target?.[0]===g.color)return reply({ok:false,error:"Selecciona una pieza tuya y una casilla rival o vacía."});const dr=tr-fr,dc=tc-fc,ar=Math.abs(dr),ac=Math.abs(dc),type=piece[1];let valid=false,path=true;if(type==="p"){const dir=g.color==="w"?-1:1,start=g.color==="w"?6:1;if(dc===0&&!target&&dr===dir)valid=true;if(dc===0&&!target&&fr===start&&dr===2*dir&&!g.board[fr+dir][fc])valid=true;if(ac===1&&dr===dir&&target)valid=true;}else if(type==="n")valid=(ar===2&&ac===1)||(ar===1&&ac===2);else if(type==="k")valid=Math.max(ar,ac)===1;else if(type==="r"&&(dr===0||dc===0))valid=true;else if(type==="b"&&ar===ac)valid=true;else if(type==="q"&&(dr===0||dc===0||ar===ac))valid=true;if(["r","b","q"].includes(type)&&valid){const sr=Math.sign(dr),sc=Math.sign(dc);let rr=fr+sr,cc=fc+sc;while(rr!==tr||cc!==tc){if(g.board[rr][cc]){path=false;break;}rr+=sr;cc+=sc;}}if(!valid||!path)return reply({ok:false,error:"Movimiento no válido para esa pieza."});g.board[tr][tc]=piece;g.board[fr][fc]=null;if(type==="p"&&(tr===0||tr===7))g.board[tr][tc]=g.color+"q";g.moves++;g.turn=1-g.turn;g.color=g.color==="w"?"b":"w";g.turnId=room.players[g.turn].id;g.status=`Turno de ${g.color==="w"?"blancas":"negras"}.`;if(!g.board.flat().some(x=>x===g.color+"k")){g.finished=true;room.finished=true;room.started=false;g.status=`¡${g.color==="w"?"Negras":"Blancas"} ganan!`;room.lastMessage=g.status;}else room.lastMessage=`Movimiento realizado. ${g.status}`;sendStates(room);reply({ok:true});});
    socket.on("fighters:select",({character}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room);
        const allowed=["clinty","peter","sans","jotaro","peashooter","stick"];
        if(!room||room.mode!=="clinty_fighters")return reply({ok:false,error:"No estás en una sala de Clinty Fighters."});
        if(room.started||room.finished)return reply({ok:false,error:"El personaje solo se puede elegir antes de la batalla."});
        if(!allowed.includes(character))return reply({ok:false,error:"Personaje no válido."});
        const player=room.players.find(p=>p.id===socket.id);
        if(!player)return reply({ok:false,error:"Jugador no encontrado."});
        player.fighterCharacter=character;
        sendStates(room);
        reply({ok:true});
    });

    socket.on("fighters:input",({action,character}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room),g=room?.fighters;
        if(!room?.started||room.mode!=="clinty_fighters"||!g)return reply({ok:false,error:"No hay combate activo."});
        const p=g.players.find(x=>x.id===socket.id);
        if(!p)return reply({ok:false,error:"Jugador no encontrado."});
        const now=Date.now(),allowed=["clinty","peter","sans","jotaro","peashooter","stick"];
        if(action==="select"){
            if(allowed.includes(character))p.character=character;
        }else if(p.character!=="stick"){
            if(action==="left"){p.x=Math.max(35,p.x-13);p.face=-1;}
            else if(action==="right"){p.x=Math.min(865,p.x+13);p.face=1;}
            else if(action==="jump"){
                if(!p.jumpUntil||now>p.jumpUntil){p.y=285;p.jumpUntil=now+450;setTimeout(()=>{const live=rooms.get(room.code)?.fighters?.players.find(x=>x.id===socket.id);if(live&&live.character!=="stick")live.y=365;const rr=rooms.get(room.code);if(rr)sendStates(rr);},450);}
            }else if(action==="shield"){
                p.shield=true;setTimeout(()=>{const live=rooms.get(room.code)?.fighters?.players.find(x=>x.id===socket.id);if(live)live.shield=false;},500);
            }else if(action==="special"&&now-(p.lastSpecial||0)>5000){
                p.lastSpecial=now;if(p.character==="jotaro")p.star=true;
                g.players.filter(x=>x.id!==socket.id&&Math.abs(x.x-p.x)<145&&x.character!=="stick").forEach(x=>{if(!x.shield)x.hp=Math.max(0,x.hp-22);});
            }else if(action==="attack"&&now-(p.lastAttack||0)>450){
                p.lastAttack=now;
                g.players.filter(x=>x.id!==socket.id&&Math.abs(x.x-p.x)<85).forEach(x=>{
                    if(x.character==="stick"){
                        if(p.y<x.y-35){x.hp=Math.max(0,x.hp-25);}
                        else if(now-(p.lastStickBounce||0)>700){p.lastStickBounce=now;p.x=p.x<x.x?35:865;p.y=245;}
                        return;
                    }
                    if(!x.shield)x.hp=Math.max(0,x.hp-9);
                });
            }
            const stick=g.players.find(x=>x.character==="stick"&&x.id!==p.id&&x.hp>0);
            if(stick&&Math.abs(stick.x-p.x)<34&&Math.abs(stick.y-p.y)<75&&now-(p.lastStickBounce||0)>700){
                p.lastStickBounce=now;p.x=p.x<stick.x?35:865;p.y=245;
            }
        }
        const alive=g.players.filter(x=>x.hp>0);
        if(alive.length<=1){g.status=`¡${alive[0]?.name||"Nadie"} gana el combate!`;room.finished=true;room.started=false;}
        if(now-(g.lastBroadcast||0)>70){g.lastBroadcast=now;sendStates(room);}
        else if(!g.broadcastTimer){g.broadcastTimer=setTimeout(()=>{g.broadcastTimer=null;const live=rooms.get(room.code);if(live?.fighters){live.fighters.lastBroadcast=Date.now();sendStates(live);}},75);}
        reply({ok:true});
    });

    socket.on("account:register",({username,password,guestProfileId}={},cb)=>{const reply=typeof cb==="function"?cb:()=>{};const name=String(username||"").trim();const key=name.toLocaleLowerCase("es");const pass=String(password||"");if(!/^[a-zA-Z0-9_]{3,20}$/.test(name))return reply({ok:false,error:"El usuario debe tener entre 3 y 20 caracteres: letras, números o _."});if(pass.length<8||pass.length>128)return reply({ok:false,error:"La contraseña debe tener entre 8 y 128 caracteres."});if(database.accounts[key])return reply({ok:false,error:"Ese usuario ya existe."});const profileId=typeof guestProfileId==="string"&&getProfile(guestProfileId)?guestProfileId:require("crypto").randomUUID();const salt=require("crypto").randomBytes(16).toString("hex");const hash=require("crypto").scryptSync(pass,salt,64).toString("hex");database.accounts[key]={username:name,profileId,salt,hash,createdAt:Date.now()};const profile=getProfile(profileId);profile.publicName=name;socket.data.profileId=profileId;saveDatabase();reply({ok:true,profileId,username:name,profile:profilePayload(profile)});});
    socket.on("account:login",({username,password}={},cb)=>{const reply=typeof cb==="function"?cb:()=>{};const key=String(username||"").normalize("NFKC").trim().toLocaleLowerCase("es");const account=database.accounts?.[key]||Object.values(database.accounts||{}).find(a=>String(a.username||"").normalize("NFKC").trim().toLocaleLowerCase("es")===key);if(!account)return reply({ok:false,error:"No se encuentra esa cuenta en los datos guardados de este servidor. Comprueba que estás usando el mismo servidor y que su almacenamiento persistente no se ha reiniciado."});const crypto=require("crypto");if(!account.salt||!account.hash)return reply({ok:false,error:"La cuenta tiene un formato antiguo o incompleto. El administrador debe restaurar la base de datos anterior."});const actual=crypto.scryptSync(String(password||""),account.salt,64);const expected=Buffer.from(account.hash,"hex");if(actual.length!==expected.length||!crypto.timingSafeEqual(actual,expected))return reply({ok:false,error:"Usuario o contraseña incorrectos. Comprueba mayúsculas, espacios y teclado."});const profile=getProfile(account.profileId);if(!profile)return reply({ok:false,error:"No se pudo cargar el progreso de la cuenta."});socket.data.profileId=account.profileId;reply({ok:true,profileId:account.profileId,username:account.username,profile:profilePayload(profile)});});

    socket.on("account:update",({currentPassword,username,password}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const profileId=socket.data.profileId;
        if(!profileId)return reply({ok:false,error:"Inicia sesión antes de cambiar los datos de tu cuenta."});
        const account=Object.values(database.accounts||{}).find(a=>a.profileId===profileId);
        if(!account)return reply({ok:false,error:"No se encontró una cuenta registrada para este perfil."});
        const crypto=require("crypto");
        if(!account.salt||!account.hash)return reply({ok:false,error:"La cuenta no tiene credenciales válidas."});
        const actual=crypto.scryptSync(String(currentPassword||""),account.salt,64);
        const expected=Buffer.from(account.hash,"hex");
        if(actual.length!==expected.length||!crypto.timingSafeEqual(actual,expected))return reply({ok:false,error:"La contraseña actual no es correcta."});
        const nextName=String(username||"").trim();
        const nextPass=String(password||"");
        if(nextName&&!/^[a-zA-Z0-9_]{3,20}$/.test(nextName))return reply({ok:false,error:"El usuario debe tener entre 3 y 20 caracteres: letras, números o _."});
        if(nextPass&&(nextPass.length<8||nextPass.length>128))return reply({ok:false,error:"La nueva contraseña debe tener entre 8 y 128 caracteres."});
        if(nextName){const newKey=nextName.normalize("NFKC").toLocaleLowerCase("es");const taken=Object.entries(database.accounts||{}).some(([key,a])=>key!==Object.keys(database.accounts).find(k=>database.accounts[k]===account)&&String(a.username||"").normalize("NFKC").toLocaleLowerCase("es")===newKey);if(taken)return reply({ok:false,error:"Ese nombre de usuario ya está en uso."});const oldKey=Object.keys(database.accounts).find(k=>database.accounts[k]===account);if(oldKey&&oldKey!==newKey)delete database.accounts[oldKey];account.username=nextName;database.accounts[newKey]=account;const profile=getProfile(profileId);if(profile)profile.publicName=nextName;}
        if(nextPass){account.salt=crypto.randomBytes(16).toString("hex");account.hash=crypto.scryptSync(nextPass,account.salt,64).toString("hex");}
        saveDatabase();reply({ok:true,username:account.username});
    });

    socket.on("profile:get",({profileId},cb)=>{
        const profile=getProfile(profileId);
        if(!profile)return cb({ok:false,error:"Perfil no válido."});
        socket.data.profileId=profileId;
        saveDatabase();
        cb({ok:true,profile:profilePayload(profile)});
    });

    socket.on("puppet:gift",({giftId}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const profile=getProfile(socket.data.profileId);if(!profile)return reply({ok:false,error:"Perfil no disponible."});
        const now=Date.now();if(now-(socket.data.lastPuppetGift||0)<700)return reply({ok:false,error:"Espera un momento entre regalos."});
        const gifts={star:8,heart:12,balloon:16,plush:25};const reward=gifts[String(giftId)]||8;socket.data.lastPuppetGift=now;profile.coins+=reward;saveDatabase();reply({ok:true,reward,profile:profilePayload(profile)});
    });

    socket.on("water:drink",({},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const profile=getProfile(socket.data.profileId);
        if(!profile)return reply({ok:false,error:"Perfil no disponible."});
        const now=Date.now();if(now-(socket.data.lastWaterCup||0)<500)return reply({ok:false,error:"Espera un momento antes del siguiente vaso."});
        socket.data.lastWaterCup=now;profile.coins+=1;profile.waterCups=(profile.waterCups||0)+1;saveDatabase();
        reply({ok:true,reward:1,profile:profilePayload(profile)});
    });


    socket.on("pong:reward",({score}={},cb)=>{const reply=typeof cb==="function"?cb:()=>{};const profile=getProfile(socket.data.profileId);if(!profile)return reply({ok:false,error:"Perfil no disponible."});if(Number(score)<5)return reply({ok:false,error:"Necesitas llegar a 5 puntos para ganar."});const now=Date.now();if(now-(socket.data.lastPongReward||0)<20000)return reply({ok:false,error:"Ya has recibido una recompensa hace poco. Vuelve a jugar más tarde."});socket.data.lastPongReward=now;const reward=20;profile.coins+=reward;saveDatabase();reply({ok:true,reward,profile:profilePayload(profile)});});

    socket.on("fishing:catch",({},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const profile=getProfile(socket.data.profileId);
        if(!profile)return reply({ok:false,error:"Perfil no disponible."});
        const now=Date.now();if(now-(socket.data.lastFishCatch||0)<1800)return reply({ok:false,error:"Espera a que pique otro pez."});
        socket.data.lastFishCatch=now;
        const fishTable=[
            {id:"minnow",name:"Pececillo",emoji:"🐟",rarity:"Común"},{id:"carp",name:"Carpa",emoji:"🐠",rarity:"Común"},
            {id:"sardine",name:"Sardina",emoji:"🐟",rarity:"Común"},{id:"anchovy",name:"Boquerón",emoji:"🐟",rarity:"Común"},
            {id:"mackerel",name:"Caballa",emoji:"🐟",rarity:"Común"},{id:"bass",name:"Lubina",emoji:"🐠",rarity:"Común"},
            {id:"puffer",name:"Pez globo",emoji:"🐡",rarity:"Poco común"},{id:"crab",name:"Cangrejo",emoji:"🦀",rarity:"Poco común"},
            {id:"lobster",name:"Langosta",emoji:"🦞",rarity:"Poco común"},{id:"shrimp",name:"Gamba",emoji:"🦐",rarity:"Poco común"},
            {id:"jellyfish",name:"Medusa",emoji:"🪼",rarity:"Poco común"},{id:"seahorse",name:"Caballito de mar",emoji:"🐴",rarity:"Poco común"},
            {id:"squid",name:"Calamar",emoji:"🦑",rarity:"Raro"},{id:"tropical",name:"Pez tropical",emoji:"🐠",rarity:"Raro"},
            {id:"octopus",name:"Pulpo",emoji:"🐙",rarity:"Raro"},{id:"turtle",name:"Tortuga marina",emoji:"🐢",rarity:"Raro"},
            {id:"ray",name:"Raya",emoji:"🐟",rarity:"Raro"},{id:"clownfish",name:"Pez payaso",emoji:"🐠",rarity:"Raro"},
            {id:"golden",name:"Pez dorado",emoji:"🐟",rarity:"Épico"},{id:"swordfish",name:"Pez espada",emoji:"🐟",rarity:"Épico"},
            {id:"angler",name:"Rape abisal",emoji:"🐡",rarity:"Épico"},{id:"dolphin",name:"Delfín",emoji:"🐬",rarity:"Épico"},
            {id:"shark",name:"Mini tiburón",emoji:"🦈",rarity:"Legendario"},{id:"whale",name:"Ballena",emoji:"🐳",rarity:"Legendario"},
            {id:"kraken",name:"Kraken",emoji:"🐙",rarity:"Mítico"},{id:"dragonfish",name:"Pez dragón",emoji:"🐉",rarity:"Mítico"}
        ];
        const roll=Math.random();
        const rarity=roll<.42?"Común":roll<.68?"Poco común":roll<.88?"Raro":roll<.97?"Épico":roll<.995?"Legendario":"Mítico";
        const pool=fishTable.filter(f=>f.rarity===rarity);
        const fish=pool[Math.floor(Math.random()*pool.length)];
        const caught={...fish,caughtAt:now};profile.fishGallery.push(caught);profile.fishGallery=profile.fishGallery.slice(-100);saveDatabase();
        reply({ok:true,fish,profile:profilePayload(profile)});
    });

    socket.on("fishing:gallery:get",({},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const entries=Object.entries(database.profiles||{}).map(([id,p])=>({
            owner:id===socket.data.profileId?"Tu galería":String(p.publicName||"Jugador"),
            fish:Array.isArray(p.fishGallery)?p.fishGallery.slice(-30):[]
        })).filter(x=>x.fish.length).slice(0,50);
        reply({ok:true,galleries:entries});
    });


    const POKEMON_CATALOG=[
        {id:"bulbasaur",name:"Bulbasaur",emoji:"🌱",rarity:"Común"},{id:"charmander",name:"Charmander",emoji:"🔥",rarity:"Común"},{id:"squirtle",name:"Squirtle",emoji:"💧",rarity:"Común"},{id:"caterpie",name:"Caterpie",emoji:"🐛",rarity:"Común"},{id:"pidgey",name:"Pidgey",emoji:"🐦",rarity:"Común"},{id:"rattata",name:"Rattata",emoji:"🐭",rarity:"Común"},{id:"pikachu",name:"Pikachu",emoji:"⚡",rarity:"Poco común"},{id:"jigglypuff",name:"Jigglypuff",emoji:"🎵",rarity:"Poco común"},{id:"psyduck",name:"Psyduck",emoji:"🦆",rarity:"Poco común"},{id:"growlithe",name:"Growlithe",emoji:"🐕",rarity:"Poco común"},{id:"abra",name:"Abra",emoji:"🔮",rarity:"Poco común"},{id:"machop",name:"Machop",emoji:"💪",rarity:"Poco común"},{id:"gastly",name:"Gastly",emoji:"👻",rarity:"Raro"},{id:"onix",name:"Onix",emoji:"🪨",rarity:"Raro"},{id:"eevee",name:"Eevee",emoji:"🦊",rarity:"Raro"},{id:"snorlax",name:"Snorlax",emoji:"😴",rarity:"Raro"},{id:"lapras",name:"Lapras",emoji:"🌊",rarity:"Épico"},{id:"dragonite",name:"Dragonite",emoji:"🐉",rarity:"Épico"},{id:"ditto",name:"Ditto",emoji:"🟣",rarity:"Épico"},{id:"mewtwo",name:"Mewtwo",emoji:"🧬",rarity:"Legendario"},{id:"chikorita",name:"Chikorita",emoji:"🍃",rarity:"Común"},{id:"cyndaquil",name:"Cyndaquil",emoji:"🔥",rarity:"Común"},{id:"totodile",name:"Totodile",emoji:"💧",rarity:"Común"},{id:"sentret",name:"Sentret",emoji:"🐾",rarity:"Común"},{id:"hoothoot",name:"Hoothoot",emoji:"🦉",rarity:"Común"},{id:"ledyba",name:"Ledyba",emoji:"🐞",rarity:"Común"},{id:"mareep",name:"Mareep",emoji:"🐑",rarity:"Poco común"},{id:"marill",name:"Marill",emoji:"🔵",rarity:"Poco común"},{id:"hoppip",name:"Hoppip",emoji:"🌱",rarity:"Común"},{id:"wooper",name:"Wooper",emoji:"💦",rarity:"Poco común"},{id:"espeon",name:"Espeon",emoji:"🔮",rarity:"Raro"},{id:"umbreon",name:"Umbreon",emoji:"🌙",rarity:"Raro"},{id:"slowking",name:"Slowking",emoji:"👑",rarity:"Raro"},{id:"wobbuffet",name:"Wobbuffet",emoji:"💙",rarity:"Poco común"},{id:"steelix",name:"Steelix",emoji:"⛓️",rarity:"Épico"},{id:"scizor",name:"Scizor",emoji:"🦗",rarity:"Épico"},{id:"heracross",name:"Heracross",emoji:"🪲",rarity:"Raro"},{id:"houndoom",name:"Houndoom",emoji:"🐕‍🦺",rarity:"Épico"},{id:"tyranitar",name:"Tyranitar",emoji:"🦖",rarity:"Épico"},{id:"lugia",name:"Lugia",emoji:"🪽",rarity:"Legendario"},{id:"ho-oh",name:"Ho-Oh",emoji:"🌈",rarity:"Legendario"},{id:"celebi",name:"Celebi",emoji:"🌿",rarity:"Mítico"},{id:"mew",name:"Mew",emoji:"✨",rarity:"Mítico"}
    ];
    const POKEMON_BALLS={
        poke:{name:"Poké Ball",price:35,power:0.62},
        super:{name:"Super Ball",price:140,power:0.78},
        ultra:{name:"Ultra Ball",price:420,power:0.92},
        master:{name:"Master Ball",price:1800,power:0.995}
    };
    socket.on("pokemon:balls:buy",({ballType,quantity=1}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const p=getProfile(socket.data.profileId);const ball=POKEMON_BALLS[ballType];
        const count=Math.floor(Number(quantity));
        if(!p||!ball||!Number.isSafeInteger(count)||count<1||count>99)return reply({ok:false,error:"Compra no válida."});
        const cost=ball.price*count;if(p.clintyCoins<cost)return reply({ok:false,error:`Necesitas ${cost.toLocaleString("es-ES")} ClintyCoins.`});
        p.clintyCoins-=cost;p.pokemonBalls[ballType]=Math.min(999,(p.pokemonBalls[ballType]||0)+count);saveDatabase();
        reply({ok:true,profile:profilePayload(p),ballType,quantity:count,cost});
    });
    socket.on("pokemon:catch",({ballType="poke"}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const profile=getProfile(socket.data.profileId);
        if(!profile)return reply({ok:false,error:"Perfil no disponible."});
        const ball=POKEMON_BALLS[ballType];if(!ball)return reply({ok:false,error:"Selecciona una Poké Ball válida."});
        if((profile.pokemonBalls[ballType]||0)<1)return reply({ok:false,error:`No te quedan ${ball.name}s.`});
        const now=Date.now();if(now-(socket.data.lastPokemonCatch||0)<1200)return reply({ok:false,error:"Espera un momento antes de buscar otro Pokémon."});socket.data.lastPokemonCatch=now;
        profile.pokemonBalls[ballType]--;
        const roll=Math.random();const rarity=roll<.48?"Común":roll<.75?"Poco común":roll<.91?"Raro":roll<.98?"Épico":roll<.997?"Legendario":"Mítico";
        const pool=POKEMON_CATALOG.filter(p=>p.rarity===rarity);const pokemon=pool[Math.floor(Math.random()*pool.length)];
        const penalty={"Común":0,"Poco común":.07,"Raro":.16,"Épico":.27,"Legendario":.39,"Mítico":.48}[rarity]||0;
        const catchChance=Math.max(.08,Math.min(.995,ball.power-penalty));
        if(Math.random()>catchChance){saveDatabase();reply({ok:true,escaped:true,pokemon,ballType,catchChance,profile:profilePayload(profile)});return;}
        let entry=profile.pokemonDex.find(p=>p.id===pokemon.id);const duplicate=!!entry;
        if(entry){entry.count=(Number(entry.count)||1)+1;entry.caughtAt=now;}else{entry={...pokemon,count:1,caughtAt:now};profile.pokemonDex.push(entry);}
        profile.pokemonDex=profile.pokemonDex.slice(0,151);saveDatabase();reply({ok:true,pokemon,duplicate,ballType,catchChance,profile:profilePayload(profile)});
        const room=rooms.get(socket.data.room);if(room)sendStates(room);
    });
    socket.on("pokemon:dex:get",({},cb)=>{const reply=typeof cb==="function"?cb:()=>{};const own=getProfile(socket.data.profileId);if(!own)return reply({ok:false,error:"Perfil no disponible."});const room=rooms.get(socket.data.room);const members=room?room.players:[{name:own.publicName,profileId:socket.data.profileId,id:socket.id}];const galleries=members.map(player=>{const p=getProfile(player.profileId);return{owner:player.id===socket.id?`${player.name||"Tú"} (TÚ)`:player.name||p?.publicName||"Jugador",avatar:p?.avatar||null,pokemonDex:Array.isArray(p?.pokemonDex)?p.pokemonDex:[]};});reply({ok:true,galleries});});

    socket.on("pokemon:trade:offer",({targetId,pokemonId}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const room=rooms.get(socket.data.room);const sender=getProfile(socket.data.profileId);
        if(!room||!sender)return reply({ok:false,error:"Entra en una sala para intercambiar Pokémon."});
        const target=room.players.find(p=>p.id===targetId);if(!target||targetId===socket.id)return reply({ok:false,error:"Selecciona a otro jugador de tu sala."});
        const pokemon=sender.pokemonDex.find(p=>p.id===pokemonId&&Number(p.count)>0);if(!pokemon)return reply({ok:false,error:"No tienes ese Pokémon para intercambiar."});
        room.pokemonTradeOffers=room.pokemonTradeOffers||{};
        if(Object.values(room.pokemonTradeOffers).some(o=>o.fromId===socket.id||o.toId===targetId))return reply({ok:false,error:"Ya hay un intercambio pendiente con uno de esos jugadores."});
        const offerId=require("crypto").randomUUID();const offer={id:offerId,fromId:socket.id,toId:targetId,pokemonId:pokemon.id,pokemon:{id:pokemon.id,name:pokemon.name,emoji:pokemon.emoji,rarity:pokemon.rarity},createdAt:Date.now()};room.pokemonTradeOffers[offerId]=offer;
        const recipient=io.sockets.sockets.get(targetId);if(recipient)recipient.emit("pokemon:trade:incoming",{offerId,fromName:room.players.find(p=>p.id===socket.id)?.name||"Jugador",pokemon:offer.pokemon});
        reply({ok:true,message:`Propuesta enviada a ${target.name}.`});
    });
    socket.on("pokemon:trade:respond",({offerId,accept}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const room=rooms.get(socket.data.room);const offers=room?.pokemonTradeOffers||{};const offer=offers[offerId];
        if(!room||!offer||offer.toId!==socket.id)return reply({ok:false,error:"Ese intercambio ya no está disponible."});
        const senderPlayer=room.players.find(p=>p.id===offer.fromId);const receiverPlayer=room.players.find(p=>p.id===offer.toId);
        if(!senderPlayer||!receiverPlayer){delete offers[offerId];return reply({ok:false,error:"Un jugador ya no está en la sala."});}
        const sender=getProfile(senderPlayer.profileId),receiver=getProfile(receiverPlayer.profileId);
        if(!sender||!receiver){delete offers[offerId];return reply({ok:false,error:"No se han encontrado los perfiles."});}
        let transferred=false;
        if(accept){
            const entry=sender.pokemonDex.find(p=>p.id===offer.pokemonId&&Number(p.count)>0);
            if(!entry){delete offers[offerId];return reply({ok:false,error:"El Pokémon ya no está disponible."});}
            entry.count=Number(entry.count)-1;if(entry.count<=0)sender.pokemonDex=sender.pokemonDex.filter(p=>p.id!==offer.pokemonId);
            const received=receiver.pokemonDex.find(p=>p.id===offer.pokemonId);
            if(received)received.count=(Number(received.count)||1)+1;else receiver.pokemonDex.push({...offer.pokemon,count:1,caughtAt:Date.now()});
            transferred=true;
        }
        delete offers[offerId];saveDatabase();
        const senderSocket=io.sockets.sockets.get(senderPlayer.id);if(senderSocket)senderSocket.emit("pokemon:trade:result",{accepted:!!accept,pokemon:offer.pokemon,profile:profilePayload(sender),message:accept?`${receiverPlayer.name} ha aceptado el intercambio.`:`${receiverPlayer.name} ha rechazado el intercambio.`});
        reply({ok:true,accepted:!!accept,transferred,profile:profilePayload(receiver),message:accept?`¡Has recibido ${offer.pokemon.name}!`:"Has rechazado el intercambio."});
        sendStates(room);
    });

    socket.on("currency:exchange:reverse",({amount}= {},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const p=getProfile(socket.data.profileId);
        const n=Math.floor(Number(amount));if(!p||!Number.isSafeInteger(n)||n<10||n>1000000||n%10!==0)return reply({ok:false,error:"Introduce una cantidad de Gastersitos múltiplo de 10."});
        if(p.coins<n)return reply({ok:false,error:"No tienes suficientes Gastersitos."});
        p.coins-=n;p.clintyCoins+=n/10;saveDatabase();reply({ok:true,profile:profilePayload(p),received:n/10});
    });
    socket.on("currency:exchange",({amount}= {},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const p=getProfile(socket.data.profileId);
        const n=Math.floor(Number(amount));if(!p||!Number.isSafeInteger(n)||n<1||n>100000)return reply({ok:false,error:"Cantidad no válida."});
        if(p.clintyCoins<n)return reply({ok:false,error:"No tienes suficientes ClintyCoins."});
        p.clintyCoins-=n;p.coins+=n*10;saveDatabase();reply({ok:true,profile:profilePayload(p),received:n*10});
    });
    socket.on("art:publish",({title,image,price}= {},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const p=getProfile(socket.data.profileId);
        title=String(title||"").trim().slice(0,40);price=Math.floor(Number(price));
        if(!p||!title||typeof image!=="string"||!image.startsWith("data:image/png;base64,")||image.length>450000||!Number.isSafeInteger(price)||price<1||price>100000)return reply({ok:false,error:"Dibujo, título o precio no válido. Usa PNG y un precio entre 1 y 100.000."});
        if(!database.artMarket)database.artMarket=[];const art={id:require("crypto").randomUUID(),sellerId:socket.data.profileId,seller:String(p.publicName||"Jugador"),title,image,price,createdAt:Date.now()};database.artMarket.push(art);database.artMarket=database.artMarket.slice(-300);saveDatabase();reply({ok:true,profile:profilePayload(p)});io.emit("art:market:changed");
    });
    socket.on("art:market:get",({},cb)=>{const reply=typeof cb==="function"?cb:()=>{};reply({ok:true,items:(database.artMarket||[]).map(a=>({id:a.id,title:a.title,image:a.image,price:a.price,seller:a.seller}))});});
    socket.on("art:buy",({artId}= {},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};const buyer=getProfile(socket.data.profileId);const market=database.artMarket||[];const art=market.find(a=>a.id===artId);
        if(!buyer||!art)return reply({ok:false,error:"Esta obra ya no está disponible."});if(art.sellerId===socket.data.profileId)return reply({ok:false,error:"No puedes comprar tu propio dibujo."});if(buyer.clintyCoins<art.price)return reply({ok:false,error:"No tienes suficientes ClintyCoins."});
        const seller=getProfile(art.sellerId);if(!seller)return reply({ok:false,error:"No se encuentra el vendedor."});buyer.clintyCoins-=art.price;seller.clintyCoins+=art.price;buyer.inventory=buyer.inventory||[];buyer.inventory.push("art_"+art.id);buyer.purchasedArt=buyer.purchasedArt||[];buyer.purchasedArt.push({title:art.title,image:art.image,seller:art.seller});database.artMarket=market.filter(a=>a.id!==artId);saveDatabase();reply({ok:true,profile:profilePayload(buyer)});io.emit("art:market:changed");
    });

    socket.on("clicker:claim",({clicks},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const profile = getProfile(socket.data.profileId);
        if (!profile) return reply({ok:false,error:"Perfil no disponible."});

        const amount = Math.max(0, Math.min(100, Math.floor(Number(clicks)||0)));
        if (!amount) return reply({ok:false,error:"No hay clics para reclamar."});

        const now = Date.now();
        const state = socket.data.clickerState || {window:now, clicks:0};

        if (now - state.window >= 60000) {
            state.window = now;
            state.clicks = 0;
        }

        if (state.clicks + amount > 600) {
            return reply({ok:false,error:"Espera un poco antes de reclamar más clics."});
        }

        state.clicks += amount;
        socket.data.clickerState = state;

        profile.totalClicks += amount;

        const reward = Math.floor(profile.totalClicks / 100) -
            Math.floor((profile.totalClicks - amount) / 100);

        if (reward > 0) profile.coins += reward;

        const unlocked = checkAchievements(profile);
        saveDatabase();

        reply({ok:true,profile:profilePayload(profile),reward});

        if (unlocked.length) socket.emit("achievements:unlocked", {
            achievements:unlocked,
            profile:profilePayload(profile)
        });
    });

    socket.on("shop:buy",({itemId},cb)=>{
        const profile=getProfile(socket.data.profileId);
        if(!profile)return cb({ok:false,error:"Perfil no disponible."});

        const item=SHOP_ITEMS.find(i=>i.id===itemId);
        if(!item)return cb({ok:false,error:"Objeto inexistente."});

        const isSeed = item.category === "seeds";
        if(!isSeed && profile.inventory.includes(item.id))
            return cb({ok:false,error:"Ya tienes este objeto."});

        if(profile.coins<item.price)
            return cb({ok:false,error:"No tienes suficientes Gastersitos."});

        profile.coins-=item.price;
        if (isSeed) {
            const cropId = item.crop;
            if (!CROPS[cropId]) return cb({ok:false,error:"Semilla no válida."});
            profile.seeds[cropId] = (profile.seeds[cropId] || 0) + 1;
        } else {
            profile.inventory.push(item.id);
            if(item.category==="pets")profile.pets.push(item.id);
        }

        if (!saveDatabase()) return cb({ok:false,error:"No se pudo guardar la compra. Inténtalo de nuevo."});
        cb({ok:true,profile:profilePayload(profile)});
    });

    // HUERTO: las operaciones se validan en el servidor y quedan guardadas en disco.
    socket.on("garden:plant",({plotIndex,cropId},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const profile=getProfile(socket.data.profileId);
        if(!profile)return reply({ok:false,error:"Perfil no disponible."});
        const index=Number(plotIndex);
        if(!Number.isInteger(index)||index<0||index>=GARDEN_PLOTS)
            return reply({ok:false,error:"Parcela no válida."});
        if(!CROPS[cropId])return reply({ok:false,error:"Cultivo no válido."});
        if(profile.garden[index])return reply({ok:false,error:"Esta parcela ya está ocupada."});
        if((profile.seeds[cropId]||0)<1)return reply({ok:false,error:"No tienes semillas de ese cultivo."});
        profile.seeds[cropId]--;
        profile.garden[index]={cropId,plantedAt:Date.now(),readyAt:Date.now()+CROPS[cropId].growMs};
        if(!saveDatabase())return reply({ok:false,error:"No se pudo guardar la plantación."});
        reply({ok:true,profile:profilePayload(profile)});
    });

    socket.on("garden:harvest",({plotIndex},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const profile=getProfile(socket.data.profileId);
        if(!profile)return reply({ok:false,error:"Perfil no disponible."});
        const index=Number(plotIndex);
        if(!Number.isInteger(index)||index<0||index>=GARDEN_PLOTS)
            return reply({ok:false,error:"Parcela no válida."});
        const planted=profile.garden[index];
        if(!planted)return reply({ok:false,error:"Esta parcela está vacía."});
        const crop=CROPS[planted.cropId];
        if(!crop)return reply({ok:false,error:"Cultivo no válido."});
        if(Date.now()<Number(planted.readyAt||0))
            return reply({ok:false,error:"Todavía no está listo para recoger."});
        profile.garden[index]=null;
        profile.coins+=crop.sell;
        if(!saveDatabase())return reply({ok:false,error:"No se pudo guardar la cosecha."});
        reply({ok:true,reward:crop.sell,profile:profilePayload(profile)});
    });

    socket.on("shop:equip",({itemId},cb)=>{
        const profile=getProfile(socket.data.profileId);
        if(!profile)return cb({ok:false,error:"Perfil no disponible."});

        const item=SHOP_ITEMS.find(i=>i.id===itemId);

        if(!item||!profile.inventory.includes(itemId))
            return cb({ok:false,error:"No tienes este objeto."});

        const slot={sounds:"sound",frames:"frame",stickers:"sticker",pets:"pet"}[item.category];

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

    // SOLO EL ANFITRIÓN PUEDE REGALAR GASTERSTITOS.
    socket.on("room:giveCoins",({targetId,amount},cb)=>{
        const reply = typeof cb === "function" ? cb : () => {};
        const room = rooms.get(socket.data.room) || [...rooms.values()].find(r => r.players.some(p => p.id === socket.id));

        if (!room)
            return reply({ok:false,error:"No estás en una sala activa. Vuelve a entrar en la sala."});

        socket.data.room = room.code;

        if (room.hostId !== socket.id) {
            return reply({
                ok:false,
                error:"Solo el creador de la sala puede regalar Gastersitos."
            });
        }

        const target = room.players.find(p => p.id === targetId);

        if (!target)
            return reply({ok:false,error:"Ese jugador ya no está en la sala."});

        const coins = Number(amount);

        if (!Number.isSafeInteger(coins) || coins < 1 || coins > 10000) {
            return reply({
                ok:false,
                error:"La cantidad debe estar entre 1 y 10.000."
            });
        }

        const profile = getProfile(target.profileId);

        if (!profile)
            return reply({
                ok:false,
                error:"No se ha encontrado el perfil del jugador."
            });

        profile.coins += coins;
        saveDatabase();

        const targetSocket = io.sockets.sockets.get(target.id);

        if (targetSocket) {
            targetSocket.emit("coins:gifted", {
                amount:coins,
                profile:profilePayload(profile),
                from:room.players.find(p => p.id === socket.id)?.name || "Anfitrión"
            });
        }

        reply({
            ok:true,
            amount:coins,
            targetName:target.id===socket.id?"ti mismo":target.name,
            profile:target.id===socket.id?profilePayload(profile):undefined
        });
    });

    socket.on("room:create",({name,mode},cb)=>{
        const ownProfile=getProfile(socket.data.profileId); if(ownProfile){ownProfile.publicName=String(name||"Jugador").slice(0,20);saveDatabase();}
        if(!socket.data.profileId)
            return cb({ok:false,error:"Carga primero tu perfil."});

        let code=makeCode();

        while(rooms.has(code))code=makeCode();

        const room={
            code,
            mode:["meme","gartic","escribillo","stop","impostor","slither","potato","jokes","flymoon","torres","clinty_party","uno","parchis","doble","chess","clinty_fighters"].includes(mode)?mode:"who",
            stopConfig:{categories:["Nombre","Animal","País o ciudad","Comida","Objeto","Profesión","Marca","Personaje","Película o serie","Color"],seconds:90,totalRounds:3},
            stop:null,
            impostorConfig:{impostors:1,talkSeconds:90,voteSeconds:30,hint:false,category:"Todas"},
            impostor:null,
            slither:null,
            potato:null,potatoConfig:{category:"Animales",turnSeconds:10},
            jokes:null,jokesConfig:{writeSeconds:60,voteSeconds:15,rounds:3},
            flymoon:null,flymoonConfig:{writeSeconds:45,rounds:5},
            escribilloConfig:{words:[],drawSeconds:75,clueCount:3,totalRounds:3},
            escribillo:null,
            garticMode:"normal",
            garticWriteSeconds:120,garticDrawSeconds:60,
            gartic:null,
            meme:null,
            memeConfig:{cookSeconds:90,voteSeconds:20,totalRounds:3,mediaMode:"both"},
            hostId:socket.id,
            players:[{
                id:socket.id,
                profileId:socket.data.profileId,
                name:String(name||"Jugador").slice(0,20),
                avatar:getProfile(socket.data.profileId)?.avatar||null,
                fighterCharacter:"clinty"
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
            youtuberChannels:{},
            clintyParty:null,
            clintyPartyConfig:{diceCount:1,mode:"board",minigamesCount:5},
            round:0,
            lastMessage:""
        };

        rooms.set(code,room);
        socket.join(code);
        socket.data.room=code;

        cb({ok:true,code});
        sendStates(room);
    });

    socket.on("room:leave",(data,cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room);
        if(!room){reply({ok:true});return;}
        room.players=room.players.filter(p=>p.id!==socket.id);
        delete room.cards[socket.id];delete room.assignments[socket.id];if(room.youtuberChannels)delete room.youtuberChannels[socket.id];
        socket.leave(room.code);delete socket.data.room;
        if(!room.players.length){rooms.delete(room.code);reply({ok:true});return;}
        if(room.hostId===socket.id)room.hostId=room.players[0].id;
        if(room.started){room.started=false;room.finished=false;room.deadline=null;room.gartic=null;room.meme=null;room.stop=null;room.clintyParty=null;room.assignments={};room.guessed=[];room.roundDone=[];room.rankings=[];room.rewards={};room.lastMessage="Un jugador ha salido de la sala. Preparad una nueva partida.";}
        sendStates(room);reply({ok:true});
    });

    socket.on("room:kick",({targetId}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room);
        if(!room)return reply({ok:false,error:"Sala no encontrada."});
        if(room.hostId!==socket.id)return reply({ok:false,error:"Solo el anfitrión puede expulsar jugadores."});
        if(room.started)return reply({ok:false,error:"No puedes expulsar durante una partida."});
        const id=String(targetId||"");
        if(!id)return reply({ok:false,error:"Selecciona un jugador."});
        if(id===socket.id)return reply({ok:false,error:"No puedes expulsarte a ti mismo."});
        const target=room.players.find(p=>String(p.id)===id);
        if(!target)return reply({ok:false,error:"Jugador no encontrado."});
        room.players=room.players.filter(p=>String(p.id)!==id);
        delete room.cards[id];delete room.assignments[id];
        if(room.youtuberChannels)delete room.youtuberChannels[id];
        const client=io.sockets.sockets.get(id);
        if(client){client.leave(room.code);delete client.data.room;client.emit("room:kicked","El anfitrión te ha expulsado de la sala.");}
        room.lastMessage=`${target.name} ha sido expulsado de la sala.`;
        sendStates(room);
        reply({ok:true,targetName:target.name});
    });

    socket.on("room:join",({code,name},cb)=>{
        if(!socket.data.profileId)
            return cb({ok:false,error:"Carga primero tu perfil."});

        const room=rooms.get(String(code||"").toUpperCase());

        if(!room)return cb({ok:false,error:"No existe esa sala."});
        if(room.started||room.finished)
            return cb({ok:false,error:"La partida ya ha empezado."});
        if(room.mode==="chess"&&room.players.length>=2)return cb({ok:false,error:"Sala llena. El ajedrez solo admite 2 jugadores."});
        if(room.players.length>=8)
            return cb({ok:false,error:"Sala llena."});

        const playerName=String(name||"Jugador").slice(0,20);
        const joiningProfile=getProfile(socket.data.profileId); if(joiningProfile){joiningProfile.publicName=playerName;saveDatabase();}

        if(room.players.some(p=>p.name.toLowerCase()===playerName.toLowerCase()))
            return cb({ok:false,error:"Ese nombre ya está en uso."});

        room.players.push({
            id:socket.id,
            profileId:socket.data.profileId,
            name:playerName,
            avatar:getProfile(socket.data.profileId)?.avatar||null,
            fighterCharacter:"clinty"
        });

        socket.join(room.code);
        socket.data.room=room.code;

        cb({ok:true});
        sendStates(room);
    });

    // Canales del simulador de YouTuber: compartidos únicamente con jugadores de esta sala.
    socket.on("youtuber:publish",({title,description,thumbImage}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room);
        if(!room||!room.players.some(p=>p.id===socket.id))return reply({ok:false,error:"Entra en una sala para publicar en tu canal compartido."});
        const cleanTitle=String(title||"").trim().slice(0,90);
        const cleanDescription=String(description||"").trim().slice(0,400);
        const image=String(thumbImage||"");
        if(cleanTitle.length<3)return reply({ok:false,error:"El título debe tener al menos 3 caracteres."});
        if(!/^data:image\/(jpeg|png);base64,[A-Za-z0-9+/=]+$/.test(image)||image.length>180000)
            return reply({ok:false,error:"La miniatura no es válida o pesa demasiado. Reduce el detalle del dibujo e inténtalo otra vez."});
        const channel=ensureYoutuberChannel(room,socket.id);
        if(channel.videos.length>=6)return reply({ok:false,error:"Tu canal ya tiene 6 vídeos en esta sala. Elimina uno para publicar otro."});
        const views=35+Math.floor(Math.random()*966);
        const likes=Math.floor(views*(.04+Math.random()*.16));
        const subs=Math.max(1,Math.floor(likes*(.08+Math.random()*.2)));
        const video={id:`yt_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,9)}`,title:cleanTitle,description:cleanDescription,thumbImage:image,views,likes,subs,comments:[]};
        channel.videos.push(video);channel.views+=views;channel.subs+=subs;
        reply({ok:true,video:{...video,comments:[]}});
        sendStates(room);
    });

    socket.on("youtuber:delete",({videoId}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room);
        if(!room||!room.players.some(p=>p.id===socket.id))return reply({ok:false,error:"No estás en una sala."});
        const channel=ensureYoutuberChannel(room,socket.id);
        const index=channel.videos.findIndex(video=>video.id===String(videoId||""));
        if(index<0)return reply({ok:false,error:"No se encontró ese vídeo en tu canal."});
        channel.videos.splice(index,1);
        reply({ok:true});sendStates(room);
    });

    socket.on("youtuber:comment",({channelId,videoId,text}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room);
        if(!room||!room.players.some(p=>p.id===socket.id))return reply({ok:false,error:"No estás en una sala."});
        const ownerId=String(channelId||"");
        if(!room.players.some(p=>p.id===ownerId))return reply({ok:false,error:"Ese canal ya no está en la sala."});
        const channel=ensureYoutuberChannel(room,ownerId);
        const video=channel.videos.find(item=>item.id===String(videoId||""));
        if(!video)return reply({ok:false,error:"Ese vídeo ya no existe."});
        const cleanText=String(text||"").trim().slice(0,240);
        if(!cleanText)return reply({ok:false,error:"Escribe un comentario antes de publicarlo."});
        video.comments=Array.isArray(video.comments)?video.comments:[];
        if(video.comments.length>=35)video.comments.shift();
        const author=room.players.find(p=>p.id===socket.id);
        video.comments.push({id:`c_${Date.now().toString(36)}_${Math.random().toString(36).slice(2,7)}`,playerId:socket.id,name:author?.name||"Jugador",text:cleanText,at:Date.now()});
        reply({ok:true});sendStates(room);
    });

    socket.on("gartic:newGame",(cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room);
        if(!room||room.mode!=="gartic")return reply({ok:false,error:"No se encontró la sala de Gartic."});
        if(room.hostId!==socket.id)return reply({ok:false,error:"Solo el anfitrión puede iniciar otra partida."});
        if(!room.finished)return reply({ok:false,error:"La partida actual todavía no ha terminado."});
        room.gartic=null;
        const result=startGarticSession(room);
        if(!result.ok)return reply(result);
        reply({ok:true});
        sendStates(room);
    });

    socket.on("gartic:setMode",({mode},cb)=>{
        const room=rooms.get(socket.data.room);
        if(!room||room.mode!=="gartic")return cb({ok:false,error:"Esta sala no es de Gartic Phone."});
        if(room.hostId!==socket.id)return cb({ok:false,error:"Solo el anfitrión puede elegir el modo."});
        if(room.started||room.finished)return cb({ok:false,error:"No puedes cambiar el modo durante una partida."});
        room.garticMode=["ice","masterpiece","fanfict"].includes(mode)?mode:"normal";
        room.lastMessage=room.garticMode==="ice"?"Modo Rompehielos seleccionado.":room.garticMode==="masterpiece"?"Modo Obra Maestra seleccionado.":room.garticMode==="fanfict"?"📖 Modo Fanfict seleccionado: solo escritura.":"Modo Normal seleccionado.";
        sendStates(room);cb({ok:true});
    });

    socket.on("avatar:save",({image,sourceType="drawing"}={},cb)=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room);
        const profile=getProfile(socket.data.profileId);
        if(!profile)return reply({ok:false,error:"Perfil no disponible."});
        if(sourceType==="upload" && !profile.inventory.includes("profile_avatar_custom"))
            return reply({ok:false,error:"Para subir una imagen tienes que comprar Foto de perfil personalizada en la tienda."});
        if(!image || typeof image!=="string" || !image.startsWith("data:image/png;base64,") || image.length>3e6)
            return reply({ok:false,error:"Imagen no válida."});
        profile.avatar=image;
        if(room){const player=room.players.find(p=>p.id===socket.id);if(player)player.avatar=image;if(!room.started)sendStates(room);}
        const achievement=unlockAchievement(profile,"avatar");
        saveDatabase();
        reply({ok:true,profile:profilePayload(profile)});
        if(achievement)socket.emit("achievement:unlocked",{achievement,coins:profile.coins});
    });;

    socket.on("card:add",({name,image},cb)=>{
        const room=rooms.get(socket.data.room);

        if(!room||room.started)
            return cb({ok:false,error:"No puedes cambiar ahora."});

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
        socket.on("room:newGame",cb=>{
        const reply=typeof cb==="function"?cb:()=>{};
        const room=rooms.get(socket.data.room);

        if(!room)return reply({ok:false,error:"Sala no encontrada."});
        if(room.hostId!==socket.id)
            return reply({ok:false,error:"Solo el anfitrión puede preparar una nueva partida."});
        if(!room.finished)
            return reply({ok:false,error:"La partida todavía no ha terminado."});

        room.started=false;
        room.finished=false;
        room.gartic=null;
        room.meme=null;
        room.stop=null;
        room.impostor=null;
        room.slither=null;
        room.potato=null;room.jokes=null;room.flymoon=null;room.clintyParty=null;room.chess=null;room.fighters=null;room.parchis=null;room.doble=null;
        room.winner=null;
        room.turnIndex=0;
        room.deadline=null;
        room.guessed=[];
        room.roundDone=[];
        room.rankings=[];
        room.rewards={};
        room.round=0;
        room.assignments={};
        // Conserva los personajes para que ¿Quién es Quién? pueda reiniciarse sin volver a cargarlos.
        room.lastMessage="¡Nueva partida preparada! El anfitrión ya puede empezar.";

        reply({ok:true});
        sendStates(room);
    });

    socket.on("gartic:setTimers",({writeSeconds,drawSeconds},cb)=>{
      const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};
      if(!room||room.mode!=="gartic"||room.hostId!==socket.id)return reply({ok:false,error:"Solo el anfitrión puede configurar los tiempos."});
      room.garticWriteSeconds=Math.max(15,Math.min(900,Number(writeSeconds)||120));
      room.garticDrawSeconds=Math.max(15,Math.min(900,Number(drawSeconds)||60));
      reply({ok:true});sendStates(room);
    });
    socket.on("torres:config",({limit}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="torres"||room.hostId!==socket.id||room.started)return reply({ok:false,error:"Solo el anfitrión puede configurar Torres antes de empezar."});room.torresConfig={limit:Math.max(1,Math.min(10,Math.floor(Number(limit)||5)))};sendStates(room);reply({ok:true});});
    socket.on("torres:setCategory",({category}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="torres"||room.started)return reply({ok:false,error:"No se puede cambiar ahora."});const value=String(category||"").trim().slice(0,40);if(value.length<2)return reply({ok:false,error:"Escribe una categoría válida."});room.torresSetup=room.torresSetup||{};room.torresSetup[socket.id]=value;sendStates(room);reply({ok:true});});
    socket.on("torres:ask",({targetId,word}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.torres;const clean=String(word||"").trim().replace(/\s+/g," ").slice(0,60);if(!room?.started||room.mode!=="torres"||!g||g.phase!=="play")return reply({ok:false,error:"La partida no está activa."});if(g.turnId!==socket.id||g.pending)return reply({ok:false,error:"No es tu turno."});if(!room.players.some(p=>p.id===targetId)||targetId===socket.id)return reply({ok:false,error:"Elige a otro jugador."});if(!clean)return reply({ok:false,error:"Escribe una palabra."});if((g.towers[targetId]?.words||[]).length>=g.limit)return reply({ok:false,error:"Esa torre ya está llena."});g.pending={from:socket.id,to:targetId,word:clean};room.lastMessage=`${room.players.find(p=>p.id===socket.id)?.name||"Un jugador"} ha propuesto una palabra para una torre.`;sendStates(room);reply({ok:true});});
    socket.on("torres:respond",({accept}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.torres;if(!room?.started||room.mode!=="torres"||!g?.pending||g.pending.to!==socket.id)return reply({ok:false,error:"No tienes una propuesta pendiente."});const pending=g.pending;if(accept){const tower=g.towers[socket.id];if(tower.words.length>=g.limit)return reply({ok:false,error:"Tu torre ya está llena."});tower.words.push(pending.word);room.lastMessage=`${room.players.find(p=>p.id===socket.id)?.name||"El jugador"} ha aceptado una palabra.`;}else room.lastMessage=`${room.players.find(p=>p.id===socket.id)?.name||"El jugador"} ha rechazado la propuesta.`;g.pending=null;const at=room.players.findIndex(p=>p.id===pending.from);g.turnId=room.players[(at+1)%room.players.length].id;if(room.players.every(p=>(g.towers[p.id]?.words||[]).length>=g.limit)){g.phase="finished";room.started=false;room.finished=true;room.lastMessage="🏆 ¡Todas las torres están llenas!";}sendStates(room);reply({ok:true});});


    socket.on("clinty:config",({diceCount,mode,minigamesCount,friendQuestions,friendSeconds}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="clinty_party"||room.hostId!==socket.id||room.started)return reply({ok:false,error:"Solo el anfitrión puede configurar Clinty Party antes de empezar."});room.clintyPartyConfig={diceCount:Math.max(1,Math.min(3,Math.floor(Number(diceCount)||1))),mode:mode==="minigames"?"minigames":mode==="friendship"?"friendship":"board",minigamesCount:Math.max(1,Math.min(15,Math.floor(Number(minigamesCount)||5))),friendQuestions:Math.max(1,Math.min(15,Math.floor(Number(friendQuestions)||5))),friendSeconds:Math.max(8,Math.min(45,Number(friendSeconds)||15))};sendStates(room);reply({ok:true});});
    socket.on("clinty:friend:answer",({choice}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.clintyParty,f=g?.friendship;if(!room?.started||room.mode!=="clinty_party"||g.mode!=="friendship"||!f||!['subject','guess'].includes(f.phase))return reply({ok:false,error:"Ahora no se puede responder."});if(!Number.isInteger(Number(choice))||Number(choice)<0||Number(choice)>1)return reply({ok:false,error:"Respuesta no válida."});if(f.answers[socket.id]!==undefined)return reply({ok:false,error:"Ya has respondido."});if(f.phase==="subject"&&socket.id!==f.subjectId)return reply({ok:false,error:"Solo el jugador señalado puede responder ahora."});if(f.phase==="guess"&&socket.id===f.subjectId)return reply({ok:false,error:"El jugador señalado no puede adivinar su propia respuesta."});f.answers[socket.id]=Number(choice);if(f.phase==="subject"){f.correctChoice=Number(choice);f.phase="guess";g.phase="friend_guess";f.answers={};f.deadline=Date.now()+g.config.friendSeconds*1000;room.lastMessage=`💗 ¡Ahora todos intentan adivinar la respuesta de ${room.players.find(p=>p.id===f.subjectId)?.name||"su compañero"}!`;sendStates(room);reply({ok:true});return;}const eligible=room.players.filter(p=>p.id!==f.subjectId);if(eligible.every(p=>f.answers[p.id]!==undefined)){for(const p of eligible){const good=f.answers[p.id]===f.correctChoice;f.matrix[f.subjectId]=f.matrix[f.subjectId]||{};f.matrix[f.subjectId][p.id]=Math.max(0,Math.min(100,(f.matrix[f.subjectId][p.id]||50)+(good?10:-10)));f.scores[p.id]=f.scores[p.id]||{};f.scores[p.id][f.subjectId]=(f.scores[p.id][f.subjectId]||0)+(good?1:0);}f.questionIndex++;f.subjectIndex=(f.subjectIndex+1)%room.players.length;if(f.questionIndex>=f.totalQuestions){finishFriendship(room);}else{startFriendQuestion(room);} }else sendStates(room);reply({ok:true});});
    socket.on("clinty:ring:move",({direction}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const m=room?.clintyParty?.minigame;if(!room?.started||room.mode!=="clinty_party"||room.clintyParty.phase!=="challenge"||m?.type!=="ring"||Date.now()>m.deadline)return reply({ok:false,error:"El ring ha terminado."});const p=m.ring?.[socket.id];if(!p?.alive)return reply({ok:false,error:"Ya estás fuera del ring."});const delta={up:[0,-5],down:[0,5],left:[-5,0],right:[5,0]}[direction];if(!delta)return reply({ok:false,error:"Movimiento no válido."});p.x+=delta[0];p.y+=delta[1];if(p.x<0||p.x>100||p.y<0||p.y>100){p.alive=false;reply({ok:true,eliminated:true});sendStates(room);if(Object.values(m.ring).filter(x=>x.alive).length<=1)resolveClintyPartyMinigame(room);return;}for(const [id,other] of Object.entries(m.ring)){if(id===socket.id||!other.alive)continue;const dx=other.x-p.x,dy=other.y-p.y;if(Math.hypot(dx,dy)<13){other.x=Math.max(-8,Math.min(108,other.x+Math.sign(dx||1)*13));other.y=Math.max(-8,Math.min(108,other.y+Math.sign(dy||1)*13));if(other.x<0||other.x>100||other.y<0||other.y>100){other.alive=false;m.scores[socket.id]=(m.scores[socket.id]||0)+5;}}}if(p.x<0||p.x>100||p.y<0||p.y>100)p.alive=false;reply({ok:true});sendStates(room);if(Object.values(m.ring).filter(x=>x.alive).length<=1)resolveClintyPartyMinigame(room);});
         socket.on("clinty:roll",({},cb)=>{
        const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.clintyParty;
        if(!room?.started||room.mode!=="clinty_party"||!g||g.mode!=="board"||g.phase!=="turn"||g.turnId!==socket.id)return reply({ok:false,error:"No es tu turno para tirar los dados."});
        const dice=Array.from({length:g.config.diceCount},()=>1+Math.floor(Math.random()*6));const total=dice.reduce((a,b)=>a+b,0);
        g.lastRoll={playerId:socket.id,dice,total};g.positions[socket.id]=Math.min(63,(g.positions[socket.id]||0)+total);const position=g.positions[socket.id];
        if(position>=63){room.lastMessage=`🏆 ¡${room.players.find(p=>p.id===socket.id)?.name||"Un jugador"} ha llegado a la meta!`;finishClintyParty(room);reply({ok:true,dice,total});return;}
        const forkTiles=[13,26,39,52];
        if(forkTiles.includes(position)){g.phase="fork";g.pendingFork={playerId:socket.id,position};room.lastMessage="🔀 ¡Bifurcación! Tira el dado de ruta para saber si vas por la izquierda o por la derecha.";sendStates(room);reply({ok:true,dice,total,fork:true});return;}
        const tiles={3:"gift",4:"boost",6:"bonus",8:"trap",10:"shield",11:"minigame",13:"fork",15:"lucky",17:"attack",19:"minigame",21:"boost",23:"gift",24:"swap",26:"fork",28:"minigame",30:"minigame",32:"bonus",34:"trap",36:"steal",37:"lucky",39:"fork",41:"shield",43:"minigame",45:"lucky",47:"boost",49:"attack",52:"fork",54:"gift",55:"attack",57:"minigame",58:"trap",60:"boost",61:"minigame",62:"bonus"};
        const tile=tiles[position];const playerName=room.players.find(p=>p.id===socket.id)?.name||"Tu ficha";
        if(tile==="boost"){g.positions[socket.id]=Math.min(63,position+4);room.lastMessage=`⭐ ¡Impulso! ${playerName} avanza 4 casillas.`;}
        else if(tile==="trap"){if(g.shields?.[socket.id]){delete g.shields[socket.id];room.lastMessage=`🛡️ ¡El escudo protege a ${playerName} de la trampa!`;}else{g.positions[socket.id]=Math.max(0,position-4);room.lastMessage=`🕳️ ¡Trampa! ${playerName} retrocede 4 casillas.`;}}
        else if(tile==="attack") {const target=room.players.filter(p=>p.id!==socket.id).sort((a,b)=>(g.positions[b.id]||0)-(g.positions[a.id]||0))[0];if(target){g.positions[target.id]=Math.max(0,(g.positions[target.id]||0)-4);room.lastMessage=`💥 ¡Ataque! ${target.name} retrocede 4 casillas.`;}else room.lastMessage="💥 No hay otro jugador al que atacar.";}
        else if(tile==="swap"){const target=room.players.filter(p=>p.id!==socket.id).sort((a,b)=>(g.positions[b.id]||0)-(g.positions[a.id]||0))[0];if(target){const old=g.positions[socket.id]||0;g.positions[socket.id]=g.positions[target.id]||0;g.positions[target.id]=old;room.lastMessage=`🌀 ¡Intercambio de posiciones con ${target.name}!`;}else room.lastMessage="🌀 ¡Casilla de intercambio!";}
        else if(tile==="steal"){const target=room.players.filter(p=>p.id!==socket.id).sort((a,b)=>(g.positions[b.id]||0)-(g.positions[a.id]||0))[0];if(target){const stolen=Math.min(3,g.positions[target.id]||0);g.positions[target.id]-=stolen;g.positions[socket.id]=Math.min(63,(g.positions[socket.id]||0)+stolen);room.lastMessage=`🦝 ¡${playerName} roba ${stolen} casillas a ${target.name}!`;}else room.lastMessage="🦝 ¡No hay nadie a quien robar!";}
         else if(tile==="gift"){g.positions[socket.id]=Math.min(63,(g.positions[socket.id]||0)+2);room.lastMessage=`🎁 ¡Regalo sorpresa! ${playerName} avanza 2 casillas.`;}
         else if(tile==="bonus"){g.positions[socket.id]=Math.min(63,(g.positions[socket.id]||0)+3);room.lastMessage=`🎉 ¡Bonus! ${playerName} avanza 3 casillas.`;}
         else if(tile==="shield"){room.lastMessage=`🛡️ ¡Escudo! ${playerName} queda protegido de la próxima trampa.`;g.shields=g.shields||{};g.shields[socket.id]=true;}
         else if(tile==="lucky"){const roll=1+Math.floor(Math.random()*6);g.positions[socket.id]=Math.min(63,(g.positions[socket.id]||0)+roll);room.lastMessage=`🍀 ¡Suerte! ${playerName} avanza ${roll} casillas extra.`;}
         else if(tile==="fork"){g.phase="fork";g.pendingFork={playerId:socket.id,position};room.lastMessage="🔀 ¡Bifurcación! Elige al azar una de las dos rutas para continuar.";sendStates(room);reply({ok:true,dice,total,fork:true});return;}
        else if(tile==="minigame"){g.lastTurnId=socket.id;const type=CLINTY_PARTY_GAMES[Math.floor(Math.random()*CLINTY_PARTY_GAMES.length)].id;startClintyPartyMinigame(room,type);reply({ok:true,dice,total,minigame:true});return;}
        if(g.positions[socket.id]>=63){finishClintyParty(room);reply({ok:true,dice,total});return;}
        const at=g.order.indexOf(socket.id);g.turnIndex=(at+1)%g.order.length;g.turnId=g.order[g.turnIndex];room.lastMessage+=(tile?" ":"")+`Siguiente turno: ${room.players.find(p=>p.id===g.turnId)?.name||"jugador"}.`;sendStates(room);reply({ok:true,dice,total});
     });
     socket.on("clinty:fork",({},cb)=>{
        const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.clintyParty;
        if(!room?.started||room.mode!=="clinty_party"||!g||g.mode!=="board"||g.phase!=="fork"||g.pendingFork?.playerId!==socket.id)return reply({ok:false,error:"No tienes una bifurcación pendiente."});
        const direction=Math.random()<.5?"left":"right";const at=g.pendingFork.position;g.lastBranch={playerId:socket.id,position:at,direction};g.routes=g.routes||{};g.routes[socket.id]=direction;g.pendingFork=null;
        if(direction==="left"){g.positions[socket.id]=Math.min(63,(g.positions[socket.id]||0)+3);room.lastMessage="⬅️ ¡El dado ha señalado la izquierda! Has encontrado un atajo y avanzas 3 casillas.";}
        else{g.positions[socket.id]=Math.min(63,(g.positions[socket.id]||0)+1);room.lastMessage="➡️ ¡El dado ha señalado la derecha! Has entrado en la ruta de desafío.";g.lastTurnId=socket.id;const type=CLINTY_PARTY_GAMES[Math.floor(Math.random()*CLINTY_PARTY_GAMES.length)].id;startClintyPartyMinigame(room,type);reply({ok:true,direction,position:g.positions[socket.id],minigame:true});return;}
        if(g.positions[socket.id]>=63){finishClintyParty(room);reply({ok:true,direction,position:g.positions[socket.id]});return;}
        const atOrder=g.order.indexOf(socket.id);g.turnIndex=(atOrder+1)%g.order.length;g.turnId=g.order[g.turnIndex];g.phase="turn";room.lastMessage+=` Siguiente turno: ${room.players.find(p=>p.id===g.turnId)?.name||"jugador"}.`;sendStates(room);reply({ok:true,direction,position:g.positions[socket.id]});
     });socket.on("clinty:vote",({game}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.clintyParty;if(!room?.started||room.mode!=="clinty_party"||!g||g.mode!=="minigames"||g.phase!=="vote")return reply({ok:false,error:"Ahora no se está votando un minijuego."});if(!CLINTY_PARTY_GAMES.some(x=>x.id===game))return reply({ok:false,error:"Ese minijuego no existe."});if(g.votes[socket.id])return reply({ok:false,error:"Ya has votado esta ronda."});g.votes[socket.id]=game;if(Object.keys(g.votes).length>=room.players.length){const tally=Object.fromEntries(CLINTY_PARTY_GAMES.map(x=>[x.id,0]));Object.values(g.votes).forEach(id=>tally[id]++);const high=Math.max(...Object.values(tally));const choices=shuffle(Object.keys(tally).filter(id=>tally[id]===high));startClintyPartyMinigame(room,choices[0]);}else sendStates(room);reply({ok:true});});
    socket.on("clinty:tap",({},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.clintyParty,m=g?.minigame;if(!room?.started||room.mode!=="clinty_party"||!g||g.phase!=="challenge"||m?.type!=="reflejos"||Date.now()>m.deadline)return reply({ok:false,error:"El reto de reflejos ha terminado."});const now=Date.now();if(now-(m.lastTap[socket.id]||0)<75)return reply({ok:false,error:"Espera un instante entre pulsaciones."});m.lastTap[socket.id]=now;m.scores[socket.id]=(m.scores[socket.id]||0)+1;reply({ok:true,score:m.scores[socket.id]});if(m.scores[socket.id]%4===0)sendStates(room);});
    socket.on("clinty:submit",({answer}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.clintyParty,m=g?.minigame;if(!room?.started||room.mode!=="clinty_party"||!g||g.phase!=="challenge"||!m||!['trivia','memoria','emoji','math','palabra'].includes(m.type))return reply({ok:false,error:"No hay una respuesta que enviar ahora."});if(m.submitted[socket.id])return reply({ok:false,error:"Ya has enviado tu respuesta."});let score=0;if(["trivia","emoji","math"].includes(m.type)){const choice=Number(answer);if(!Number.isInteger(choice)||choice<0||choice>=m.options.length)return reply({ok:false,error:"Elige una respuesta válida."});score=choice===m.answer?10:0;}else{const value=String(answer||"").trim().toLocaleUpperCase("es").normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/\s+/g,"");if(!value)return reply({ok:false,error:"Escribe la respuesta."});score=value===m.pattern?10:0;}m.scores[socket.id]=score;m.submitted[socket.id]=true;reply({ok:true,score});if(Object.keys(m.submitted).length>=room.players.length)resolveClintyPartyMinigame(room);else sendStates(room);});

    socket.on("stop:config",({categories,seconds,totalRounds}={},cb)=>{
      const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};
      if(!room||room.mode!=="stop"||room.hostId!==socket.id||room.started)return reply({ok:false,error:"Solo el creador puede configurar Stop antes de empezar."});
      const clean=[...new Set((Array.isArray(categories)?categories:[]).map(x=>String(x).trim().slice(0,40)).filter(Boolean))].slice(0,30);
      if(clean.length<1)return reply({ok:false,error:"Añade al menos una categoría."});
      room.stopConfig={categories:clean,seconds:Math.max(20,Math.min(300,Number(seconds)||90)),totalRounds:Math.max(1,Math.min(20,Number(totalRounds)||3))};
      room.lastMessage="Configuración de Stop guardada.";sendStates(room);reply({ok:true});
    });
    socket.on("stop:answer",({category,word}={},cb)=>{
      const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.stop;
      if(!room||!room.started||room.mode!=="stop"||!g||g.phase!=="write"||g.locked)return reply({ok:false,error:"La ronda está cerrada."});
      if(!g.categories.includes(category))return reply({ok:false,error:"Categoría no válida."});
      const value=String(word||"").trim().slice(0,60);if(!value)return reply({ok:false,error:"Escribe una palabra."});
      if(value[0].toLocaleUpperCase("es")!==g.letter)return reply({ok:false,error:`La palabra debe empezar por ${g.letter}.`});
      g.answers[socket.id]=g.answers[socket.id]||{};g.answers[socket.id][category]=value;sendStates(room);reply({ok:true});
    });
    socket.on("stop:press",cb=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.stop;if(!room||!room.started||room.mode!=="stop"||!g||g.phase!=="write")return reply({ok:false,error:"No se puede pulsar STOP ahora."});const count=Object.keys(g.answers?.[socket.id]||{}).length;if(count<g.categories.length)return reply({ok:false,error:"Completa todas las categorías antes de pulsar STOP."});beginStopReview(room,room.players.find(p=>p.id===socket.id)?.name);reply({ok:true});});
    socket.on("stop:vote",({vote}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.stop;if(!room||!room.started||!g||g.phase!=="review")return reply({ok:false,error:"No hay palabras para validar."});if(![-1,1].includes(Number(vote)))return reply({ok:false,error:"Voto no válido."});g.votes[socket.id]=g.votes[socket.id]||{};if(g.votes[socket.id][g.reviewIndex]!==undefined)return reply({ok:false,error:"Ya has validado esta palabra."});g.votes[socket.id][g.reviewIndex]=Number(vote);if(Object.keys(g.votes).filter(id=>g.votes[id][g.reviewIndex]!==undefined).length>=room.players.length)advanceStopReview(room);else sendStates(room);reply({ok:true});});

    socket.on("escribillo:config",({words,drawSeconds,clueCount,totalRounds}={},cb)=>{
      const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};
      if(!room||room.mode!=="escribillo"||room.hostId!==socket.id)return reply({ok:false,error:"Solo el creador puede configurar Escribillo."});
      if(room.started)return reply({ok:false,error:"La partida ya ha empezado."});
      const list=String(words||"").split(",").map(w=>w.trim().slice(0,32)).filter(Boolean);
      if(list.length<5)return reply({ok:false,error:"Escribe al menos 5 palabras separadas por comas."});
      room.escribilloConfig={words:[...new Set(list)],drawSeconds:Math.max(30,Math.min(180,Number(drawSeconds)||75)),clueCount:Math.max(0,Math.min(10,Number(clueCount)||0)),totalRounds:Math.max(1,Math.min(20,Number(totalRounds)||3))};
      reply({ok:true});sendStates(room);
    });

    socket.on("escribillo:choose",({word}={},cb)=>{
      const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const e=room?.escribillo;
      if(!room||!room.started||room.mode!=="escribillo"||!e||e.phase!=="choose"||e.drawerId!==socket.id)return reply({ok:false,error:"No puedes elegir ahora."});
      if(!e.options.includes(String(word||"")))return reply({ok:false,error:"Palabra no válida."});
      e.word=String(word);e.phase="draw";e.deadline=Date.now()+e.drawSeconds*1000;e.drawing="";e.guessed=[];e.attempts=[];e.votes={};e.hints=[];e.bonusAwarded=false;
      const letters=e.word.split("").map((c,i)=>c===" "?null:i).filter(x=>x!==null);shuffle(letters);const n=Math.min(e.clueCount,letters.length);
      for(let i=0;i<n;i++)e.hints.push({index:letters[i],at:Date.now()+Math.floor((i+1)*e.drawSeconds*1000/(n+1))});
      sendStates(room);reply({ok:true});
    });
    socket.on("escribillo:stroke",({from,to,style}={},cb)=>{
      const room=rooms.get(socket.data.room);const e=room?.escribillo;
      if(!room||!room.started||room.mode!=="escribillo"||!e||e.phase!=="draw"||e.drawerId!==socket.id)return;
      const pointOk=p=>p&&Number.isFinite(Number(p.x))&&Number.isFinite(Number(p.y))&&Math.abs(Number(p.x))<=700&&Math.abs(Number(p.y))<=420;
      if(!pointOk(from)||!pointOk(to))return;
      const safe={from:{x:Number(from.x),y:Number(from.y)},to:{x:Number(to.x),y:Number(to.y)},style:{color:/^#[0-9a-f]{6}$/i.test(style?.color||"")?style.color:"#222222",size:Math.max(1,Math.min(45,Number(style?.size)||6)),opacity:Math.max(0.05,Math.min(1,Number(style?.opacity)||1))}};
      socket.to(room.code).emit("escribillo:stroke",safe);
    });
    socket.on("escribillo:canvasSync",({image}={},cb)=>{
      const room=rooms.get(socket.data.room);const e=room?.escribillo;
      if(!room||!room.started||room.mode!=="escribillo"||!e||e.phase!=="draw"||e.drawerId!==socket.id)return;
      if(typeof image!=="string"||image.length>1500000)return;
      e.drawing=image;socket.to(room.code).emit("escribillo:canvasSync",{image});
    });
    socket.on("escribillo:drawing",({image}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const e=room?.escribillo;if(!e||e.phase!=="draw"||e.drawerId!==socket.id)return reply({ok:false,error:"No puedes enviar el dibujo."});if(typeof image!=="string"||image.length>2500000)return reply({ok:false,error:"Dibujo no válido."});e.drawing=image;sendStates(room);reply({ok:true});});
    socket.on("escribillo:guess",({guess}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const e=room?.escribillo;if(!e||e.phase!=="draw"||e.drawerId===socket.id)return reply({ok:false,error:"No puedes adivinar ahora."});if(e.guessed.some(x=>x.playerId===socket.id))return reply({ok:false,error:"Ya has acertado."});const clean=String(guess||"").trim().slice(0,80);if(!clean)return reply({ok:false,error:"Escribe un intento."});const correct=escribilloAnswersMatch(clean,e.word);e.attempts=e.attempts||[];e.attempts.push({playerId:socket.id,guess:clean,correct,time:Date.now()});if(!correct){sendStates(room);return reply({ok:false,error:"No es correcto. ¡Sigue intentando!"});}const elapsed=Math.max(0,e.drawSeconds*1000-(e.deadline-Date.now()));const points=Math.max(10,100-Math.floor(elapsed/1000)*2);e.guessed.push({playerId:socket.id,time:elapsed});e.scores[socket.id]=(e.scores[socket.id]||0)+points;if(!e.bonusAwarded){e.scores[e.drawerId]=(e.scores[e.drawerId]||0)+1;e.bonusAwarded=true;}if(e.guessed.length>=room.players.length-1){e.phase="vote";e.deadline=Date.now()+15000;}sendStates(room);reply({ok:true,points});});
    socket.on("escribillo:vote",({vote}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const e=room?.escribillo;if(!e||e.phase!=="vote"||e.drawerId===socket.id)return reply({ok:false,error:"No puedes votar ahora."});if(Object.prototype.hasOwnProperty.call(e.votes||{},socket.id))return reply({ok:false,error:"Ya has votado."});const v=Number(vote);if(![-1,0,1].includes(v))return reply({ok:false,error:"Voto no válido."});e.votes[socket.id]=v;e.scores[e.drawerId]=(e.scores[e.drawerId]||0)+v;if(Object.keys(e.votes).length>=room.players.length-1)advanceEscribillo(room);sendStates(room);reply({ok:true});});

    socket.on("meme:config",({cookSeconds,voteSeconds,totalRounds,mediaMode}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="meme"||room.hostId!==socket.id)return reply({ok:false,error:"Solo el anfitrión puede configurar Make It Meme."});if(room.started)return reply({ok:false,error:"La partida ya ha empezado."});if(!["both","image","draw"].includes(mediaMode))return reply({ok:false,error:"Modo de contenido no válido."});room.memeConfig={cookSeconds:Math.max(20,Math.min(300,Number(cookSeconds)||90)),voteSeconds:Math.max(10,Math.min(90,Number(voteSeconds)||20)),totalRounds:Math.max(1,Math.min(10,Number(totalRounds)||3)),mediaMode};sendStates(room);reply({ok:true});});
    socket.on("meme:submit",({image,caption}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.meme;if(!room?.started||room.mode!=="meme"||!g||g.phase!=="cook")return reply({ok:false,error:"Ahora no se pueden enviar memes."});if(g.submissions[socket.id])return reply({ok:false,error:"Ya has enviado tu meme."});const text=String(caption||"").trim().slice(0,180);const img=typeof image==="string"?image:"";if(!text)return reply({ok:false,error:"Escribe una frase para el meme."});if(g.config.mediaMode!=="draw"&&(!img||img.length>2500000))return reply({ok:false,error:"Añade una imagen o un dibujo válido."});if(g.config.mediaMode==="draw"&&!img)return reply({ok:false,error:"Dibuja tu meme antes de enviarlo."});g.submissions[socket.id]={id:socket.id,playerName:room.players.find(p=>p.id===socket.id)?.name||"Jugador",image:img,caption:text};if(Object.keys(g.submissions).length>=room.players.length)beginMemeReveal(room);else sendStates(room);reply({ok:true});});
    socket.on("meme:vote",({vote}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.meme;const item=g?.items?.[g.currentIndex];if(!room?.started||room.mode!=="meme"||!g||g.phase!=="vote"||!item)return reply({ok:false,error:"No hay meme para votar."});if(!room.players.some(p=>p.id===socket.id))return reply({ok:false,error:"No formas parte de esta sala."});if(Object.prototype.hasOwnProperty.call(g.votes||{},socket.id))return reply({ok:false,error:"Ya has votado este meme."});if(!["god","meh","trash"].includes(vote))return reply({ok:false,error:"Voto no válido."});g.votes=g.votes||{};g.votes[socket.id]=vote;const eligibleCount=room.players.length;if(Object.keys(g.votes).length>=eligibleCount)advanceMeme(room);else sendStates(room);reply({ok:true});});
    socket.on("pet:name",({name}={},cb)=>{const profile=getProfile(socket.data.profileId);const reply=typeof cb==="function"?cb:()=>{};if(!profile)return reply({ok:false,error:"Perfil no disponible."});if(!profile.equipped?.pet)return reply({ok:false,error:"Equipa una mascota primero."});const clean=String(name||"").trim().slice(0,20);if(!clean)return reply({ok:false,error:"Escribe un nombre."});profile.petName=clean;saveDatabase();reply({ok:true,profile:profilePayload(profile)});});
    socket.on("pizza:reward",({orderId}={},cb)=>{const profile=getProfile(socket.data.profileId);const reply=typeof cb==="function"?cb:()=>{};if(!profile)return reply({ok:false,error:"Perfil no disponible."});socket.data.pizzaClaims=socket.data.pizzaClaims||{};const now=Date.now();if(now-(socket.data.lastPizzaReward||0)<2500)return reply({ok:false,error:"Espera un momento antes de entregar otra pizza."});if(!orderId||socket.data.pizzaClaims[orderId])return reply({ok:false,error:"Esta pizza ya se ha entregado."});socket.data.pizzaClaims[orderId]=true;socket.data.lastPizzaReward=now;const reward=12+Math.floor(Math.random()*9);profile.coins+=reward;saveDatabase();reply({ok:true,reward,profile:profilePayload(profile)});});

    socket.on("impostor:config",({impostors,talkSeconds,voteSeconds,hint,category}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="impostor"||room.hostId!==socket.id)return reply({ok:false,error:"Solo el anfitrión puede configurar Impostor."});if(room.started)return reply({ok:false,error:"La partida ya ha empezado."});const n=Math.max(1,Math.min(3,Number(impostors)||1));if(n>=room.players.length)return reply({ok:false,error:"Tiene que quedar al menos un civil."});let cat=String(category||"Todas");if(cat==="Palabras")cat="Todas";if(cat!=="Todas"&&!IMPOSTOR_CATEGORIES[cat])return reply({ok:false,error:"Categoría no válida."});room.impostorConfig={impostors:n,talkSeconds:Math.max(20,Math.min(300,Number(talkSeconds)||90)),voteSeconds:Math.max(10,Math.min(120,Number(voteSeconds)||30)),hint:!!hint,category:cat};sendStates(room);reply({ok:true});});

    socket.on("slither:move",({dx,dy}= {},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.slither;const me=g?.snakes?.[socket.id];if(!room?.started||room.mode!=="slither"||!me?.alive)return reply({ok:false});dx=Math.max(-1,Math.min(1,Number(dx)||0));dy=Math.max(-1,Math.min(1,Number(dy)||0));if(dx&&dy)return reply({ok:false});if(!dx&&!dy)return reply({ok:true});if(dx===-me.dir.x&&dy===-me.dir.y)return reply({ok:false});me.dir={x:dx,y:dy};reply({ok:true});});
    socket.on("impostor:chat",({message}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.impostor;if(!room?.started||room.mode!=="impostor"||!g||g.phase!=="talk")return reply({ok:false,error:"El chat solo está disponible durante la charla."});if(!g.alive.includes(socket.id))return reply({ok:false,error:"Ya no estás en la partida."});const clean=String(message||"").trim().slice(0,200);if(!clean)return reply({ok:false,error:"Escribe un mensaje."});g.chat=g.chat||[];g.chat.push({playerId:socket.id,name:g.names[socket.id],message:clean,at:Date.now()});if(g.chat.length>100)g.chat=g.chat.slice(-100);sendStates(room);reply({ok:true});});

    socket.on("impostor:vote",({targetId,abstain=false}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.impostor;if(!room?.started||room.mode!=="impostor"||!g||g.phase!=="vote")return reply({ok:false,error:"Ahora no es momento de votar."});if(!g.alive.includes(socket.id))return reply({ok:false,error:"Ya no estás en la partida."});if(Object.prototype.hasOwnProperty.call(g.votes||{},socket.id))return reply({ok:false,error:"Ya has votado."});if(abstain){g.votes[socket.id]=null;}else{if(!g.alive.includes(targetId)||targetId===socket.id)return reply({ok:false,error:"Elige a otro jugador que siga en partida o abstente."});g.votes[socket.id]=targetId;}if(g.alive.every(id=>Object.prototype.hasOwnProperty.call(g.votes,id)))resolveImpostorVote(room);else sendStates(room);reply({ok:true});});

    socket.on("impostor:guess",({word}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.impostor;if(!room?.started||room.mode!=="impostor"||!g||g.phase!=="talk"||g.roles[socket.id]!=="impostor"||!g.alive.includes(socket.id))return reply({ok:false,error:"Solo puedes intentar adivinar durante la charla."});g.guessesUsed=g.guessesUsed||{};if(g.guessesUsed[socket.id])return reply({ok:false,error:"Ya has usado tu intento esta ronda. Espera a que termine la votación."});const attempt=String(word||"").trim().slice(0,80);if(!attempt)return reply({ok:false,error:"Escribe una palabra."});g.guessesUsed[socket.id]=true;if(normalizeImpostorWord(attempt)===normalizeImpostorWord(g.word)){finishImpostor(room,"impostores",`¡El impostor ${g.names[socket.id]} ha descubierto la palabra ${g.word}! ¡Ganan los impostores!`);reply({ok:true,correct:true});}else{room.lastMessage="";sendStates(room);reply({ok:false,error:"No es esa palabra. Has gastado tu único intento de esta ronda; espera hasta después de la votación."});} });

    socket.on("potato:config",({category,turnSeconds}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="potato"||room.hostId!==socket.id||room.started)return reply({ok:false,error:"Solo el anfitrión puede configurar La Patata antes de empezar."});const clean=String(category||"").trim().slice(0,80);if(!clean)return reply({ok:false,error:"Escribe una categoría."});room.potatoConfig={category:clean,turnSeconds:Math.max(5,Math.min(30,Number(turnSeconds)||10))};sendStates(room);reply({ok:true});});
    socket.on("jokes:config",({writeSeconds,voteSeconds,rounds}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="jokes"||room.hostId!==socket.id||room.started)return reply({ok:false,error:"Solo el anfitrión puede configurar la partida."});room.jokesConfig={writeSeconds:Math.max(15,Math.min(180,Number(writeSeconds)||60)),voteSeconds:Math.max(5,Math.min(60,Number(voteSeconds)||15)),rounds:Math.max(1,Math.min(10,Math.floor(Number(rounds)||3)))};sendStates(room);reply({ok:true});});
    function finishPotatoTurn(room){const g=room.potato;g.completedTurns=(g.completedTurns||0)+1;if(g.completedTurns>=room.players.length*3){g.phase="podium";g.deadline=null;room.started=false;room.finished=true;room.rankings=room.players.map(p=>({playerId:p.id,name:p.name,score:g.scores[p.id]||0})).sort((a,b)=>b.score-a.score);room.lastMessage="¡Se acabó La Patata! Este es el podio.";sendStates(room);return;}nextPotatoTurn(room);}
    function nextPotatoTurn(room){const g=room.potato;g.turnIndex=(g.turnIndex+1)%room.players.length;g.turnPlayerId=room.players[g.turnIndex].id;g.phase="answer";g.currentPlayerId=null;g.currentWord="";g.votes={};g.turnNumber++;g.turnSeconds=Math.max(3,g.baseSeconds-g.turnNumber);g.deadline=Date.now()+g.turnSeconds*1000;room.lastMessage=`La patata pasa a ${room.players[g.turnIndex].name}. ¡${g.turnSeconds} segundos!`;sendStates(room);}
    socket.on("potato:word",({word}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.potato;if(!room?.started||room.mode!=="potato"||!g||g.phase!=="answer"||g.turnPlayerId!==socket.id)return reply({ok:false,error:"No tienes la patata ahora."});const clean=String(word||"").trim().replace(/\s+/g," ").slice(0,60);if(!clean)return reply({ok:false,error:"Escribe una palabra."});const key=clean.normalize("NFD").replace(/[\u0300-\u036f]/g,"").toLocaleLowerCase("es");if((g.usedWords||[]).includes(key))return reply({ok:false,error:"¡Esa palabra ya se ha dicho! No se pueden repetir palabras."});g.usedWords=g.usedWords||[];g.usedWords.push(key);g.currentWord=clean;g.currentPlayerId=socket.id;g.phase="review";g.votes={};g.deadline=Date.now()+Math.max(8,g.turnSeconds)*1000;room.lastMessage=`${room.players.find(p=>p.id===socket.id)?.name} ha dicho: ${clean}. ¿Es válida? ¡Votad SÍ o NO!`;sendStates(room);reply({ok:true});});
    socket.on("potato:vote",({vote}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.potato;if(!room?.started||room.mode!=="potato"||!g||g.phase!=="review")return reply({ok:false,error:"Ahora no se puede votar."});if(g.votes[socket.id]!==undefined)return reply({ok:false,error:"Ya has votado."});if(vote!=="yes"&&vote!=="no")return reply({ok:false,error:"Voto no válido."});g.votes[socket.id]=vote;const eligible=room.players.length,yes=Object.values(g.votes).filter(v=>v==="yes").length,no=Object.values(g.votes).filter(v=>v==="no").length;room.lastMessage=`Votos: SÍ ${yes} · NO ${no} · ${Object.keys(g.votes).length}/${eligible}`;if(Object.keys(g.votes).length>=eligible){if(yes>no){g.scores[g.currentPlayerId]=(g.scores[g.currentPlayerId]||0)+1;room.lastMessage=`¡Palabra válida! ${g.currentWord} suma 1 punto.`;finishPotatoTurn(room);}else{g.invalidations[g.currentPlayerId]=(g.invalidations[g.currentPlayerId]||0)+1;g.phase="answer";g.votes={};g.currentWord="";g.currentPlayerId=null;g.deadline=Date.now()+g.turnSeconds*1000;room.lastMessage="¡Palabra no válida! La patata sigue con el mismo jugador. Di otra palabra.";sendStates(room);}}else sendStates(room);reply({ok:true});});
    socket.on("jokes:submit",({text}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.jokes;if(!room?.started||room.mode!=="jokes"||!g||g.phase!=="write")return reply({ok:false,error:"Ya no se pueden enviar chistes."});const clean=String(text||"").trim().slice(0,400);if(clean.length<2)return reply({ok:false,error:"Escribe un chiste."});if(g.submissions[socket.id])return reply({ok:false,error:"Ya has enviado tu chiste."});g.submissions[socket.id]={id:socket.id,name:room.players.find(p=>p.id===socket.id)?.name||"Jugador",text:clean};if(Object.keys(g.submissions).length>=room.players.length)beginJokesVote(room);else sendStates(room);reply({ok:true});});
    function beginJokesVote(room){const g=room.jokes;g.items=shuffle(Object.values(g.submissions));g.currentIndex=0;g.phase="vote";g.votes={};g.deadline=Date.now()+g.config.voteSeconds*1000;room.lastMessage="¡Empieza el escenario! Votad XDLOL o ESCORIA.";sendStates(room);}
    function advanceJokes(room){const g=room.jokes;g.currentIndex++;g.votes={};if(g.currentIndex>=g.items.length){if(g.round<g.config.rounds){g.round++;g.phase="write";g.submissions={};g.items=[];g.currentIndex=0;g.deadline=Date.now()+g.config.writeSeconds*1000;room.lastMessage=`¡Ronda ${g.round}/${g.config.rounds}! Escribid un nuevo chiste.`;}else{g.phase="podium";g.deadline=null;room.finished=true;room.started=false;room.rankings=room.players.map(p=>({playerId:p.id,name:p.name,score:g.scores[p.id]||0})).sort((a,b)=>b.score-a.score);room.lastMessage="¡Se acabó el escenario de chistes! Este es el podio.";}}else{g.deadline=Date.now()+g.config.voteSeconds*1000;room.lastMessage=`Votad el chiste ${g.currentIndex+1}/${g.items.length}.`;}sendStates(room);}
    socket.on("jokes:vote",({vote}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.jokes,item=g?.items?.[g.currentIndex];if(!room?.started||room.mode!=="jokes"||!g||g.phase!=="vote"||!item)return reply({ok:false,error:"No hay chiste para votar."});if(item.id===socket.id)return reply({ok:false,error:"No puedes votar tu propio chiste."});if(Object.prototype.hasOwnProperty.call(g.votes,socket.id))return reply({ok:false,error:"Ya has votado."});const v=Number(vote);if(![-1,1].includes(v))return reply({ok:false,error:"Voto no válido."});g.votes[socket.id]=v;g.scores[item.id]=(g.scores[item.id]||0)+v;const eligible=room.players.length-1;if(Object.keys(g.votes).length>=eligible)advanceJokes(room);else sendStates(room);reply({ok:true});});

    socket.on("flymoon:config",({writeSeconds,rounds}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="flymoon"||room.hostId!==socket.id||room.started)return reply({ok:false,error:"Solo el anfitrión puede configurar Fly me to the moon antes de empezar."});room.flymoonConfig={writeSeconds:Math.max(10,Math.min(180,Number(writeSeconds)||45)),rounds:Math.max(1,Math.min(20,Number(rounds)||5))};sendStates(room);reply({ok:true});});
    socket.on("flymoon:submit",({answer}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};const g=room?.flymoon;if(!room?.started||room.mode!=="flymoon"||!g||g.phase!=="write")return reply({ok:false,error:"No se puede responder ahora."});const clean=String(answer||"").trim().replace(/\s+/g," ").slice(0,80);if(!clean)return reply({ok:false,error:"Escribe una respuesta."});if(g.answers[socket.id])return reply({ok:false,error:"Ya has enviado tu respuesta."});g.answers[socket.id]=clean;if(Object.keys(g.answers).length>=room.players.length)resolveFlyMoon(room);else sendStates(room);reply({ok:true});});
    function resolveFlyMoon(room){const g=room.flymoon;if(!g||g.phase!=="write")return;g.phase="reveal";g.deadline=Date.now()+6500;g.revealItems=room.players.map(p=>{const answer=g.answers[p.id]||"(Sin respuesta)";const key=flyNorm(answer),list=FLY_MOON_CATEGORIES[g.category]||[];let index=list.findIndex(x=>flyNorm(x)===key);if(index<0){const unique=new Set(Object.values(g.answers).map(flyNorm));index=unique.size===1?0:Math.min(6,Math.max(0,unique.size-1));}const points=(index+1)*10;if(g.answers[p.id])g.scores[p.id]=(g.scores[p.id]||0)+points;return{playerId:p.id,name:p.name,answer,points:g.answers[p.id]?points:0};});room.lastMessage=`🚀 ¡Respuestas de ${g.category}! Cuanto más de nicho, más puntos.`;sendStates(room);}
    function nextFlyMoonRound(room){const g=room.flymoon;if(g.round>=g.config.rounds){g.phase="podium";g.deadline=null;room.started=false;room.finished=true;room.rankings=room.players.map(p=>({playerId:p.id,name:p.name,score:g.scores[p.id]||0})).sort((a,b)=>b.score-a.score);room.lastMessage="🏆 ¡Fin de Fly me to the moon!";}else{g.round++;g.phase="write";g.category=Object.keys(FLY_MOON_CATEGORIES)[Math.floor(Math.random()*Object.keys(FLY_MOON_CATEGORIES).length)];g.answers={};g.revealItems=[];g.deadline=Date.now()+g.config.writeSeconds*1000;room.lastMessage=`Ronda ${g.round}/${g.config.rounds}: ${g.category}. ¡A pensar!`;}sendStates(room);}

    socket.on("game:start",cb=>{
        const room=rooms.get(socket.data.room);

        if(!room)return cb({ok:false,error:"Sala no encontrada."});

        if(room.hostId!==socket.id)
            return cb({ok:false,error:"Solo el anfitrión puede empezar."});

        if(room.started)
            return cb({ok:false,error:"La partida ya está en marcha."});
        if(room.finished)
            return cb({ok:false,error:"El anfitrión debe preparar una nueva partida primero."});

        if(room.players.length<2)
            return cb({ok:false,error:"Necesitáis al menos 2 jugadores."});

        if(room.mode==="chess"){if(room.players.length!==2)return cb({ok:false,error:"El ajedrez necesita exactamente 2 jugadores."});room.chess={board:[["br","bn","bb","bq","bk","bb","bn","br"],["bp","bp","bp","bp","bp","bp","bp","bp"],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],[null,null,null,null,null,null,null,null],["wp","wp","wp","wp","wp","wp","wp","wp"],["wr","wn","wb","wq","wk","wb","wn","wr"]],turn:0,turnId:room.players[0].id,color:"w",finished:false,status:"Turno de blancas.",moves:0};room.started=true;room.finished=false;room.lastMessage="♟️ ¡Comienza la partida de ajedrez!";cb({ok:true});sendStates(room);return;}
        if(room.mode==="clinty_fighters"){const allowed=["clinty","peter","sans","jotaro","peashooter","stick"];room.fighters={players:room.players.map((p,i)=>({id:p.id,name:p.name,character:allowed.includes(p.fighterCharacter)?p.fighterCharacter:"clinty",x:220+i*440,y:365,hp:100,face:i? -1:1,star:false,shield:false})),status:"¡Luchad! Mueveos, saltad y atacad."};room.started=true;room.finished=false;room.lastMessage="🥊 ¡Clinty Fighters comienza!";cb({ok:true});sendStates(room);return;}
        if(room.mode==="parchis"){if(room.players.length<2||room.players.length>4)return cb({ok:false,error:"Parchís necesita entre 2 y 4 jugadores."});const ids=shuffle(room.players.map(p=>p.id));room.parchis={phase:"roll",turnId:ids[0],lastRoll:null,legalMoves:[],players:ids.map((id,seat)=>({id,seat,pieces:[-1,-1,-1,-1]})),ranking:[]};room.started=true;room.finished=false;room.lastMessage=`🎲 ¡Parchís comienza con ${room.players.length} jugadores! Saca un 5 para salir de casa.`;cb({ok:true});sendStates(room);return;}
        if(room.mode==="doble"){if(room.players.length<2||room.players.length>8)return cb({ok:false,error:"Doble necesita entre 2 y 8 jugadores."});const deck=makeDobbleDeck();const hands={};for(const p of room.players)hands[p.id]=[deck.pop()];room.doble={phase:"play",turnId:room.players[0].id,hands,deck,ranking:[]};room.started=true;room.finished=false;room.lastMessage="👀 ¡Doble: Para ti! Encuentra el símbolo repetido entre tu carta y la de otro jugador.";cb({ok:true});sendStates(room);return;}
        if(room.mode==="uno"){if(room.uno&&room.uno.phase==="play")return cb({ok:false,error:"Esta partida de UNO ya está inicializada."});const ids=shuffle(room.players.map(p=>p.id));const deck=makeUnoDeck();const hands=Object.fromEntries(ids.map(id=>[id,[]]));for(let r=0;r<7;r++){for(const id of ids){const card=deck.pop();if(card)hands[id].push(card);}}if(ids.some(id=>hands[id].length!==7))return cb({ok:false,error:"No se pudo repartir la mano inicial de UNO."});let first=deck.pop();while(first&&(first.color==="wild"||["skip","reverse","draw2"].includes(first.value))){deck.unshift(first);first=deck.pop();}room.uno={phase:"play",players:ids,hands,deck,discard:[first],color:first.color,direction:1,turnIndex:0,calledUno:{},pendingDraw:0,pendingTargetId:null,winner:null};room.started=true;room.finished=false;room.lastMessage="🃏 ¡UNO empieza! Juega una carta del mismo color o número.";cb({ok:true});sendStates(room);return;}
        if(room.mode==="clinty_party"){const cfg=room.clintyPartyConfig||{diceCount:1,mode:"board",minigamesCount:5};const order=shuffle(room.players.map(p=>p.id));const mode=cfg.mode==="minigames"?"minigames":cfg.mode==="friendship"?"friendship":"board";room.started=true;room.finished=false;room.winner=null;room.rankings=[];room.clintyParty={mode,config:{diceCount:Math.max(1,Math.min(3,Number(cfg.diceCount)||1)),minigamesCount:Math.max(1,Math.min(15,Number(cfg.minigamesCount)||5)),friendQuestions:Math.max(1,Math.min(15,Number(cfg.friendQuestions)||5)),friendSeconds:Math.max(8,Math.min(45,Number(cfg.friendSeconds)||15))},phase:mode==="minigames"?"vote":mode==="friendship"?"friend_answer":"turn",order,turnIndex:0,turnId:order[0],lastTurnId:null,positions:Object.fromEntries(room.players.map(p=>[p.id,0])),routes:Object.fromEntries(room.players.map(p=>[p.id,null])),totalScores:Object.fromEntries(room.players.map(p=>[p.id,0])),round:1,votes:{},minigame:null,results:[],lastRoll:null,deadline:null,friendship:mode==="friendship"?{questionIndex:0,totalQuestions:Math.max(1,Math.min(15,Number(cfg.friendQuestions)||5))*room.players.length,subjectIndex:0,subjectId:order[0],phase:"subject",scores:{},matrix:{},answers:{},deadline:Date.now()+(Number(cfg.friendSeconds)||15)*1000}:null};room.lastMessage=mode==="board"?`🎲 ¡Clinty Party empieza! ${room.players.find(p=>p.id===order[0])?.name||"El primer jugador"} comienza.`:mode==="friendship"?`💗 ¡Empieza Test de Amistad! ${room.players.find(p=>p.id===order[0])?.name||"Un jugador"} responde primero.`:`🎮 ¡Clinty Party: modo solo minijuegos! Votad el primer reto.`;cb({ok:true});if(mode==="friendship")startFriendQuestion(room);else sendStates(room);return;}

        if(room.mode==="potato"){const cfg=room.potatoConfig||{category:"Animales",turnSeconds:10};room.started=true;room.finished=false;room.round=1;room.potato={phase:"answer",category:cfg.category||"Animales",baseSeconds:Math.max(5,Number(cfg.turnSeconds)||10),turnSeconds:Math.max(5,Number(cfg.turnSeconds)||10),turnIndex:0,turnPlayerId:room.players[0].id,currentPlayerId:null,currentWord:"",turnNumber:0,completedTurns:0,eliminated:[],votes:{},usedWords:[],scores:Object.fromEntries(room.players.map(p=>[p.id,0])),invalidations:{},deadline:Date.now()+(Number(cfg.turnSeconds)||10)*1000};room.lastMessage=`Categoría: ${room.potato.category}. ¡${room.players[0].name} tiene la patata!`;cb({ok:true});sendStates(room);return;}
        if(room.mode==="flymoon"){const cfg=room.flymoonConfig||{writeSeconds:45,rounds:5};const categories=Object.keys(FLY_MOON_CATEGORIES);room.started=true;room.finished=false;room.round=1;room.flymoon={phase:"write",round:1,config:{writeSeconds:Math.max(10,Math.min(180,Number(cfg.writeSeconds)||45)),rounds:Math.max(1,Math.min(20,Number(cfg.rounds)||5))},category:categories[Math.floor(Math.random()*categories.length)],answers:{},revealItems:[],scores:Object.fromEntries(room.players.map(p=>[p.id,0])),deadline:Date.now()+Math.max(10,Number(cfg.writeSeconds)||45)*1000};room.lastMessage=`🚀 Fly me to the moon: ${room.flymoon.category}. ¡La respuesta más de nicho gana más puntos!`;cb({ok:true});sendStates(room);return;}
        if(room.mode==="jokes"){const cfg=room.jokesConfig||{writeSeconds:60,voteSeconds:15,rounds:3};room.started=true;room.finished=false;room.jokes={phase:"write",round:1,config:{writeSeconds:Math.max(15,Math.min(180,Number(cfg.writeSeconds)||60)),voteSeconds:Math.max(5,Math.min(60,Number(cfg.voteSeconds)||15)),rounds:Math.max(1,Math.min(10,Math.floor(Number(cfg.rounds)||3)))},submissions:{},items:[],currentIndex:0,votes:{},scores:Object.fromEntries(room.players.map(p=>[p.id,0])),deadline:Date.now()+(Number(cfg.writeSeconds)||60)*1000};room.lastMessage="¡Escribid vuestro mejor chiste antes de que acabe el tiempo!";cb({ok:true});sendStates(room);return;}

        if(room.mode==="slither"){
            if(room.players.length<2)return cb({ok:false,error:"Slither necesita al menos 2 jugadores."});
            const snakes={};room.players.forEach((p,i)=>{const x=180+(i%4)*260,y=180+Math.floor(i/4)*220;snakes[p.id]={id:p.id,name:p.name,alive:true,score:0,body:[{x,y},{x:x-18,y},{x:x-36,y}],dir:{x:1,y:0},x,y};});
            room.slither={snakes,food:Array.from({length:160},()=>({x:Math.random()*1800+100,y:Math.random()*1400+100}))};room.started=true;room.finished=false;room.winner=null;room.lastMessage="¡Slither ha comenzado! Come bolitas y evita las cabezas y colas.";cb({ok:true});sendStates(room);return;
        }

        if(room.mode==="impostor"){
            const cfg=room.impostorConfig||{impostors:1,talkSeconds:90,voteSeconds:30,hint:false,category:"Todas"};
            if(room.players.length<3)return cb({ok:false,error:"Impostor necesita al menos 3 jugadores."});
            const max=Math.min(3,room.players.length-1),count=Math.max(1,Math.min(max,Number(cfg.impostors)||1));
            const safeCategory=cfg.category==="Palabras"||!IMPOSTOR_CATEGORIES[cfg.category]?"Todas":cfg.category;const categories=safeCategory==="Todas"?Object.keys(IMPOSTOR_CATEGORIES):[safeCategory];
            const category=categories[Math.floor(Math.random()*categories.length)];const words=IMPOSTOR_CATEGORIES[category];const word=words[Math.floor(Math.random()*words.length)];
            // Reparto equilibrado: prioriza a quienes menos veces han sido impostor
            // durante la vida de esta sala. Entre los empatados, elige al azar.
            room.impostorHistory=room.impostorHistory||{};
            const playerIds=room.players.map(p=>p.id);
            for(const id of playerIds){
                const previous=Number(room.impostorHistory[id]||0);
                room.impostorHistory[id]=Number.isFinite(previous)&&previous>=0?previous:0;
            }
            const sortedByHistory=shuffle([...playerIds]).sort((a,b)=>
                room.impostorHistory[a]-room.impostorHistory[b]
            );
            const chosenImpostors=sortedByHistory.slice(0,count);
            const roles={};
            for(const id of playerIds) roles[id]=chosenImpostors.includes(id)?"impostor":"civil";
            for(const id of chosenImpostors) room.impostorHistory[id]++;
            room.started=true;room.finished=false;room.winner=null;room.round=1;room.deadline=null;
            room.impostor={phase:"talk",round:1,word,category,roles,players:room.players.map(p=>({id:p.id,name:p.name})),names:Object.fromEntries(room.players.map(p=>[p.id,p.name])),alive:room.players.map(p=>p.id),votes:{},guessesUsed:{},chat:[],eliminated:null,result:null,config:{impostors:count,talkSeconds:Math.max(20,Math.min(300,Number(cfg.talkSeconds)||90)),voteSeconds:Math.max(10,Math.min(120,Number(cfg.voteSeconds)||30)),hint:!!cfg.hint},deadline:Date.now()+Math.max(20,Math.min(300,Number(cfg.talkSeconds)||90))*1000};
            room.lastMessage="¡Impostor ha comenzado! Haced preguntas para descubrir quién no conoce la palabra.";cb({ok:true});sendStates(room);return;
        }

        if(room.mode==="torres"){const limit=Math.max(1,Math.min(10,Number(room.torresConfig?.limit)||5));room.torresSetup=room.torresSetup||{};if(room.players.some(p=>!String(room.torresSetup[p.id]||"").trim()))return cb({ok:false,error:"Cada jugador debe elegir una categoría para asignársela a otro jugador."});const recipients=shuffle(room.players.map(p=>p.id));const categoryAssignments={};room.players.forEach((p,index)=>{let recipient=recipients[index];if(recipient===p.id&&room.players.length>1){const swap=(index+1)%recipients.length;[recipients[index],recipients[swap]]=[recipients[swap],recipients[index]];recipient=recipients[index];}categoryAssignments[recipient]=room.torresSetup[p.id];});room.started=true;room.finished=false;room.torres={phase:"play",limit,turnId:room.players[0].id,pending:null,towers:Object.fromEntries(room.players.map(p=>[p.id,{category:categoryAssignments[p.id]||"Categoría sorpresa",words:[]}]))};room.lastMessage="🏰 ¡Torres ha comenzado! Las categorías que habéis elegido se han repartido al azar entre otros jugadores.";cb({ok:true});sendStates(room);return;}

        if(room.mode==="stop"){
            const cfg=room.stopConfig||{};if(!cfg.categories?.length)return cb({ok:false,error:"Configura al menos una categoría."});
            const allCategories=[...cfg.categories];const selectedCategories=shuffle([...allCategories]).slice(0,10);room.started=true;room.finished=false;room.round=1;room.stop={phase:"roulette",letter:"ABCDEFGHIJKLMNOPQRSTUVWXYZ"[Math.floor(Math.random()*26)],round:1,totalRounds:cfg.totalRounds||3,seconds:cfg.seconds||90,categories:selectedCategories,allCategories,categoryIndex:0,answers:{},votes:{},scores:Object.fromEntries(room.players.map(p=>[p.id,0])),reviewItems:[],reviewIndex:0,locked:false,deadline:Date.now()+4200};room.lastMessage="🎡 ¡Girando la ruleta de letras!";cb({ok:true});sendStates(room);return;
        }

        if(room.mode==="escribillo"){
            const cfg=room.escribilloConfig||{};if((cfg.words||[]).length<5)return cb({ok:false,error:"El anfitrión debe configurar al menos 5 palabras."});
            room.started=true;room.finished=false;room.round=1;room.escribillo={phase:"choose",round:1,totalRounds:cfg.totalRounds||3,drawSeconds:cfg.drawSeconds||75,clueCount:cfg.clueCount||3,words:cfg.words,drawerIndex:0,drawerId:room.players[0].id,options:shuffle([...cfg.words]).slice(0,5),word:"",drawing:"",guessed:[],attempts:[],votes:{},scores:Object.fromEntries(room.players.map(p=>[p.id,0])),hints:[],deadline:null};
            room.lastMessage="¡Escribillo empieza! El primer dibujante debe elegir una palabra.";cb({ok:true});sendStates(room);return;
        }

        if(room.mode==="meme"){
            const cfg=room.memeConfig||{cookSeconds:90,voteSeconds:20,totalRounds:3,mediaMode:"both"};
            room.started=true;room.finished=false;room.round=1;room.meme={phase:"cook",round:1,totalRounds:Math.max(1,Math.min(10,Number(cfg.totalRounds)||3)),config:{cookSeconds:Math.max(20,Math.min(300,Number(cfg.cookSeconds)||90)),voteSeconds:Math.max(10,Math.min(90,Number(cfg.voteSeconds)||20)),mediaMode:["both","image","draw"].includes(cfg.mediaMode)?cfg.mediaMode:"both"},submissions:{},items:[],currentIndex:0,votes:{},scores:Object.fromEntries(room.players.map(p=>[p.id,0])),deadline:Date.now()+Math.max(20,Math.min(300,Number(cfg.cookSeconds)||90))*1000};room.lastMessage="¡Make It Meme! Cread vuestro meme antes de que termine el tiempo.";cb({ok:true});sendStates(room);return;
        }

        if(room.mode==="gartic"){
            const result=startGarticSession(room);
            if(!result.ok)return cb(result);
            cb({ok:true});sendStates(room);return;
        }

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

    socket.on("gartic:submit",({value,image},cb)=>{
      const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};
      if(!room||room.mode!=="gartic"||!room.started||!room.gartic)return reply({ok:false,error:"No hay partida de Gartic activa."});
      const g=room.gartic,clean=String(value||"").trim().slice(0,240);
      if(g.phase==="prompts"){
        if(g.prompts.some(x=>x.playerId===socket.id))return reply({ok:false,error:"Ya has enviado tu frase."});
        if(!clean)return reply({ok:false,error:"Escribe una frase antes de enviar."});
        g.prompts.push({playerId:socket.id,playerName:room.players.find(p=>p.id===socket.id)?.name||"Jugador",text:clean});
        if(g.prompts.length===room.players.length){
          if(g.mode==="ice"){g.iceIndex=0;g.personalAlbums={};beginIceDrawing(room);}
          else{
            g.personalAlbums={};for(const prompt of g.prompts)g.personalAlbums[prompt.playerId]=[{phrase:prompt.text,authorName:prompt.playerName,entries:[]}];
            g.stage=1;g.assignments={};g.submissions={};
            room.players.forEach((player,index)=>{const target=room.players[(index+1)%room.players.length];const prompt=g.prompts.find(p=>p.playerId===target.id);if(prompt)g.assignments[player.id]=prompt;});
            if(g.mode==="fanfict"){
                g.phase="describe";
                g.deadline=Date.now()+g.writeSeconds*1000;
                g.lastMessage="📖 Fanfict: cada jugador continúa por escrito la historia que le ha tocado. ¡No hay dibujos!";
            }else{
                g.phase="draw";g.deadline=Date.now()+g.drawSeconds*1000;g.lastMessage="Ronda 1: dibuja la frase que te ha tocado.";
            }
          }
        }
        reply({ok:true});sendStates(room);return;
      }
      if(g.mode==="ice"&&g.phase==="draw"){
        if(g.drawings?.[socket.id])return reply({ok:false,error:"Ya has enviado tu dibujo."});
        if(!image||typeof image!=="string"||image.length>2500000)return reply({ok:false,error:"Dibujo no válido."});
        const prompt=icePromptForPlayer(room,socket.id);g.drawings=g.drawings||{};g.drawings[socket.id]={playerId:socket.id,playerName:room.players.find(p=>p.id===socket.id)?.name||"Jugador",image,phrase:prompt?.text||""};
        if(Object.keys(g.drawings).length===room.players.length)completeIceDrawing(room);else sendStates(room);
        reply({ok:true});return;
      }
      if(g.mode==="masterpiece"&&g.phase==="draw"){
        g.submissions=g.submissions||{};if(g.submissions[socket.id])return reply({ok:false,error:"Ya has enviado tu dibujo."});
        if(!image||typeof image!=="string"||image.length>2500000)return reply({ok:false,error:"Dibujo no válido."});
        g.submissions[socket.id]={playerId:socket.id,playerName:room.players.find(p=>p.id===socket.id)?.name||"Jugador",type:"draw",image};
        if(Object.keys(g.submissions).length===room.players.length){g.personalAlbums={};room.players.forEach(player=>{const d=g.submissions[player.id];g.personalAlbums[player.id]=[{phrase:"",authorName:player.name,entries:[{type:"draw",playerName:player.name,image:d?.image||""}]}];});finishGartic(room);}else sendStates(room);
        reply({ok:true});return;
      }
      if(g.phase==="draw"||g.phase==="describe"){
        g.submissions=g.submissions||{};if(g.submissions[socket.id])return reply({ok:false,error:"Ya has enviado tu respuesta."});
        const isDraw=g.phase==="draw";const content=isDraw?image:clean;
        if(isDraw&&(!image||typeof image!=="string"||image.length>2500000))return reply({ok:false,error:"Dibujo no válido."});
        if(!isDraw&&!clean)return reply({ok:false,error:"Escribe una descripción."});
        const assigned=g.assignments[socket.id];if(!assigned)return reply({ok:false,error:"No se encontró la frase de esta cadena."});
        g.submissions[socket.id]={playerId:socket.id,playerName:room.players.find(p=>p.id===socket.id)?.name||"Jugador",type:isDraw?"draw":"describe",image:isDraw?image:"",text:isDraw?"":clean};
        if(Object.keys(g.submissions).length===room.players.length){
          if(g.mode==="ice"){
            g.drawings=g.submissions;completeIceDrawing(room);
          }else if(g.mode==="masterpiece"){
            g.personalAlbums={};room.players.forEach(player=>{const d=g.submissions[player.id];g.personalAlbums[player.id]=[{phrase:"",authorName:player.name,entries:[{type:"draw",playerName:player.name,image:d?.image||""}]}];});finishGartic(room);
          }else{
            for(const player of room.players){const action=g.submissions[player.id],target=g.assignments[player.id],chain=g.personalAlbums[target.playerId]?.[0];if(chain&&action)chain.entries.push(action);}
            if(g.stage>=room.players.length){finishGartic(room);}else{
              g.stage++;g.assignments={};g.submissions={};room.players.forEach((player,index)=>{const target=room.players[(index+g.stage)%room.players.length];const prompt=g.prompts.find(p=>p.playerId===target.id);if(prompt)g.assignments[player.id]=prompt;});
              if(g.mode==="fanfict"){
                g.phase="describe";
                g.deadline=Date.now()+g.writeSeconds*1000;
                g.lastMessage=`📖 Fanfict · Capítulo ${g.stage}/${room.players.length}: continúa la historia que te ha tocado.`;
            }else{
                g.phase=g.stage%2===1?"draw":"describe";
                g.deadline=Date.now()+(g.phase==="draw"?g.drawSeconds:g.writeSeconds)*1000;
                g.lastMessage=g.phase==="draw"?`Ronda ${g.stage}: dibuja lo que han descrito.`:`Ronda ${g.stage}: describe el dibujo que te ha tocado.`;
            }
            sendStates(room);
            }
          }
        }else sendStates(room);
        reply({ok:true});return;
      }
      reply({ok:false,error:"Esta fase ya ha terminado."});
    });

    socket.on("gartic:selectAlbum",({playerId}={},cb)=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="gartic"||!room.gartic||room.gartic.phase!=="album")return reply({ok:false,error:"El álbum aún no está listo."});if(room.hostId!==socket.id)return reply({ok:false,error:"Solo el creador puede seleccionar el álbum."});if(!room.players.some(p=>p.id===playerId))return reply({ok:false,error:"Jugador no válido."});room.gartic.selectedAlbumId=playerId;sendStates(room);reply({ok:true});});
    socket.on("gartic:reveal",cb=>{const room=rooms.get(socket.data.room);const reply=typeof cb==="function"?cb:()=>{};if(!room||room.mode!=="gartic"||!room.gartic||room.gartic.phase!=="album")return reply({ok:false,error:"El álbum aún no está listo."});if(room.hostId!==socket.id)return reply({ok:false,error:"Solo el creador puede revelar el álbum."});const id=room.gartic.selectedAlbumId||room.players[0]?.id;room.gartic.revealCounts=room.gartic.revealCounts||{};const count=room.gartic.revealCounts[id]||0;const selectedAlbum=room.gartic.personalAlbums?.[id]||[];const maxReveals=selectedAlbum.length?(selectedAlbum[0].entries?.length||selectedAlbum[0].drawings?.length||0)+(selectedAlbum[0].phrase?1:0):0;if(count>=maxReveals)return reply({ok:false,error:"Ya se ha mostrado todo este álbum."});room.gartic.revealCounts[id]=count+1;sendStates(room);reply({ok:true});});

    socket.on("gartic:next",cb=>{
        const reply=typeof cb==="function"?cb:()=>{};
        reply({ok:false,error:"En Rompehielos las frases avanzan automáticamente cuando todos dibujan o termina el tiempo."});
    });

    socket.on("parchis:roll",({},cb)=>{const room=rooms.get(socket.data.room),reply=typeof cb==="function"?cb:()=>{};const g=room?.parchis;if(!room||!g||!room.started||g.phase!=="roll"||g.turnId!==socket.id)return reply({ok:false,error:"No es tu turno."});const dice=1+Math.floor(Math.random()*6);g.lastRoll=dice;const me=g.players.find(p=>p.id===socket.id);g.legalMoves=[];me.pieces.forEach((pos,k)=>{if(pos===-1){if(dice===5)g.legalMoves.push(k);}else if(pos<57&&pos+dice<=57)g.legalMoves.push(k);});if(!g.legalMoves.length){const at=g.players.findIndex(p=>p.id===socket.id);g.turnId=g.players[(at+1)%g.players.length].id;g.phase="roll";room.lastMessage=`🎲 ${room.players.find(p=>p.id===socket.id)?.name} ha sacado ${dice} y no puede mover. Turno de ${room.players.find(p=>p.id===g.turnId)?.name}.`;}else{g.phase="move";room.lastMessage=`🎲 ${room.players.find(p=>p.id===socket.id)?.name} ha sacado ${dice}. Elige una ficha.`;}reply({ok:true,dice});sendStates(room);});
    socket.on("parchis:move",({piece}={},cb)=>{const room=rooms.get(socket.data.room),reply=typeof cb==="function"?cb:()=>{};const g=room?.parchis;if(!room||!g||!room.started||g.phase!=="move"||g.turnId!==socket.id)return reply({ok:false,error:"No es tu turno."});const me=g.players.find(p=>p.id===socket.id),k=Number(piece);if(!Number.isInteger(k)||!g.legalMoves.includes(k))return reply({ok:false,error:"Esa ficha no puede moverse."});let pos=me.pieces[k];if(pos===-1)pos=0;else pos+=g.lastRoll;me.pieces[k]=pos;let captured=0;if(pos<52&&![0,8,13,21,26,34,39,47].includes(pos)){for(const other of g.players){if(other.id===me.id)continue;other.pieces=other.pieces.map(x=>{if(x>=0&&x<52&&(other.seat*13+x)%52===(me.seat*13+pos)%52){captured++;return -1;}return x;});}}const done=me.pieces.every(x=>x===57);if(done){g.phase="finished";g.ranking=g.players.map(p=>({id:p.id,name:p.name,finished:p.pieces.filter(x=>x===57).length,home:p.pieces.filter(x=>x===-1).length})).sort((a,b)=>b.finished-a.finished);room.started=false;room.finished=true;room.winner=me.id;room.rankings=g.ranking.map(p=>({playerId:p.id,name:p.name,score:p.finished}));room.lastMessage=`🏆 ¡${me.name} ha metido sus cuatro fichas en casa!`; }else{const extra=g.lastRoll===6||captured>0;g.phase="roll";if(!extra){const at=g.players.findIndex(p=>p.id===socket.id);g.turnId=g.players[(at+1)%g.players.length].id;}room.lastMessage=`${me.name} ha movido la ficha ${k+1}.${captured?` ¡Ha comido ${captured} ficha(s)!`:""}${extra?" Vuelve a tirar.":` Turno de ${room.players.find(p=>p.id===g.turnId)?.name}.`}`;}g.legalMoves=[];sendStates(room);reply({ok:true});});
    socket.on("doble:match",({targetId,symbol}={},cb)=>{const room=rooms.get(socket.data.room),reply=typeof cb==="function"?cb:()=>{};const g=room?.doble;if(!room||!g||!room.started||g.phase!=="play"||g.turnId!==socket.id)return reply({ok:false,error:"No es tu turno."});if(!room.players.some(p=>p.id===targetId&&p.id!==socket.id))return reply({ok:false,error:"Jugador no válido."});const own=g.hands[socket.id]||[],target=g.hands[targetId]||[],mine=own[own.length-1],theirs=target[target.length-1];if(!mine||!theirs||!mine.symbols.includes(symbol)||!theirs.symbols.includes(symbol))return reply({ok:false,error:"Ese símbolo no coincide en ambas cartas."});own.pop();target.push(mine);if(g.deck.length)own.push(g.deck.pop());const actor=room.players.find(p=>p.id===socket.id)?.name||"Jugador",victim=room.players.find(p=>p.id===targetId)?.name||"jugador";if(!g.deck.length){finishDobble(room);}else{const at=room.players.findIndex(p=>p.id===socket.id);g.turnId=room.players[(at+1)%room.players.length].id;room.lastMessage=`${actor} ha encontrado ${symbol} en la carta de ${victim}, le ha pasado su carta y ha robado otra. Turno de ${room.players.find(p=>p.id===g.turnId)?.name}.`;sendStates(room);}reply({ok:true});});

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
                advanceTurn(room,room.lastMessage);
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

        if(room.hostId===socket.id)
            room.hostId=room.players[0].id;

        room.started=false;
        room.finished=false;
        room.deadline=null;
        room.clintyParty=null;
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

setInterval(()=>{
    for(const room of rooms.values()) {
        if(room.started&&room.mode==="clinty_party"&&room.clintyParty){const g=room.clintyParty;if(g.phase==="challenge"&&g.minigame?.deadline&&Date.now()>=g.minigame.deadline)resolveClintyPartyMinigame(room);else if(g.mode==="friendship"&&g.friendship&&g.phase==="friend_answer"&&Date.now()>=g.friendship.deadline){g.friendship.correctChoice=0;g.friendship.phase="guess";g.phase="friend_guess";g.friendship.answers={};g.friendship.deadline=Date.now()+g.config.friendSeconds*1000;room.lastMessage="Se acabó el tiempo de respuesta; ahora toca adivinar.";sendStates(room);}else if(g.mode==="friendship"&&g.friendship&&g.phase==="friend_guess"&&Date.now()>=g.friendship.deadline){for(const p of room.players)if(p.id!==g.friendship.subjectId&&g.friendship.answers[p.id]===undefined)g.friendship.answers[p.id]=-1;for(const p of room.players)if(p.id!==g.friendship.subjectId){g.friendship.matrix[g.friendship.subjectId]=g.friendship.matrix[g.friendship.subjectId]||{};const good=g.friendship.answers[p.id]===g.friendship.correctChoice;g.friendship.matrix[g.friendship.subjectId][p.id]=Math.max(0,Math.min(100,(g.friendship.matrix[g.friendship.subjectId][p.id]??50)+(good?10:-10)));}g.friendship.questionIndex++;g.friendship.subjectIndex=(g.friendship.subjectIndex+1)%room.players.length;if(g.friendship.questionIndex>=g.friendship.totalQuestions)finishFriendship(room);else startFriendQuestion(room);}else if(g.phase==="results"&&g.deadline&&Date.now()>=g.deadline)advanceClintyPartyAfterResults(room);}
        else if(room.started&&room.mode==="potato"&&room.potato?.deadline&&Date.now()>=room.potato.deadline){const g=room.potato;if(g.phase==="answer"){const loser=g.turnPlayerId;g.scores[loser]=(g.scores[loser]||0)-1;room.lastMessage=`💥 ¡BOOM! ${room.players.find(p=>p.id===loser)?.name} se quedó sin tiempo y queda eliminado.`;if(eliminatePotatoPlayer(room,loser))nextPotatoTurn(room);}else if(g.phase==="review"){const yes=Object.values(g.votes||{}).filter(v=>v==="yes").length,no=Object.values(g.votes||{}).filter(v=>v==="no").length;if(yes>no){g.scores[g.currentPlayerId]=(g.scores[g.currentPlayerId]||0)+1;room.lastMessage="¡Se acabó la votación! La palabra se da por válida.";finishPotatoTurn(room);}else{g.invalidations[g.currentPlayerId]=(g.invalidations[g.currentPlayerId]||0)+1;g.phase="answer";g.votes={};g.currentWord="";g.currentPlayerId=null;g.deadline=Date.now()+g.turnSeconds*1000;room.lastMessage="Se acabó la votación: la palabra no ha sido validada. ¡Di otra!";sendStates(room);}}}
        else if(room.started&&room.mode==="jokes"&&room.jokes?.deadline&&Date.now()>=room.jokes.deadline){const g=room.jokes;if(g.phase==="write"){for(const p of room.players)if(!g.submissions[p.id])g.submissions[p.id]={id:p.id,name:p.name,text:"(No envió ningún chiste)"};beginJokesVote(room);}else if(g.phase==="vote")advanceJokes(room);}
        else if(room.started&&room.mode==="flymoon"&&room.flymoon?.deadline&&Date.now()>=room.flymoon.deadline){const g=room.flymoon;if(g.phase==="write"){g.phase="reveal";g.deadline=Date.now()+6500;g.revealItems=room.players.map(p=>{const answer=g.answers[p.id]||"(Sin respuesta)";const key=flyNorm(answer),list=FLY_MOON_CATEGORIES[g.category]||[];let index=list.findIndex(x=>flyNorm(x)===key);if(index<0){const unique=new Set(Object.values(g.answers).map(flyNorm));index=Math.min(6,Math.max(0,unique.size-1));}const points=(index+1)*10;if(g.answers[p.id])g.scores[p.id]=(g.scores[p.id]||0)+points;return{playerId:p.id,name:p.name,answer,points:g.answers[p.id]?points:0};});room.lastMessage=`🚀 ¡Respuestas de ${g.category}!`;sendStates(room);}else if(g.phase==="reveal"){if(g.round>=g.config.rounds){g.phase="podium";g.deadline=null;room.started=false;room.finished=true;room.rankings=room.players.map(p=>({playerId:p.id,name:p.name,score:g.scores[p.id]||0})).sort((a,b)=>b.score-a.score);room.lastMessage="🏆 ¡Fin de Fly me to the moon!";}else{g.round++;g.phase="write";g.category=Object.keys(FLY_MOON_CATEGORIES)[Math.floor(Math.random()*Object.keys(FLY_MOON_CATEGORIES).length)];g.answers={};g.revealItems=[];g.deadline=Date.now()+g.config.writeSeconds*1000;room.lastMessage=`Ronda ${g.round}/${g.config.rounds}: ${g.category}. ¡A pensar!`;}sendStates(room);}}
        else if(room.started&&room.mode==="slither"&&room.slither){
            const g=room.slither, speed=12, worldW=2000, worldH=1600;
            for(const snake of Object.values(g.snakes||{})){
                if(!snake.alive)continue;
                const head=snake.body[0], next={x:head.x+snake.dir.x*speed,y:head.y+snake.dir.y*speed};
                if(next.x<12||next.y<12||next.x>worldW-12||next.y>worldH-12){snake.alive=false;continue;}
                let hit=false;
                for(const other of Object.values(g.snakes)){
                    const body=other.body||[];
                    const start=other.id===snake.id?5:0;
                    for(let j=start;j<body.length;j++){if(Math.hypot(next.x-body[j].x,next.y-body[j].y)<13){hit=true;break;}}
                    if(hit)break;
                }
                if(hit){snake.alive=false;continue;}
                snake.body.unshift(next);
                const foodIndex=g.food.findIndex(f=>Math.hypot(next.x-f.x,next.y-f.y)<18);
                if(foodIndex>=0){snake.score=(snake.score||0)+1;g.food[foodIndex]={x:Math.random()*(worldW-100)+50,y:Math.random()*(worldH-100)+50};}
                else if(snake.body.length>3)snake.body.pop();
            }
            const alive=Object.values(g.snakes).filter(s=>s.alive);
            if(alive.length<=1){room.started=false;room.finished=true;room.winner=alive[0]?.id||null;room.lastMessage=alive.length?`🏆 ¡${alive[0].name} gana Slither!`:"¡Todos han chocado!"; }
            sendStates(room);
        }
        else if(room.started&&room.mode==="impostor"&&room.impostor?.deadline&&Date.now()>=room.impostor.deadline){if(room.impostor.phase==="talk")beginImpostorVote(room);else if(room.impostor.phase==="vote")resolveImpostorVote(room);}
        else if(room.started&&room.mode==="stop"&&room.stop?.phase==="roulette"&&room.stop.deadline&&Date.now()>=room.stop.deadline){const g=room.stop;g.phase="write";g.deadline=Date.now()+g.seconds*1000;room.lastMessage=`🎡 ¡Ha salido la letra ${g.letter}! Tenéis ${g.seconds} segundos.`;sendStates(room);}
        else if(room.started&&room.mode==="stop"&&room.stop?.phase==="write"&&room.stop.deadline&&Date.now()>=room.stop.deadline){beginStopReview(room,"el tiempo");}
        else if(room.started&&room.mode==="stop"&&room.stop?.phase==="review"&&room.stop.reviewIndex<(room.stop.reviewItems||[]).length){const g=room.stop;if(Date.now()-(g.reviewStartedAt||0)>20000){advanceStopReview(room);} }
        else if(room.started&&room.mode==="escribillo"&&room.escribillo?.deadline&&Date.now()>=room.escribillo.deadline){const e=room.escribillo;if(e.phase==="draw"){e.phase="vote";e.deadline=Date.now()+15000;room.lastMessage=`¡Tiempo! La palabra era ${e.word}. Votad el dibujo.`;}else if(e.phase==="vote"){advanceEscribillo(room);}sendStates(room);
        } else if(room.started&&room.mode==="meme"&&room.meme?.deadline&&Date.now()>=room.meme.deadline){if(room.meme.phase==="cook")beginMemeReveal(room);else if(room.meme.phase==="vote")advanceMeme(room);
        } else if(room.started&&room.mode==="gartic"&&room.gartic?.deadline&&Date.now()>=room.gartic.deadline+1500){
            const g=room.gartic;
            if(g.phase==="prompts"){
              if(g.mode==="ice"){
                if(g.prompts.length){g.iceIndex=0;g.personalAlbums={};beginIceDrawing(room);}
                else finishGartic(room);
              } else if(g.prompts.length>=2){
                for(const player of room.players)if(!g.prompts.some(p=>p.playerId===player.id))g.prompts.push({playerId:player.id,playerName:player.name,text:"(Sin frase)"});
                g.personalAlbums={};for(const prompt of g.prompts)g.personalAlbums[prompt.playerId]=[{phrase:prompt.text,authorName:prompt.playerName,entries:[]}];
                g.stage=1;g.assignments={};g.submissions={};room.players.forEach((player,index)=>{const target=room.players[(index+1)%room.players.length];const prompt=g.prompts.find(p=>p.playerId===target.id);if(prompt)g.assignments[player.id]=prompt;});
                g.phase="draw";g.deadline=Date.now()+g.drawSeconds*1000;g.lastMessage="Ronda 1: dibuja la frase que te ha tocado.";sendStates(room);
              } else finishGartic(room);
            } else if(g.phase==="draw"||g.phase==="describe"){
              if(g.mode==="ice") completeIceDrawing(room);
              else if(g.mode==="masterpiece"){
                g.personalAlbums={};room.players.forEach(player=>{const d=g.drawings[player.id];g.personalAlbums[player.id]=[{phrase:"",entries:[{type:"draw",playerName:player.name,image:d?.image||""}]}];});finishGartic(room);
              }else{
                g.submissions=g.submissions||{};for(const player of room.players)if(!g.submissions[player.id])g.submissions[player.id]={playerId:player.id,playerName:player.name,type:g.phase==="draw"?"draw":"describe",image:"",text:"(Sin respuesta)"};
                for(const player of room.players){const action=g.submissions[player.id],target=g.assignments[player.id],chain=target&&g.personalAlbums[target.playerId]?.[0];if(chain)chain.entries.push(action);}
                if(g.stage>=room.players.length)finishGartic(room);else{g.stage++;g.assignments={};g.submissions={};room.players.forEach((player,index)=>{const target=room.players[(index+g.stage)%room.players.length];const prompt=g.prompts.find(p=>p.playerId===target.id);if(prompt)g.assignments[player.id]=prompt;});g.phase=g.stage%2===1?"draw":"describe";g.deadline=Date.now()+(g.phase==="draw"?g.drawSeconds:g.writeSeconds)*1000;g.lastMessage=`Ronda ${g.stage}: ${g.phase==="draw"?"dibuja lo descrito":"describe el dibujo"}.`;sendStates(room);}
              }
            }
        } else if(room.started&&room.mode!=="gartic"&&room.deadline&&Date.now()>=room.deadline) {
            finishTurn(room,"¡Se acabó el minuto! Turno siguiente.");
        }
    }
},250);

server.listen(PORT,"0.0.0.0",()=>{
    console.log("Servidor iniciado en puerto "+PORT);
});
