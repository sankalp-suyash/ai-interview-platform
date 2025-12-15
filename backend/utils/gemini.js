import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-flash-latest" });

// Helper to sanitize JSON
const cleanJSON = (text) => {
  let cleanText = text.replace(/```json/g, '').replace(/```/g, '').trim();
  const firstOpen = cleanText.indexOf('{');
  const lastClose = cleanText.lastIndexOf('}');
  if (firstOpen !== -1 && lastClose !== -1) {
    cleanText = cleanText.substring(firstOpen, lastClose + 1);
  }
  return JSON.parse(cleanText);
};

export const generateQuestion = async (type = "coding", difficulty = "Medium", topic = "General") => {
  try {
    let prompt;

    if (type === "coding") {
      prompt = `
        Generate a unique CODING interview question.
        Difficulty: ${difficulty}, Topic: ${topic}, Language: JavaScript.
        Return raw JSON:
        {
          "title": "Problem Title",
          "description": "Problem statement...",
          "type": "coding",
          "difficulty": "${difficulty}",
          "examples": [{ "input": "...", "output": "...", "explanation": "..." }],
          "starterCode": "function name(args) { \\n }",
          "testCases": [{ "input": "arg1", "output": "expected" }],
          "hints": ["hint 1"],
          "solution": "Full solution code"
        }
      `;
    } else {
      // BEHAVIORAL PROMPT - Match the schema exactly
      prompt = `
        Generate a unique BEHAVIORAL interview question.
        Focus on: ${topic} (e.g., Leadership, Conflict, Failure).
        Return raw JSON:
        {
          "title": "Question Title",
          "description": "The actual question text (e.g., Tell me about a time...)",
          "type": "behavioral",
          "difficulty": "${difficulty}",
          "category": "${topic}",
          "hints": ["Use the STAR method", "Be specific with examples", "Explain the outcome"],
          "examples": [{ "input": "Context", "output": "Expected Answer Format", "explanation": "Why this is important" }]
        }
      `;
    }

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return cleanJSON(text);

  } catch (error) {
    console.error("Gemini Gen Error:", error.message);
    return null; // Fallback handled by route
  }
};

// NEW: Function to grade the answer
export const evaluateBehavioral = async (question, answer) => {
  try {
    const prompt = `
      You are an expert HR interviewer. Evaluate this behavioral interview answer.
      
      Question: "${question}"
      Candidate Answer: "${answer}"
      
      Analyze based on:
      1. Clarity & Confidence
      2. STAR Method (Situation, Task, Action, Result) usage
      3. Relevance to the question
      
      Return raw JSON:
      {
        "score": (0-100),
        "feedback": "One sentence summary",
        "strengths": ["point 1", "point 2"],
        "improvements": ["point 1", "point 2"],
        "starAnalysis": {
          "situation": "Did they explain the context?",
          "task": "Did they define their role?",
          "action": "Did they explain what THEY did?",
          "result": "Did they share the outcome?"
        }
      }
    `;

    const result = await model.generateContent(prompt);
    const text = result.response.text();
    return cleanJSON(text);

  } catch (error) {
    console.error("Gemini Eval Error:", error.message);
    return {
      score: 0,
      feedback: "Failed to generate AI feedback. Please try again.",
      strengths: [],
      improvements: []
    };
  }
};