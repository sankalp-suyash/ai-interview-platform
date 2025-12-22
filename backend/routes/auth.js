import express from "express";
import jwt from "jsonwebtoken";
import multer from "multer";
import User from "../models/userModels.js";
import { upload, cloudinary } from "../config/cloudinary.js";

const router = express.Router();

// register
router.post("/signup", (req, res, next) => {
  console.log("=== Signup Request Received ===");
  console.log("Content-Type:", req.headers['content-type']);
  
  // Handle file upload with error catching
  upload.single("avatar")(req, res, (err) => {
    if (err) {
      console.error("Multer error:", err.message);
      return res.status(400).json({
        success: false,
        message: `File upload error: ${err.message}`,
      });
    }
    console.log("Multer processing complete, file:", req.file ? "received" : "not received");
    next();
  });
}, async (req, res) => {
  try {
    console.log("=== Processing Signup ===");
    console.log("File received:", req.file ? "Yes" : "No");
    if (req.file) {
      console.log("File info - name:", req.file.originalname, "mimetype:", req.file.mimetype, "size:", req.file.size);
    }
    
    const { name, email, password } = req.body;
    console.log("Form data - name:", name, "email:", email);
    
    console.log("Form data received - name:", name, "email:", email);
    
    // check for existing user
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({
        message: "User already exists.",
        success: false,
      });
    }

    let avatarUrl = "";

    // Upload image to Cloudinary if file is provided
    if (req.file) {
      try {
        console.log("Starting Cloudinary upload for file:", req.file.originalname);
        
        // Use cloudinary.uploader.upload with buffer
        const result = await new Promise((resolve, reject) => {
          cloudinary.uploader.upload_stream(
            {
              folder: "mindmock/profiles",
              resource_type: "auto",
            },
            (error, result) => {
              if (error) {
                console.error("Cloudinary error:", error.message, error.http_code);
                reject(error);
              } else {
                resolve(result);
              }
            }
          ).end(req.file.buffer);
        });
        
        console.log("Cloudinary upload successful:", result.secure_url);
        avatarUrl = result.secure_url;
      } catch (uploadError) {
        console.error("Cloudinary upload failed:", uploadError.message);
        return res.status(400).json({
          success: false,
          message: `Failed to upload image to Cloudinary: ${uploadError.message}`,
        });
      }
    }

    // create user
    const user = await User.create({ 
      name, 
      email, 
      password,
      avatar: avatarUrl 
    });
    
    // generate token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    
    console.log("User created successfully:", user._id);
    
    res.status(201).json({
      success: true,
      message: "User created successfully.",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({
      success: false,
      message: "Cannot register user.",
      error: error.message,
    });
  }
});

// login
router.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    // check if  user exists
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({
        success: false,
        message: "Invalid credentials",
      });
    }
    // comaparing passwords
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({
        success: false,
        message: "Incorrect password",
      });
    }
    // generate token
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "7d",
    });
    res.json({
      success: true,
      message: " Logged in successfully",
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        avatar: user.avatar,
      },
    });
  } catch (error) {
    console.log(error);
    res.status(500).json({
      success: false,
      message: "Cannot login user.",
    });
  }
});

// Error handling middleware for Multer
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    console.error("Multer error:", error);
    return res.status(400).json({
      success: false,
      message: `File upload error: ${error.message}`,
    });
  } else if (error) {
    console.error("Upload error:", error);
    return res.status(400).json({
      success: false,
      message: error.message || "File upload failed",
    });
  }
  next();
});

export default router;
