import dotenv from "dotenv";
import mongoose from "mongoose";

dotenv.config();

try {
    await mongoose.connect(process.env.MONGO_URI, {
        serverSelectionTimeoutMS: 10000
    });

    console.log("MongoDB connected successfully");
    console.log("Connected database:", mongoose.connection.name);

} catch (error) {
    console.error("Connection failed:", error.name);
    process.exitCode = 1;

} finally {
    await mongoose.disconnect();
}