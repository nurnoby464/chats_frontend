import { Socket, io } from "socket.io-client";

const SOCKET_URL =
  process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:8000";

const socket : Socket = io(SOCKET_URL, {
  autoConnect: false,
  withCredentials: true,
});
export default socket;
