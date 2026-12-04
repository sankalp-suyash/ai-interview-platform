import express from "express";
import Question from "../models/questionModels.js";
import { generateQuestion } from "../utils/gemini.js";

const router = express.Router();

// Get all questions
router.get("/", async (req, res) => {
  try {
    const questions = await Question.find();
    res.json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching questions",
    });
  }
});

// Get coding questions only
router.get("/coding", async (req, res) => {
  try {
    const questions = await Question.find({ type: "coding" });
    res.json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching coding questions",
    });
  }
});

// Get behavioral questions only
router.get("/behavioral", async (req, res) => {
  try {
    const questions = await Question.find({ type: "behavioral" });
    res.json({
      success: true,
      count: questions.length,
      data: questions,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Error fetching behavioral questions",
    });
  }
});


// --- UPDATED GENERATE ROUTE ---
router.post("/generate", async (req, res) => {
  try {
    // 1. Destructure 'type' as well (Important!)
    const { type, difficulty, topic } = req.body;

    // 2. Pass all 3 arguments to the utility
    // Defaults: type="coding", difficulty="Medium", topic="General"
    const questionData = await generateQuestion(
      type || "coding",
      difficulty || "Medium",
      topic || "General"
    );

    if (!questionData) {
      return res.status(503).json({
        success: false,
        message: "AI service temporarily unavailable. Please try again later.",
      });
    }

    // 3. Save to Database
    // This now works because behavioral questions from Gemini will match the Schema
    const newQuestion = await Question.create(questionData);

    res.status(201).json({
      success: true,
      data: newQuestion,
    });
  } catch (error) {
    console.error("Route Error:", error.message);
    
    // Return appropriate status code
    const statusCode = error.message.includes("overloaded") ? 503 : 500;
    const message = error.message.includes("overloaded") 
      ? "AI service is temporarily overloaded. Please try again later."
      : error.message || "Server error during generation";
    
    res.status(statusCode).json({
      success: false,
      message: message,
    });
  }
});

export default router;