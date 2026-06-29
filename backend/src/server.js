import dotenv from "dotenv";
dotenv.config();
import { createServer } from "http";
import { Server } from "socket.io";
import app from "./app.js";
import connectDB from "./config/db.config.js";
import Order from "./models/Restaurant/order.model.js";


connectDB();

const PORT = process.env.PORT || 5000;

const server = createServer(app);

//socket.io setup

export const io = new Server(server, {
  cors: {
    origin: process.env.FRONTEND_URL,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
    credentials: true,
  }
})

io.on("connection", (socket) => {
  console.log("New client connected: ", socket.id);

  socket.on("join-restaurant", (restaurantId) => {
    socket.join(restaurantId);
    console.log(
      `Socket ${socket.id} joined restaurant ${restaurantId}`
    );
  })

  socket.on("disconnect", () => {
    console.log("Client disconnected: ", socket.id);
  })
})

app.get("/health", (_, res) => {
  res.send("Server is healthy ");
});

// Periodic cleanup of old pending orders
setInterval(async () => {
  try {
    const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

    const result = await Order.deleteMany({
      "payment.status": "pending",
      createdAt: { $lt: tenMinutesAgo }
    });

    if (result.deletedCount > 0) {
      console.log(`🧹 Deleted ${result.deletedCount} old pending orders`);
    }

  } catch (error) {
    console.error("Cleanup error:", error);
  }
}, 10 * 60 * 1000); // every 10 minutes

server.listen(PORT, () => {
  console.log(` Server is running at: http://localhost:${PORT}`);
});
