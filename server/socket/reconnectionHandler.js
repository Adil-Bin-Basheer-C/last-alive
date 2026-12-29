import rooms from "../state/rooms.js";
import { get_room_players_states } from "../services/gameService.js";
import { joinedPlayersStatus } from "../utils/playerUtils.js";
export function reconnectionHandler(socket){
  socket.on("reconnect", (player_id) => {
    let roomID = "";
    let players_list;
    let player;
    let start_match;
    let players_state;
    let state;
    let ready;
    search:
    for (let room_id in rooms) {
      for (let p_id in rooms[room_id]["players"]) {
        if (player_id === p_id) {
          roomID = room_id;
          socket.join(room_id);
          players_state = get_room_players_states(room_id);
          player = players_state[player_id];
          [players_list, start_match] = joinedPlayersStatus(room_id);
          rooms[room_id]["players"][player_id]["socket_id"] = socket.id;

          let name = player.name;

          ready = rooms[roomID]["players"][player_id].readyToMatch;

          let initialized = player.initialized;
          state = "";

          if (name) {
            if (start_match) {
              if (initialized) {
                state = "play_state";
              } else {
                state = "loading_state";
              }
            } else {
              state = "room_state";
            }
          } else {
            state = "home_state";
          }
          break search;
        }
      }
    }
    if (!roomID) return;
    let timeleft = Math.max(
      Math.ceil((rooms[roomID].lasttime?.end_time - Date.now()) / 1000),
      0,
    );
    if (state == "home_state") {
    } else if (state == "room_state") {
      socket.emit("room_restored", [roomID, players_list, ready, start_match]);
    } else if (state == "play_state" || state == "loading_state") {
      socket.emit("room_restored", [roomID, players_list, ready, start_match]);
      socket.emit("game_restored", [
        players_state,
        player.angle,
        player.posx,
        player.posy,
        player.becomeZombie,
        !player.initialized,
        timeleft,
      ]);
    }
  });
}