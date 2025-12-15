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

// Add enhanced sample questions to database
router.get("/populate", async (req, res) => {
  try {
    const sampleQuestions = [
      {
        title: "Two Sum",
        description:
          "Given an array of integers and a target number, return indices of the two numbers that add up to the target. You may assume that each input would have exactly one solution, and you may not use the same element twice.",
        type: "coding",
        difficulty: "Easy",
        language: "javascript",
        category: "Arrays",
        examples: [
          {
            input: "nums = [2,7,11,15], target = 9",
            output: "[0,1]",
            explanation: "Because nums[0] + nums[1] == 9, we return [0, 1].",
          },
          {
            input: "nums = [3,2,4], target = 6",
            output: "[1,2]",
            explanation: "Because nums[1] + nums[2] == 6, we return [1, 2].",
          },
        ],
        starterCode: `function twoSum(nums, target) {
              // Your code here
              // Return indices of two numbers that add up to target
          }`,
        hints: [
          "Use a hash map to store numbers and their indices",
          "Check if complement (target - current) exists in the map",
        ],
        solution: `function twoSum(nums, target) {
                        const map = new Map();
                        for (let i = 0; i < nums.length; i++) {
                            const complement = target - nums[i];
                            if (map.has(complement)) {
                                return [map.get(complement), i];
                            }
                            map.set(nums[i], i);
                        }
                        return [];
                    }`,
      },
      {
        title: "Tell me about yourself",
        description: "Walk me through your resume and background.",
        type: "behavioral",
        difficulty: "Easy",
        category: "Introduction",
      },
    ];

    // Clear existing questions and add new ones
    await Question.deleteMany({});
    const questions = await Question.create(sampleQuestions);

    res.json({
      success: true,
      message: "Sample questions added to database",
      data: questions,
    });
  } catch (error) {
    console.error("Error populating questions:", error);
    res.status(500).json({
      success: false,
      message: "Error adding questions to database",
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