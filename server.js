function advanceTurn(room,message) {
    if(!room || !room.started) return;

    const currentIndex=room.turnIndex;
    const current=room.players[currentIndex];

    if(current && !room.roundDone.includes(current.id)) {
        room.roundDone.push(current.id);
    }

    room.lastMessage=message || room.lastMessage;

    const remaining=room.players.filter(p=>!room.guessed.includes(p.id));

    if(remaining.length===0) {
        finishMatch(room);
        return;
    }

    for(let step=1;step<=room.players.length;step++) {
        const index=(currentIndex+step)%room.players.length;
        const player=room.players[index];

        if(player && !room.guessed.includes(player.id) &&
           !room.roundDone.includes(player.id)) {
            room.turnIndex=index;
            startTimer(room);
            sendStates(room);
            return;
        }
    }

    room.round++;
    room.roundDone=[];

    let nextIndex=-1;

    for(let step=1;step<=room.players.length;step++) {
        const index=(currentIndex+step)%room.players.length;

        if(!room.guessed.includes(room.players[index].id)) {
            nextIndex=index;
            break;
        }
    }

    if(nextIndex===-1) {
        finishMatch(room);
        return;
    }

    room.turnIndex=nextIndex;
    room.lastMessage="¡RONDA "+room.round+"! Los personajes siguen siendo los mismos.";
    startTimer(room);
    sendStates(room);
}

function finishTurn(room,message) {
    advanceTurn(room,message);
}
socket.on("room:giveCoins",({targetId,amount},cb)=>{
    const room=rooms.get(socket.data.room);

    if(!room)
        return cb({ok:false,error:"No estás en una sala."});

    if(room.hostId!==socket.id)
        return cb({
            ok:false,
            error:"Solo el creador de la sala puede dar Gastersitos."
        });

    const target=room.players.find(p=>p.id===targetId);

    if(!target)
        return cb({ok:false,error:"Ese jugador ya no está en la sala."});

    const coins=Math.floor(Number(amount));

    if(!Number.isFinite(coins)||coins<1||coins>10000)
        return cb({
            ok:false,
            error:"La cantidad debe estar entre 1 y 10.000."
        });

    const profile=getProfile(target.profileId);

    if(!profile)
        return cb({
            ok:false,
            error:"No se ha encontrado el perfil del jugador."
        });

    profile.coins+=coins;
    saveDatabase();

    const targetSocket=io.sockets.sockets.get(target.id);

    if(targetSocket) {
        targetSocket.emit("coins:gifted",{
            amount:coins,
            profile:profilePayload(profile),
            from:room.players.find(p=>p.id===socket.id)?.name||"Anfitrión"
        });
    }

    cb({
        ok:true,
        amount:coins,
        targetName:target.name
    });
});
if(room.guessed.length===room.players.length) {
    finishMatch(room);
} else {
    advanceTurn(room,room.lastMessage);
}
