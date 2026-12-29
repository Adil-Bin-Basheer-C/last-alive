import express from "express";
const app = express();
import http from "http";
const server = http.createServer(app);
import cors from "cors";
app.use(cors());
import { Server } from "socket.io";

import rooms from "./state/rooms.js";

import { roomHandler } from "./socket/roomHandler.js";
import { gameHandler } from "./socket/gameHandler.js";
import { reconnectionHandler } from "./socket/reconnectionHandler.js";
import { disconnectionHandler } from "./socket/disconnectionHandler.js";
import { joinedPlayersStatus } from "./utils/playerUtils.js";
import { countRemainingHumans,handleGameOver,reset_room_state,startGameLoop } from "./services/gameService.js";
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

io.on("connection", (socket) => {
  console.log(`user connected: ${socket.id}`);
  reconnectionHandler(socket)
  roomHandler(io, socket);
  gameHandler(io, socket);
  socket.on("disconnect",()=>{
    disconnectionHandler(io,socket)
  });
});

server.listen(3001, "0.0.0.0", () => {
  console.log("server is running");
});
