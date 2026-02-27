// import { Server } from "socket.io";

// const setupSocket = (server) => {
//     const io = new Server(server, {
//         cors: {
//             origin: "*", // Adjust this to your needs
//             methods: ["GET", "POST"]
//         }
//     });

//     io.on("connection", (socket) => {
//         console.log("A user connected");

//         // Handle job application event
//         socket.on("newApplication", (data) => {
//             console.log("New application received:", data);
//             // Emit event to notify HR
//             io.emit("applicationSubmitted", data);
//         });

//         socket.on("disconnect", () => {
//             console.log("User disconnected");
//         });
//     });

//     return io;
// };

// export default setupSocket;
