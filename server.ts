import express from "express";
import path from "path";
import fs from "fs";
import { createServer } from "http";
import { Server } from "socket.io";
import { createServer as createViteServer } from "vite";

const PORT = 3000;

async function startServer() {
  const app = express();
  const httpServer = createServer(app);
  
  // Serve background music
  app.use("/background_music", express.static(path.join(process.cwd(), "background_music")));

  // API to get music files
  app.get("/api/music", (req, res) => {
    try {
      const musicDir = path.join(process.cwd(), "background_music");
      console.log(`Checking music directory: ${musicDir}`);
      if (fs.existsSync(musicDir)) {
        const files = fs.readdirSync(musicDir).filter((f: string) => 
          f.toLowerCase().endsWith(".mp3") || f.toLowerCase().endsWith(".wav")
        );
        console.log(`Found ${files.length} music files`);
        res.json(files);
      } else {
        console.warn(`Music directory not found: ${musicDir}`);
        res.json([]);
      }
    } catch (e) {
      console.error("Failed to read music directory:", e);
      res.status(500).json({ error: "Failed to read music directory" });
    }
  });

  const io = new Server(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"]
    }
  });

  // Game state
  const players: Record<string, any> = {};
  const rooms: Record<string, { players: string[], projectiles: any[] }> = {};

  io.on("connection", (socket) => {
    console.log(`Player connected: ${socket.id}`);

    socket.on("join-game", ({ name, team, roomId = "default" }) => {
      socket.join(roomId);
      players[socket.id] = {
        id: socket.id,
        name,
        team,
        x: (Math.random() - 0.5) * 20,
        y: 1.7, // eye level
        z: (Math.random() - 0.5) * 20,
        rx: 0,
        ry: 0,
        score: 0,
        lastTagged: 0,
      };

      if (!rooms[roomId]) {
        rooms[roomId] = { players: [], projectiles: [] };
      }
      rooms[roomId].players.push(socket.id);

      // Send initial state
      socket.emit("init-state", {
        players,
        roomId,
      });

      // Broadcast join
      socket.to(roomId).emit("player-joined", players[socket.id]);
    });

    socket.on("move", (data) => {
      const player = players[socket.id];
      if (player) {
        player.x = data.x;
        player.y = data.y;
        player.z = data.z;
        player.rx = data.rx;
        player.ry = data.ry;
        socket.to("default").emit("player-moved", { id: socket.id, ...data });
      }
    });

    socket.on("shoot", (data) => {
      // Broadcast projectile
      socket.to("default").emit("projectile-fired", {
        id: Math.random().toString(36).substr(2, 9),
        ownerId: socket.id,
        team: players[socket.id]?.team,
        ...data
      });
    });

    socket.on("tagged", ({ taggerId }) => {
      const player = players[socket.id];
      const tagger = players[taggerId];
      if (player && tagger && player.team !== tagger.team) {
        const now = Date.now();
        if (now - player.lastTagged > 2000) { // 2s invulnerability
          player.lastTagged = now;
          tagger.score += 1;
          io.to("default").emit("player-tagged", {
            taggedId: socket.id,
            taggerId: taggerId,
            newScore: tagger.score
          });
        }
      }
    });

    socket.on("disconnect", () => {
      console.log(`Player disconnected: ${socket.id}`);
      delete players[socket.id];
      io.emit("player-left", socket.id);
    });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  httpServer.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
