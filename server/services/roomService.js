//DONT DUPLICATE TABS
import rooms from "../state/rooms.js";
import {
  joinedPlayersStatus,
  initializePlayers,
} from "../utils/playerUtils.js";
import { randomUUID } from "node:crypto";
function random_room_id() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let room_id = "";

  for (let i = 0; i < 6; i++) {
    room_id = room_id + chars[Math.floor(Math.random() * chars.length)];
  }
  return room_id;
}

export function room_create(name, socket_id) {
  let room_id;
  do {
    room_id = random_room_id();
  } while (room_id in rooms);
  //room_id="ABCDEF"
  rooms[room_id] = {};
  rooms[room_id]["players"] = {};
  rooms[room_id]["inMatch"] = false;
  let player_id = randomUUID();
  initializePlayers(room_id, socket_id, name, player_id);
  let [joinedplayers, startmatch] = joinedPlayersStatus(room_id);

  return { room_id: room_id, players: joinedplayers, player_id: player_id };
}

export function enter_room(entered_id, name, socket_id) {
  if (!(entered_id in rooms)) {
    return { error: "invalidID" };
  } else {
    if (
      Object.values(rooms[entered_id]["players"]).some(
        (player) => player.socket_id === socket_id,
      )
    ) {
      return { error: "duplicate" };
    }
    if (rooms[entered_id]["inMatch"] == true) {
      return { error: "using" };
    } else {
      let player_id = randomUUID();
      initializePlayers(entered_id, socket_id, name, player_id);
      let [joinedplayers, startmatch] = joinedPlayersStatus(entered_id);
      return {
        room_id: entered_id,
        joinedplayers: joinedplayers,
        player_id: player_id,
      };
    }
  }
}

export function ready(ready_bool, room_id, player_id) {
  if (!rooms[room_id]) {
    return { error: "invalid_room" };
  }
  if (rooms[room_id].inMatch) {
    return { error: "match_started" };
  }
  if (!rooms[room_id].players[player_id]) {
    return { error: "invalid_player" };
  }

  rooms[room_id]["players"][player_id]["readyToMatch"] = ready_bool;
  rooms[room_id]["gameOver"] = false;
  rooms[room_id]["players"][player_id]["becomeZombie"] = false;
  let [joinedplayers, startmatch] = joinedPlayersStatus(room_id);

  if (startmatch && !rooms[room_id]["inMatch"]) {
    rooms[room_id]["inMatch"] = true;
    let pl = Object.keys(rooms[room_id]["players"]);
    if (pl.length > 1) {
      let k = pl[Math.floor(Math.random() * pl.length)];
      rooms[room_id]["players"][k]["becomeZombie"] = true;
    }
  } else {
    rooms[room_id]["inMatch"] = false;
  }

  return { joinedplayers: joinedplayers, inMatch: rooms[room_id]["inMatch"] };
}

export function remove_player(room_id, player_id) {
  if (!rooms[room_id]) {
    return { error: "invalid_room" };
  }
  if (!rooms[room_id].players[player_id]) {
    return { error: "invalid_player" };
  }
  delete rooms[room_id]["players"][player_id];
  if (Object.keys(rooms[room_id].players).length === 0) {
    delete rooms[room_id];
    return {
      remainingPlayers: [],
      inMatch: false,
    };
  }
  let [joinedplayers, startmatch] = joinedPlayersStatus(room_id);

  rooms[room_id]["inMatch"] = startmatch;

  return {
    remainingPlayers: joinedplayers,
    inMatch: rooms[room_id]["inMatch"],
  };
}
