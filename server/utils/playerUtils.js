import rooms from "../state/rooms.js";

function joinedPlayersStatus(room_id) {
  if (typeof room_id !== "string" || !rooms[room_id]) {
    return { error: "invalid_room" };
  }
  let joinedplayers = [];
  let startmatch = true;

  Object.entries(rooms[room_id]["players"]).forEach(([key, value]) => {
    let temp = [];
    temp.push(value.name);
    temp.push(value.readyToMatch);
    if (value.readyToMatch == false) {
      startmatch = false;
    }
    joinedplayers.push(temp);
  });

  return [joinedplayers, startmatch];
}
function initializePlayers(enteredid, socket_id, name, player_id) {
  rooms[enteredid]["players"][player_id] = {};
  rooms[enteredid]["players"][player_id]["name"] = name;
  rooms[enteredid]["players"][player_id]["socket_id"] = socket_id;
  rooms[enteredid]["players"][player_id]["becomeZombie"] = false;
  rooms[enteredid]["players"][player_id]["readyToMatch"] = false;
  rooms[enteredid]["players"][player_id]["initialized"] = false;
}

export { joinedPlayersStatus, initializePlayers };
