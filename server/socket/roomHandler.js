import { joinedPlayersStatus } from "../utils/playerUtils.js";
import {
  room_create,
  enter_room,
  ready,
  remove_player,
} from "../services/roomService.js";

export function roomHandler(io, socket) {
  socket.on("create_room", (name) => {
    if (typeof name !== "string" || !name.trim()) {
      socket.emit("room_state", "invalidName");
      return;
    }
    let room = room_create(name.trim(), socket.id);
    socket.join(room.room_id);
    socket.emit("get_player_id", room.player_id);
    socket.emit("get_room_id", [room.room_id, room.players]);
  });

  socket.on("enteredRoomID", (input) => {
    if (!Array.isArray(input) || input.length < 2) {
      socket.emit("room_state", "invalidInput");
      return;
    }

    let enteredid = input[0];
    let name = input[1];
    if (typeof name !== "string" || !name.trim()) {
      socket.emit("room_state", "invalidName");
      return;
    }
    if (typeof enteredid !== "string" || !enteredid.trim()) {
      return;
    }

    let room = enter_room(enteredid.trim(), name.trim(), socket.id);
    if (room.error) {
      socket.emit("room_state", room.error);
    } else {
      socket.join(room.room_id);
      socket.emit("get_player_id", room.player_id);
      io.to(enteredid).emit("validOrNot", [room.joinedplayers, room.room_id]);
    }
  });

  socket.on("i_am_ready", (input) => {
    if (!Array.isArray(input) || input.length < 3) {
      socket.emit("room_state", "invalidInput");
      return;
    }

    let room_id = input[1];
    let ready_bool = input[0];
    let player_id = input[2];
    if (typeof ready_bool !== "boolean") {
      socket.emit("room_state", "invalidReadyValue");
      return;
    }

    let room = ready(ready_bool, room_id, player_id);
    if (room.error) {
      console.log(room.error);
      socket.emit("room_state", room.error);
      return;
    }

    io.to(room_id).emit("start_match", [room.joinedplayers, room.inMatch]);
  });

  socket.on("show_room_page", (room_id) => {
    let players = joinedPlayersStatus(room_id)[0];
    if (players.error) {
      socket.emit("room_state", players.error);
    }
    socket.emit("get_players", players);
  });
  socket.on("leave_room", (input) => {
    if (!Array.isArray(input) || input.length < 2) {
      socket.emit("room_state", "invalidInput");
      return;
    }
    let room_id = input[0];
    let player_id = input[1];
    let room = remove_player(room_id, player_id);
    socket.leave(room_id);
    if (room.error) {
      socket.emit("room_state", room.error);
      return;
    }

    io.to(room_id).emit("start_match", [room.remainingPlayers, room.inMatch]);
  });
}
