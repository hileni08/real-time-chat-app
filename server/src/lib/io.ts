import http from "http";
import { Server } from "socket.io";

let ioInstance: Server | null = null;

export function initIo(server: http.Server, origin: string | boolean) {
  ioInstance = new Server(server, { cors: { origin } });
  return ioInstance;
}

export function getIo(): Server | null {
  return ioInstance;
}
