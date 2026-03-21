import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // In-memory database for events
  let events = [
    { id: 1, type: "attendance", message: "Hệ thống đã sẵn sàng chờ kết nối AI...", time: new Date().toISOString(), camera: "SYSTEM" },
  ];

  // Mock API Routes for the Python AI Core to communicate with
  app.get("/api/stats", (req, res) => {
    res.json({
      cameras: { total: 8, online: 7 },
      attendance: { present: 142, total: 150 },
      alerts: { active: 3 }
    });
  });

  // Get events for the frontend
  app.get("/api/events", (req, res) => {
    res.json(events);
  });

  // Receive events from Python AI Core
  app.post("/api/events", (req, res) => {
    const newEvent = {
      id: Date.now(),
      type: req.body.type || "alert",
      message: req.body.message || "Sự kiện không xác định",
      time: req.body.time || new Date().toISOString(),
      camera: req.body.camera || "Unknown"
    };
    
    // Add to beginning of array, keep only last 50 events
    events.unshift(newEvent);
    if (events.length > 50) {
      events.pop();
    }
    
    console.log(`[AI Event Received] ${newEvent.camera}: ${newEvent.message}`);
    res.status(201).json({ success: true, event: newEvent });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
