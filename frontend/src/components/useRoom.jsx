import { useEffect, useState } from "react";
import { socket } from "../socket/socket";
import { set_user_id, get_user_id } from "../utils/userStorage";
export function useRoom() {
  const [roomID, setRoomID] = useState("");
  const [players, setPlayers] = useState("");
  const [enterMatch, setEnterMatch] = useState(false);
  const [roomState, setRoomState] = useState("ok");

  const createRoom = (name) => {
    socket.emit("create_room", name);
  };
  const enteredRoomID = (input) => {
    socket.emit("enteredRoomID", input);
  };
  const iamReady = (ready) => {
    socket.emit("i_am_ready", [ready, roomID, get_user_id()]);
  };
  const leaveRoom = () => {
    setRoomID("");
    socket.emit("leave_room", [roomID, get_user_id()]);
  };
  const showRoomPage = () => {
    socket.emit("show_room_page", roomID);
  };

  useEffect(() => {
    socket.on("get_room_id", (input) => {
      setRoomID(input[0]);
      setPlayers(input[1]); //delete
    });
    //both are same
    socket.on("validOrNot", (input) => {
      setRoomID(input[1]);
      setPlayers(input[0]);
      setRoomState("ok");
    });
    socket.on("start_match", (input) => {
      setPlayers(input[0]);
      if (input[1]) {
        setEnterMatch(input[1]);
      }
    });

    socket.on("room_state", (input) => {
      setRoomState(input);
    });
    socket.on("get_players", (pls) => {
      setPlayers(pls);
      setEnterMatch(false);
    });
    socket.on("get_player_id", (p_id) => {
      set_user_id(p_id);
    });
    socket.on("room_restored", (input) => {
      setRoomID(input[0]);
      setPlayers(input[1]);
      socket.emit("i_am_ready", [input[2], input[0], get_user_id()]);
      setEnterMatch(input[3]);
    });

    return () => {
      socket.off("get_room_id");
      socket.off("validOrNot");
      socket.off("start_match");
      socket.off("room_state");
      socket.off("get_player_id");
      socket.off("room_restored");
      socket.off("get_player_id");
    };
  }, []);

  return {
    roomID,
    players,
    createRoom,
    enteredRoomID,
    iamReady,
    enterMatch,
    leaveRoom,
    roomState,
    showRoomPage,
  };
}
