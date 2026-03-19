import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Mock API Routes for the Python AI Core to communicate with
  app.get("/api/stats", (req, res) => {
    res.json({
      cameras: { total: 8, online: 7 },
      attendance: { present: 142, total: 150 },
      alerts: { active: 3 }
    });
  });

  app.get("/api/events", (req, res) => {
    res.json([
      { id: 1, type: "attendance", message: "Nguyễn Văn A checked in", time: new Date().toISOString(), camera: "CAM-01" },
      { id: 2, type: "alert", message: "Unauthorized person detected", time: new Date(Date.now() - 5000).toISOString(), camera: "CAM-03" },
      { id: 3, type: "behavior", message: "Loitering detected", time: new Date(Date.now() - 15000).toISOString(), camera: "CAM-02" },
    ]);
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
