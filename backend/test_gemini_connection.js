import { generateQuestion } from "./utils/gemini.js";
import dotenv from "dotenv";
import fs from "fs";

dotenv.config();

const log = (msg) => {
    console.log(msg);
    fs.appendFileSync("test_output.txt", msg + "\n");
};

log("Testing Gemini API...");
log("API Key present: " + !!process.env.GEMINI_API_KEY);

try {
    const result = await generateQuestion("coding", "Medium", "Arrays");
    log("Result: " + (result ? "Success" : "Failed (null)"));
    if (result) {
        log("Title: " + result.title);
    }
} catch (error) {
    log("Test Error: " + error.message);
}
