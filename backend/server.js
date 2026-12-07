import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import { connectDB } from "./config/db.js";
import authRoutes from "./routes/auth.js";
import profileRoutes from "./routes/profile.js";
import interviewRoutes from "./routes/interviews.js";
import questionRoutes from "./routes/questions.js";
import requestLogger from "./middleware/requestLogger.js";

dotenv.config();

const app = express();

const PORT = process.env.PORT || 8000;

// middleware
app.use(requestLogger);
app.use(cors());

// database called
connectDB();

app.use(express.json());

// auth routes 
app.use("/api/auth",authRoutes);

// profile routes
app.use('/api/profile', profileRoutes);

// interwiew routes
app.use('/api/interviews', interviewRoutes);

// question routes
app.use('/api/questions', questionRoutes);

app.get("/health", (req, res) => {
  res.status(200).json({ 
    status: "OK", 
    message: "Server is healthy", 
    timestamp: new Date().toISOString() 
  });
});

app.get("/", (req, res) => {
  res.json({
    message: "Hello, Api is running",
  });
});


app.listen(PORT, () => {
  console.log(`Server running on ${PORT}`);
});
