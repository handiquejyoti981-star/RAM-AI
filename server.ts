import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // --- Rebuilt API Endpoints ---

  // Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", message: "Original RAM AI API is active" });
  });

  // Mock Auth for Google Login
  app.post("/api/auth/google", (req, res) => {
    const { token } = req.body;
    // In a real app, verify the token with Google
    res.json({ 
      success: true, 
      user: { 
        id: "google_123", 
        name: "Rohan", 
        email: "rohan@example.com",
        avatar: "https://picsum.photos/seed/rohan/200"
      } 
    });
  });

  // Message Persistence (Simulated)
  let chatHistory: any[] = [];
  app.get("/api/messages", (req, res) => {
    res.json(chatHistory);
  });

  app.post("/api/messages", (req, res) => {
    const { message } = req.body;
    chatHistory.push(message);
    // Keep history manageable
    if (chatHistory.length > 100) chatHistory.shift();
    res.json({ success: true });
  });

  // Stock Market Signals (Simulated logic for the API)
  app.get("/api/market/signal", (req, res) => {
    const isBuy = Math.random() > 0.5;
    const points = Math.floor(Math.random() * 6) + 10; // 10-15 points
    const trend = Math.random() > 0.5 ? "UP" : "DOWN";
    
    const signalData = {
      type: isBuy ? "BUY" : "SELL",
      message: isBuy ? "Buy signal aa gaya bhai. Trend upar ja raha hai!" : "Sell signal aa gaya bhai. Trend neeche gir raha hai!",
      details: `15 minute candle analysis: ${points} point gap detected. Trend is ${trend}.`,
      entry: (Math.random() * 1000 + 18000).toFixed(2),
      exit: (Math.random() * 1000 + 18500).toFixed(2),
      timestamp: new Date().toISOString()
    };
    
    res.json(signalData);
  });

  // Feedback System
  let feedbacks: any[] = [];
  app.post("/api/feedback", (req, res) => {
    const feedback = req.body;
    feedbacks.push({ ...feedback, timestamp: new Date().toISOString() });
    res.json({ success: true, message: "Feedback received, Sir. Dharma Core will be updated." });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    // Serve static files in production
    app.use(express.static(path.join(__dirname, "dist")));
    app.get("*", (req, res) => {
      res.sendFile(path.join(__dirname, "dist", "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Original RAM AI Server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
});
