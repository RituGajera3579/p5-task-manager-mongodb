// Import Express framework
const express = require("express");

// Import Mongoose
const mongoose = require("mongoose");

// Import Task model
const Task = require("./models/Task");

// Load environment variables
require("dotenv").config();

// Create Express app
const app = express();

// Middleware to parse JSON data
app.use(express.json());

// Connect to MongoDB Atlas
mongoose
  .connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB Connected");
  })
  .catch((err) => {
    console.log(err);
  });

// Home Route
app.get("/", (req, res) => {
  res.send("Task Manager API is Running...");
});

// Create a new task
app.post("/tasks", async (req, res) => {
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

// Get all tasks
app.get("/tasks", async (req, res) => {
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

// Update task by ID
app.put("/tasks/:id", async (req, res) => {
  try {
    // Find task and update it
    const task = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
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

// Delete task by ID
app.delete("/tasks/:id", async (req, res) => {
  try {
    // Find task and delete it
    const task = await Task.findByIdAndDelete(req.params.id);

    // Check if task exists
    if (!task) {
      return res.status(404).json({
        error: "Task not found",
      });
    }

    // Return success message
    res.status(200).json({
      message: "Task deleted successfully",
    });

  } catch (err) {
    // Return server error
    res.status(500).json({
      error: err.message,
    });
  }
});

// Global error handling middleware
app.use((err, req, res, next) => {
  // Print error in console
  console.error(err.stack);

  // Return error response
  res.status(500).json({
    error: "Something went wrong",
  });
});

// Set server port
const PORT = process.env.PORT || 5000;

// Start Express server
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});