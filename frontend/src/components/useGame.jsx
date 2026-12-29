import { useEffect, useState, useRef } from "react";
import { socket } from "../socket/socket";
import { get_user_id } from "../utils/userStorage";
export function useGame(edgeOfContainer, roomid, enterMatch) {
  const currentPosition = useRef({ x: null, y: null });
  const [angle, setAngle] = useState(0);
  const [currClickedKey, setCurrClickedKey] = useState("");
  const [becameZombie, setBecameZombie] = useState(false);
  const [currentPositionOfOthers, setcurrentPositionOfOthers] = useState({});
  const [winner, setWinner] = useState("");
  const [loading, setLoading] = useState(null);
  const [timer, setTimer] = useState(false);
  const [timeLeft, setTimeLeft] = useState(20);
  const player_id = useRef("");

  useEffect(() => {
    socket.on("all_initialized", (input) => {
      setLoading(input);
    });
  }, []);
  useEffect(() => {
    setWinner("");
    if (edgeOfContainer.current && enterMatch) {
      let boxes = Array.from(document.getElementsByClassName("boxes")).map(
        (el) => {
          return {
            right: el.getBoundingClientRect().right,
            left: el.getBoundingClientRect().left,
            bottom: el.getBoundingClientRect().bottom,
            top: el.getBoundingClientRect().top,
          };
        },
      );
      let edges = edgeOfContainer.current.getBoundingClientRect();
      let leftedge = edges.left;
      let rightedge = edges.right;
      let topedge = edges.top;
      let bottomedge = edges.bottom;

      player_id.current = get_user_id();

      socket.emit("send_dim", [
        boxes,
        leftedge,
        rightedge,
        topedge,
        bottomedge,
        roomid,
        player_id.current,
      ]);
    }
  }, [enterMatch]);

  useEffect(() => {
    socket.on("receive_player_state", (playerState) => {
      currentPosition.current = {
        x: playerState[player_id.current]["posx"],
        y: playerState[player_id.current]["posy"],
      };
      setAngle(playerState[player_id.current]["angle"]);
      setBecameZombie(playerState[player_id.current]["becomeZombie"]);
      setcurrentPositionOfOthers(playerState);
    });
    return () => {
      socket.off("receive_player_state");
    };
  }, []);

  useEffect(() => {
    socket.on("game_restored", (input) => {
      setcurrentPositionOfOthers(input[0]);
      setAngle(input[1]);
      currentPosition.current = {
        x: input[2],
        y: input[3],
      };
      setBecameZombie(input[4]);
      setLoading(input[5]);
      setTimeLeft(input[6]);
      if (input[6]) {
        setTimer(true);
      }
      return () => {
        socket.off("game_restored");
      };
    });
  }, []);

  useEffect(() => {
    socket.on("survived", (input) => {
      if (input) {
        setWinner(input);
      } else {
        setWinner("No one survived");
      }
    });
    return () => {
      socket.off("survived");
    };
  }, []);

  useEffect(() => {
    function movement(e) {
      if (e.key == "ArrowRight") {
        setCurrClickedKey("rightKey");
      } else if (e.key == "ArrowLeft") {
        setCurrClickedKey("leftKey");
      } else if (e.key == "ArrowUp") {
        setCurrClickedKey("upKey");
      } else if (e.key == "ArrowDown") {
        setCurrClickedKey("downKey");
      }
    }

    document.addEventListener("keydown", movement);
    if (roomid && enterMatch) {
      socket.emit("send_arrow", [currClickedKey, roomid, player_id.current]);

      return () => {
        document.removeEventListener("keydown", movement);
      };
    }
  }, [enterMatch, currClickedKey]);

  useEffect(() => {
    socket.on("timer", (input) => {
      setTimer(input);
    });
    return () => {
      socket.off("timer");
    };
  }, []);

  return {
    currentPositionOfOthers,
    angle,
    currentPosition,
    becameZombie,
    winner,
    loading,
    timer,
    timeLeft,
  };
}
