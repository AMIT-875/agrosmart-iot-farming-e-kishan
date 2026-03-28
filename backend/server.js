const http = require("http");
const express = require("express");
const cors = require("cors");
const dotenv = require("dotenv");
const { Server } = require("socket.io");

const connectDB = require("./config/db");

const Moisture = require("./models/Moisture");
const Farmer = require("./models/Farmer");

const adminRoutes = require("./routes/adminRoutes");
const farmerRoutes = require("./routes/farmerRoutes");
const cropRoutes = require("./routes/cropRoutes");
const iotRoutes = require("./routes/iotRoutes");
const mfindRoutes = require("./routes/mfindRoutes");
const diseaseRoutes = require("./routes/diseaseRoutes");

dotenv.config();

connectDB();

const app = express();

const envOrigins = (process.env.FRONTEND_URL || "")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = Array.from(
  new Set(["http://localhost:3000", "http://localhost:3001", "http://localhost:5173", ...envOrigins])
);

const corsOptions = {
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  methods: ["GET", "POST", "PUT", "DELETE"],
  allowedHeaders: ["Content-Type", "Authorization", "x-user-role"],
  exposedHeaders: ["Authorization", "x-user-role"],
  credentials: true
};

app.use(cors(corsOptions));
app.options("*", cors(corsOptions));
app.use(express.json());

app.get("/api/health", (req, res) => {
  res.status(200).json({ success: true, message: "Backend is running" });
});

app.use("/api/admin", adminRoutes);
app.use("/api/farmer", farmerRoutes);
app.use("/api/crops", cropRoutes);
app.use("/api/iot", iotRoutes);
app.use("/api/mfind", mfindRoutes);
app.use("/api/diseases", diseaseRoutes);

app.use((req, res) => {
  res.status(404).json({ success: false, message: "Route not found" });
});

app.use((error, req, res, next) => {
  console.error(error);
  res.status(500).json({
    success: false,
    message: "Internal server error",
    error: error.message
  });
});

// Socket.io initialization
const initializeWebSocket = (server) => {
  const io = new Server(server, {
    cors: {
      origin: allowedOrigins,
      methods: ["GET", "POST", "PUT", "DELETE"],
      credentials: true
    }
  });

  app.set("io", io);

  // Socket.io handlers
  io.on("connection", (socket) => {
    console.log(`📱 Socket connected: ${socket.id}`);

    socket.on("joinFarmerRoom", (farmerId) => {
      if (farmerId) {
        socket.join(`farmer_${farmerId}`);
        console.log(`✅ Farmer ${farmerId} joined room`);
      }
    });

    socket.on("sensorData", async (payload, callback) => {
      try {
        if (!payload || typeof payload !== "object") {
          throw new Error("Invalid payload format");
        }

        const { farmerId, moistureLevel, humidity } = payload;

        if (!farmerId || moistureLevel == null || humidity == null) {
          throw new Error("farmerId, moistureLevel and humidity are required");
        }

        if (typeof moistureLevel !== "number" || moistureLevel < 0 || moistureLevel > 100) {
          throw new Error("moistureLevel must be a number between 0 and 100");
        }

        if (typeof humidity !== "number" || humidity < 0 || humidity > 100) {
          throw new Error("humidity must be a number between 0 and 100");
        }

        const farmerExists = await Farmer.exists({ _id: farmerId });
        if (!farmerExists) {
          throw new Error("Farmer not found");
        }

        const eventData = {
          farmerId: String(farmerId),
          moistureLevel: Number(moistureLevel),
          humidity: Number(humidity),
          timestamp: new Date().toISOString()
        };

        // Broadcast first for realtime, then persist DB in background.
        io.emit("sensorDataUpdate", eventData);
        io.to(`farmer_${farmerId}`).emit("sensorDataUpdate", eventData);

        setImmediate(async () => {
          try {
            await Moisture.create({
              farmerId,
              moistureLevel: eventData.moistureLevel,
              humidity: eventData.humidity,
              timestamp: new Date(eventData.timestamp)
            });
          } catch (dbErr) {
            console.error("Failed storing sensor data:", dbErr.message);
          }
        });

        if (typeof callback === "function") {
          callback({ success: true, data: eventData });
        }
      } catch (err) {
        console.error("sensorData error:", err.message);
        if (typeof callback === "function") {
          callback({ success: false, message: err.message });
        }
      }
    });

    socket.on("disconnect", () => {
      console.log(`📱 Socket disconnected: ${socket.id}`);
    });
  });

  return io;
};

const BASE_PORT = parseInt(process.env.PORT, 10) || 5000;
const PORT = Number.isNaN(BASE_PORT) ? 5000 : BASE_PORT;

// Smart port binding with fallback and error handling
const startServer = (port = PORT, maxAttempts = 10) => {
  const numericPort = Number(port);

  if (Number.isNaN(numericPort)) {
    console.error(`❌ Invalid port: ${port}`);
    process.exit(1);
  }

  if (numericPort > PORT + maxAttempts) {
    console.error(`❌ Could not find an available port in range ${PORT}-${PORT + maxAttempts}`);
    process.exit(1);
  }

  const server = http.createServer(app);
  
  // Initialize WebSocket with the server instance
  initializeWebSocket(server);

  server.listen(port, "0.0.0.0", () => {
  console.log(`Server running on port ${port}`);
    console.log("\n");
    console.log("═══════════════════════════════════════════════════");
    console.log(`✅ Server running successfully on port ${port}`);
    console.log("═══════════════════════════════════════════════════");
    console.log(`📡 WebSocket: ws://localhost:${port}`);
    console.log(`🔗 REST API: http://localhost:${port}`);
    console.log(`💚 Health Check: http://localhost:${port}/api/health`);
    console.log(`🔌 CORS Origins: ${allowedOrigins.join(", ")}`);
    console.log("═══════════════════════════════════════════════════\n");
  });

  // Handle port already in use error
  server.on("error", (err) => {
    if (err.code === "EADDRINUSE") {
      const nextPort = numericPort + 1;
      console.warn(`\n⚠️  Port ${numericPort} is already in use. Trying port ${nextPort}...\n`);
      server.close();
      startServer(nextPort, maxAttempts);
    } else if (err.code === "EACCES") {
      console.error(`\n❌ Permission denied to use port ${numericPort}. Please use a port > 1024\n`);
      process.exit(1);
    } else {
      console.error(`\n❌ Server error:`, err, "\n");
      process.exit(1);
    }
  });

  // Handle unexpected errors
  server.on("clientError", (err, socket) => {
    console.error("Client error:", err);
    socket.end("HTTP/1.1 400 Bad Request\r\n\r\n");
  });

  // Graceful shutdown
  const gracefulShutdown = () => {
    console.log("\n\n📛 Shutdown signal received. Closing connections...");
    server.close(() => {
      console.log("✅ Server closed gracefully");
      process.exit(0);
    });

    // Force shutdown after 10 seconds
    setTimeout(() => {
      console.error("❌ Forced shutdown after timeout");
      process.exit(1);
    }, 10000);
  };

  process.on("SIGTERM", gracefulShutdown);
  process.on("SIGINT", gracefulShutdown);
};

// Start the server
startServer();
