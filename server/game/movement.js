import rooms from "../state/rooms.js";
import {
  centerX,
  centerY,
  zoom,
  widthOfCharecter,
  heightOfCharecter,
  speed,
  currentPositionXMax,
  currentPositionXMin,
  currentPositionYMax,
  currentPositionYMin,
} from "../config/constants.js";
function generateRandomPositionOfOther(boxes) {
  var didntGet = true;
  while (didntGet) {
    var currentPositionX =
      Math.random() * (currentPositionXMax - currentPositionXMin) +
      currentPositionXMin;
    var currentPositionY =
      Math.random() * (currentPositionYMax - currentPositionYMin) +
      currentPositionYMin;
    if (
      !willCollide(
        -zoom * currentPositionX,
        -zoom * currentPositionY,
        centerX,
        centerY,
        boxes,
      )
    ) {
      didntGet = false;
      return { x: currentPositionX, y: currentPositionY };
    }
  }
}
function sendCoordinates(x, y, socketid, enteredid) {
  if (x > 0) {
    rooms[enteredid]["players"][socketid]["angle"] = 180;
  } else if (x < 0) {
    rooms[enteredid]["players"][socketid]["angle"] = 0;
  } else if (y > 0) {
    rooms[enteredid]["players"][socketid]["angle"] = -90;
  } else if (y < 0) {
    rooms[enteredid]["players"][socketid]["angle"] = 90;
  }
}
function willCollide(x, y, px, py, boxes) {
  if (Array.isArray(boxes)) {
    for (let ardim of boxes) {
      if (
        px - widthOfCharecter / 2 + x < ardim.right &&
        px + widthOfCharecter / 2 + x > ardim.left &&
        py - heightOfCharecter / 2 + y < ardim.bottom &&
        py + heightOfCharecter / 2 + y > ardim.top
      ) {
        return true;
   
      }
    }
  }

  return false;
}
function move(dx, dy, socketid, enteredid, boxes) {
  rooms[enteredid]["players"][socketid]["posx"] =
    rooms[enteredid]["players"][socketid]["posx"] + dx;
  rooms[enteredid]["players"][socketid]["posy"] =
    rooms[enteredid]["players"][socketid]["posy"] + dy;
  if (Array.isArray(boxes)) {
    for (let box of boxes) {
      box.right += dx;
      box.left += dx;
      box.top += dy;
      box.bottom += dy;
    }
  }

  rooms[enteredid]["players"][socketid]["leftedge"] += dx;
  rooms[enteredid]["players"][socketid]["rightedge"] += dx;
  rooms[enteredid]["players"][socketid]["topedge"] += dy;
  rooms[enteredid]["players"][socketid]["bottomedge"] += dy;

  sendCoordinates(dx, dy, socketid, enteredid);
}
function go(key, prevDirection, prevMotion, a, b, socketid, boxes, enteredid) {
  if (
    key == "rightKey" &&
    !willCollide(20, 0, a, b, boxes) &&
    prevDirection != "left"
  ) {
    move(-speed, 0, socketid, enteredid, boxes);
    prevDirection = "right";
    prevMotion = () => {
      move(-speed, 0, socketid, enteredid, boxes);
    };
  } else if (
    key == "leftKey" &&
    !willCollide(-20, 0, a, b, boxes) &&
    prevDirection != "right"
  ) {
    move(speed, 0, socketid, enteredid, boxes);
    prevDirection = "left";
    prevMotion = () => {
      move(speed, 0, socketid, enteredid, boxes);
    };
  } else if (
    key == "upKey" &&
    !willCollide(0, -20, a, b, boxes) &&
    prevDirection != "down"
  ) {
    move(0, speed, socketid, enteredid, boxes);
    prevDirection = "up";
    prevMotion = () => {
      move(0, speed, socketid, enteredid, boxes);
    };
  } else if (
    key == "downKey" &&
    !willCollide(0, 20, a, b, boxes) &&
    prevDirection != "up"
  ) {
    move(0, -speed, socketid, enteredid, boxes);
    prevDirection = "down";
    prevMotion = () => {
      move(0, -speed, socketid, enteredid, boxes);
    };
  } else {
    if (typeof prevMotion === "function") {
      prevMotion();
    }
  }

  return [prevDirection, prevMotion];
}
function edgeMove(x, y, prevDirection, prevMotion, socketid, boxes, enteredid) {
  let player = rooms[enteredid]["players"][socketid];
  if (player["leftedge"] >= x - widthOfCharecter / 2) {
    move(-speed, 0, socketid, enteredid, boxes);
    prevDirection = "right";
    prevMotion = () => {
      move(-speed, 0, socketid, enteredid, boxes);
    };
    sendCoordinates(-speed, 0, socketid, enteredid);
  } else if (player["rightedge"] <= x + widthOfCharecter / 2) {
    move(speed, 0, socketid, enteredid, boxes);
    prevDirection = "left";
    prevMotion = () => {
      move(speed, 0, socketid, enteredid, boxes);
    };
    sendCoordinates(speed, 0, socketid, enteredid);
  } else if (player["topedge"] >= y - heightOfCharecter / 2) {
    move(0, -speed, socketid, enteredid, boxes);
    prevDirection = "down";
    prevMotion = () => {
      move(0, -speed, socketid, enteredid, boxes);
    };
    sendCoordinates(0, -speed, socketid, enteredid);
  } else if (player["bottomedge"] <= y + heightOfCharecter / 2) {
    move(0, speed, socketid, enteredid, boxes);
    prevDirection = "up";
    prevMotion = () => {
      move(0, speed, socketid, enteredid, boxes);
    };
    sendCoordinates(0, speed, socketid, enteredid);
  }
  return [prevDirection, prevMotion];
}

export {
  generateRandomPositionOfOther,
  sendCoordinates,
  willCollide,
  move,
  go,
  edgeMove,
};
