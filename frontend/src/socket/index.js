// import { io } from 'socket.io-client';

// const socketInit = () => {
//     const options = {
//         'force new connection': true,
//         reconnectionAttempts: 'Infinity',
//         timeout: 10000,
//         transports: ['websocket'],
//     };
//     return io(process.env.REACT_APP_SOCKET_SERVER_URL, options);
// };

// export default socketInit;


import { io } from "socket.io-client";

const BACKEND_URL = process.env.REACT_APP_API_URL || "http://localhost:5500";

const socket = io(BACKEND_URL, {
  transports: ["websocket"],
  withCredentials: true,
});

export default socket;
