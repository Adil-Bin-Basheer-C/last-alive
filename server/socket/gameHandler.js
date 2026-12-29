import rooms from "../state/rooms.js";

import {
  initialize,
  check_all_initialized,
  startGameLoop,
} from "../services/gameService.js";

export function gameHandler(io, socket) {
  socket.on("send_dim", (inputs) => {
    if (!Array.isArray(inputs) || inputs.length < 7) {
      socket.emit("room_state", "invalidInput");
      return;
    }
    let room_id = inputs[5];
    if (!socket.rooms.has(room_id)) {
      socket.emit("room_state", "notInRoom");
      return;
    }

    let playerstate = initialize(inputs);
    if (playerstate.error) {
      socket.emit("room_state", playerstate.error);
    }
    if (playerstate) {
      socket.emit("receive_player_state", playerstate);
    }

    let all_initialized = check_all_initialized(room_id);
    if (all_initialized) {
      io.to(room_id).emit("all_initialized", false);
    } else {
      io.to(room_id).emit("all_initialized", true);
    }

    if (all_initialized) {
      startGameLoop(room_id, (events) => {
        for (const event of events) {
          io.to(room_id).emit(event.event_name, event.data);
        }
      });
    }
  });

  socket.on("send_arrow", (inputs) => {
    if (!Array.isArray(inputs) || inputs.length < 3) {
      socket.emit("room_state", "invalidInput");
      return;
    }
    let room_id = inputs[1];
    if (!rooms[room_id]) {
      socket.emit("room_state", "invalid_room");
      return;
    }
    if (!socket.rooms.has(room_id)) {
      socket.emit("room_state", "notInRoom");
      return;
    }
    let player_id = inputs[2];
    if (!rooms[room_id]["players"][player_id]) {
      socket.emit("room_state", "invalid_player");
      return;
    }
    let arrow = inputs[0];
    const validArrows = ["rightKey", "leftKey", "upKey", "downKey"];
    if (!validArrows.includes(arrow)) {
      socket.emit("room_state", "invalid_arrow");
      return;
    }

    rooms[room_id]["players"][player_id]["arrow"] = arrow;
  });
}
