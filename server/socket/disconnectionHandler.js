import rooms from "../state/rooms.js";
import { joinedPlayersStatus } from "../utils/playerUtils.js";
import { countRemainingHumans,reset_room_state } from "../services/gameService.js";
export function disconnectionHandler(io,socket){
    console.log(`User disconnected: ${socket.id}`);
  

    let player_id
    let roomid
    for(let r_id in rooms){
      for(let p_id in rooms[r_id]["players"]){
        if(rooms[r_id]["players"][p_id]["socket_id"]==socket.id){
          player_id=p_id
          roomid=r_id
          break
        }
      };
    }

    if(!roomid || !player_id){
      return
    }
    let [no_of_humans,lastman]=countRemainingHumans(roomid)
    let no_of_zombies=Object.keys(rooms[roomid]["players"]).length-no_of_humans
    if(rooms[roomid]["players"][player_id]["becomeZombie"]){
      if(no_of_zombies==1){
        io.to(roomid).emit("survived","match_end");
        reset_room_state(roomid)
      }
    }
    else{
      if(lastman==player_id){
        io.to(roomid).emit("survived","");
        reset_room_state(roomid)
      }
    }
 

      delete rooms[roomid]["players"][player_id];
      let [joinedplayers, startmatch] = joinedPlayersStatus(roomid);
      io.to(roomid).emit("start_match", [joinedplayers, startmatch]);
    
    if(!Object.keys(rooms[roomid].players).length){
      delete rooms[roomid]
    }
    console.log(rooms)
}