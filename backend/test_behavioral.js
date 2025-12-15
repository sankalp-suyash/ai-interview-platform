import { generateQuestion } from "./utils/gemini.js";
import dotenv from "dotenv";

dotenv.config();

console.log("Testing behavioral question generation...");

try {
    const result = await generateQuestion("behavioral", "Medium", "Leadership");
    if (result) {
        console.log("✅ Success!");
        console.log("Title:", result.title);
        console.log("Description:", result.description);
        console.log("Type:", result.type);
        console.log("Difficulty:", result.difficulty);
        console.log("Category:", result.category);
        console.log("Full response:", JSON.stringify(result, null, 2));
    } else {
        console.log("❌ Failed - API returned null");
    }
} catch (error) {
    console.log("❌ Error:", error.message);
}
