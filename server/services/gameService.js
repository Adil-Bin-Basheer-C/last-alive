//DONT DUPLICATE TABS
import rooms from "../state/rooms.js";
import {
  generateRandomPositionOfOther,
  willCollide,
  move,
  go,
  edgeMove,
} from "../game/movement.js";
import {
  centerX,
  centerY,
  widthOfCharecter,
  heightOfCharecter,
  speed
} from "../config/constants.js";
import { initializePlayers } from "../utils/playerUtils.js";
export function initialize(inputs) {
  let room_id = inputs[5];
  let player_id = inputs[6];
  if (!rooms[room_id]) {
    return { error: "invalid_room" };
  }
  if (!rooms[room_id]["players"][player_id]) {
    return { error: "invalid_player" };
  }
  if (rooms[room_id]["players"][player_id]["initialized"]) {
    return { error: "alreadyInitialized" };
  }
  let playerstate;
  map_initialize(room_id, player_id, inputs);
  player_pos_initialize(room_id, player_id);
  playerstate = get_room_players_states(room_id);
  rooms[room_id]["players"][player_id]["initialized"] = true;
  return playerstate;
}

function map_initialize(room_id, player_id, inputs) {
  if (rooms[room_id]["lasttime"]) {
    clearTimeout(rooms[room_id]["lasttime"].timer);
    rooms[room_id]["lasttime"] = null;
  }
  rooms[room_id]["players"][player_id]["boxes"] = inputs[0];
  rooms[room_id]["players"][player_id]["leftedge"] = inputs[1];
  rooms[room_id]["players"][player_id]["rightedge"] = inputs[2];
  rooms[room_id]["players"][player_id]["topedge"] = inputs[3];
  rooms[room_id]["players"][player_id]["bottomedge"] = inputs[4];
}
function player_pos_initialize(room_id, player_id) {
  let pos = generateRandomPositionOfOther(
    rooms[room_id]["players"][player_id]["boxes"],
  );
  rooms[room_id]["players"][player_id]["posx"] = pos.x;
  rooms[room_id]["players"][player_id]["posy"] = pos.y;
  rooms[room_id]["players"][player_id]["iposx"] = pos.x;
  rooms[room_id]["players"][player_id]["iposy"] = pos.y;
  rooms[room_id]["players"][player_id]["angle"] = 0;
  rooms[room_id]["players"][player_id]["arrow"] = "";
  rooms[room_id]["players"][player_id]["prevDir"] = "";

  if (
    !willCollide(
      20,
      0,
      centerX - rooms[room_id]["players"][player_id]["iposx"],
      centerY - rooms[room_id]["players"][player_id]["iposy"],
      rooms[room_id]["players"][player_id]["boxes"],
    )
  ) {
    let sign = Math.random() < 0.5 ? 1 : -1;
    rooms[room_id]["players"][player_id]["prevMotion"] = () => {
      move(
        speed * sign,
        0,
        player_id,
        room_id,
        rooms[room_id]["players"][player_id]["boxes"],
      );
    };
    rooms[room_id]["players"][player_id]["prevDir"] =
      sign === 1 ? "left" : "right";
  } else {
    let sign = Math.random() < 0.5 ? 1 : -1;
    rooms[room_id]["players"][player_id]["prevMotion"] = () => {
      move(
        0,
        speed * sign,
        player_id,
        room_id,
        rooms[room_id]["players"][player_id]["boxes"],
      );
    };
    rooms[room_id]["players"][player_id]["prevDir"] =
      sign === 1 ? "up" : "down";
  }
}
export function get_room_players_states(room_id) {
  let playerstate = {};

  for (let player in rooms[room_id]["players"]) {
    const p = rooms[room_id]["players"][player];
    playerstate[player] = {};
    playerstate[player]["posx"] = p["posx"];
    playerstate[player]["posy"] = p["posy"];
    playerstate[player]["angle"] = p["angle"];
    playerstate[player]["becomeZombie"] = p["becomeZombie"];
    playerstate[player]["name"] = p["name"];
  }
  return playerstate;
}

export function check_all_initialized(room_id) {
  const players = Object.values(rooms[room_id]["players"]);
  const all_init = players.every((player) => player.initialized);
  if (all_init) {
    return true;
  }
  return false;
}

export function startGameLoop(room_id, onEvents) {
  if (!rooms[room_id].moveInterval) {
    rooms[room_id].moveInterval = setInterval(() => {
      updatePlayerMovementAndCollisions(room_id);
      let [human, lastman] = countRemainingHumans(room_id);
      let events = [];
      events.push(...handleGameOver(human, room_id));
      events.push(...startLastHumanTimer(human, lastman, room_id, onEvents));
      events.push(...broadcastPlayerState(room_id));
      if (events.length > 0) {
        onEvents(events);
      }
    }, 16);
  }
}

function updatePlayerMovementAndCollisions(room_id) {
  const players = rooms[room_id].players;
  for (const player_id of Object.keys(players)) {
    let [prevDir, prevMotion] = edgeMove(
      centerX - rooms[room_id]["players"][player_id]["iposx"],
      centerY - rooms[room_id]["players"][player_id]["iposy"],
      rooms[room_id]["players"][player_id]["prevDir"],
      rooms[room_id]["players"][player_id]["prevMotion"],
      player_id,
      rooms[room_id]["players"][player_id]["boxes"],
      room_id,
    );
    [prevDir, prevMotion] = go(
      rooms[room_id]["players"][player_id]["arrow"],
      prevDir,
      prevMotion,
      centerX - rooms[room_id]["players"][player_id]["iposx"],
      centerY - rooms[room_id]["players"][player_id]["iposy"],
      player_id,
      rooms[room_id]["players"][player_id]["boxes"],
      room_id,
    );

    rooms[room_id]["players"][player_id]["prevDir"] = prevDir;
    rooms[room_id]["players"][player_id]["prevMotion"] = prevMotion;

    if (rooms[room_id]["players"][player_id]["becomeZombie"] == false) {
      Object.entries(rooms[room_id]["players"]).forEach(([socketid, info]) => {
        if (player_id != socketid && info["becomeZombie"] == true) {
          if (
            info["posx"] + widthOfCharecter >
              rooms[room_id]["players"][player_id]["posx"] -
                widthOfCharecter / 2 &&
            info["posy"] + heightOfCharecter >
              rooms[room_id]["players"][player_id]["posy"] -
                heightOfCharecter / 2 &&
            info["posy"] <
              rooms[room_id]["players"][player_id]["posy"] +
                heightOfCharecter / 2 &&
            info["posx"] <
              rooms[room_id]["players"][player_id]["posx"] +
                widthOfCharecter / 2
          ) {
            rooms[room_id]["players"][player_id]["becomeZombie"] = true;
          }
        }
      });
    }
  }
}

export function countRemainingHumans(room_id) {
  let human = 0;
  let lastman;
  for (const [player_id, info] of Object.entries(rooms[room_id]["players"])) {
    if (info["becomeZombie"] == false) {
      human++;
      lastman = player_id;
    }
  }
  return [human, lastman];
}

export function handleGameOver(human, room_id) {
  if (human == 0) {
    reset_room_state(room_id);
    return [
      { event_name: "timer", data: false },
      { event_name: "survived", data: "" },
    ];
  }
  return [];
}

export function startLastHumanTimer(human, lastman, room_id, onEvents) {
  if (human == 1 && rooms[room_id]["gameOver"] == false) {//why gameover?what is root casuse?every socket performing  these functions?
    rooms[room_id]["lasttime"] = {
      timer: setTimeout(() => {
        let survived = "";
        if (rooms[room_id]["players"][lastman]["becomeZombie"] == false) {
          survived = rooms[room_id]["players"][lastman]["name"];
        }
        reset_room_state(room_id);
        onEvents([{ event_name: "survived", data: survived }]);
      }, 20 * 1000),
      end_time: Date.now() + 20 * 1000,
    };

    rooms[room_id]["gameOver"] = true;
    return [{ event_name: "timer", data: true }];
  }
  return [];
}

function broadcastPlayerState(room_id) {
  let playerstate = get_room_players_states(room_id);
  return [{ event_name: "receive_player_state", data: playerstate }];
}

export function reset_room_state(room_id) {
  for (const [id, player] of Object.entries(rooms[room_id].players)) {
    initializePlayers(room_id, player["socket_id"], player["name"], id);
  }
  if (rooms[room_id]["lasttime"]) {
    clearTimeout(rooms[room_id]["lasttime"].timer);
    rooms[room_id]["lasttime"] = null;
  }
  if (rooms[room_id].moveInterval) {
    clearInterval(rooms[room_id].moveInterval);
    rooms[room_id].moveInterval = null;
  }
  rooms[room_id]["inMatch"] = false;
}
