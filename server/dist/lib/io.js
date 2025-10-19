"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.initIo = initIo;
exports.getIo = getIo;
const socket_io_1 = require("socket.io");
let ioInstance = null;
function initIo(server, origin) {
    ioInstance = new socket_io_1.Server(server, { cors: { origin } });
    return ioInstance;
}
function getIo() {
    return ioInstance;
}
