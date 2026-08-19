const cors = require("cors");

// Import Express framework
const express = require("express");

// Import Mongoose
const mongoose = require("mongoose");

// Import Task model
const Task = require("./models/Task");

// Import User model
const User = require("./models/User");

// Import bcrypt
const bcrypt = require("bcryptjs");

// Import JWT
const jwt = require("jsonwebtoken");

// Import authentication middleware
const auth = require("./middleware/auth");

// Load environment variables
require("dotenv").config();

// Create Express app
const app = express();

// Middleware to parse JSON data
app.use(express.json());

// Enable CORS
app.use(cors());

// Connect to MongoDB Atlas
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.log(err);
  });

// ==========================================
// HOME ROUTE
// ==========================================

app.get("/", (req, res) => {
  res.send("Task Manager API is Running...");
});

// ==========================================
// REGISTER USER
// POST /register
// ==========================================

app.post("/register", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required",
      });
    }

    // Check password length
    if (password.length < 6) {
      return res.status(400).json({
        error: "Password must be at least 6 characters",
      });
    }

    // Check if user already exists
    const existingUser = await User.findOne({
      email: email.toLowerCase(),
    });

    if (existingUser) {
      return res.status(409).json({
        error: "User already exists",
      });
    }

    // Hash password using bcrypt
    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    // Create user
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    // Return user information without password
    res.status(201).json({
      message: "User registered successfully",
      user: {
        id: user._id,
        email: user.email,
      },
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to register user",
    });
  }
});

// ==========================================
// LOGIN USER
// POST /login
// ==========================================

app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // Validate required fields
    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required",
      });
    }

    // Find user by email
    const user = await User.findOne({
      email: email.toLowerCase(),
    });

    // Check if user exists
    if (!user) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    // Compare password with hashed password
    const isMatch = await bcrypt.compare(
      password,
      user.password
    );

    // Check password
    if (!isMatch) {
      return res.status(401).json({
        error: "Invalid email or password",
      });
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: user._id,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      }
    );

    // Return token
    res.status(200).json({
      message: "Login successful",
      token: token,
    });

  } catch (err) {
    console.error(err);

    res.status(500).json({
      error: "Failed to login",
    });
  }
});

// ==========================================
// CREATE TASK
// POST /tasks
// ==========================================

app.post("/tasks", auth, async (req, res) => {
  try {
    // Save task into MongoDB
    const task = await Task.create(req.body);

    // Return created task
    res.status(201).json(task);

  } catch (err) {
    // Return validation error
    res.status(400).json({
      error: err.message,
    });
  }
});

// ==========================================
// GET ALL TASKS
// GET /tasks
// ==========================================

app.get("/tasks", auth, async (req, res) => {
  try {
    // Fetch all tasks
    const tasks = await Task.find();

    // Return task list
    res.status(200).json(tasks);

  } catch (err) {
    // Return server error
    res.status(500).json({
      error: err.message,
    });
  }
});

// ==========================================
// UPDATE TASK
// PUT /tasks/:id
// ==========================================

app.put("/tasks/:id", auth, async (req, res) => {
  try {
    // Find task and update it
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
      }
    );

    // Check if task exists
    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    // Return updated task
    res.status(200).json(task);

  } catch (err) {
    // Return server error
    res.status(500).json({
      error: err.message,
    });
  }
});

// ==========================================
// DELETE TASK
// DELETE /tasks/:id
// ==========================================

app.delete("/tasks/:id", auth, async (req, res) => {
  try {
    // Find the task and remove it from MongoDB
    const task = await Task.findByIdAndDelete(
      req.params.id
    );

    // Check if the task exists
    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    // Return successful deletion message
    res.status(200).json({
      message: "Task deleted successfully",
    });

  } catch (err) {
    // Handle server errors
    res.status(500).json({
      error: err.message,
    });
  }
});

// ==========================================
// GLOBAL ERROR HANDLING MIDDLEWARE
// ==========================================

app.use((err, req, res, next) => {
  // Print error in console
  console.error(err.stack);

  // Return error response
  res.status(500).json({
    error: "Something went wrong",
  });
});

// ==========================================
// START SERVER
// ==========================================

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});