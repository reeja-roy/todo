import mongoose from "mongoose";
import Todo from "../model/Todo.js";

const parseDueDate = (dueDate) => {
  if (typeof dueDate !== "string" && !(dueDate instanceof Date)) {
    return null;
  }
  const parsed = new Date(dueDate);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

// ADD TODO
export const addTodo = async (req, res) => {
  try {
    const { title, description, dueDate } = req.body ?? {};

    if (typeof title !== "string" || !title.trim() || !dueDate) {
      return res.status(400).json({
        message: "Title and due date are required",
      });
    }

    if (description !== undefined && typeof description !== "string") {
      return res.status(400).json({
        message: "Description must be a string",
      });
    }

    const parsedDate = parseDueDate(dueDate);

    if (!parsedDate) {
      return res.status(400).json({
        message: "Invalid due date",
      });
    }

    const todo = await Todo.create({
      title: title.trim(),
      description: description?.trim() ?? "",
      dueDate: parsedDate,
      userId: req.user.id,
    });

    res.status(201).json({
      message: "Todo added successfully",
      todo,
    });
  } catch (error) {
    console.error("Add Todo Error:", error);
    res.status(500).json({
      message: "Failed to add todo",
    });
  }
};

// GET TODOS
export const getTodos = async (req, res) => {
  try {
    const todos = await Todo.find({
      userId: req.user.id,
    }).sort({ dueDate: 1 });

    res.status(200).json({
      count: todos.length,
      todos,
    });
  } catch (error) {
    console.error("Get Todos Error:", error);
    res.status(500).json({
      message: "Failed to fetch todos",
    });
  }
};

// UPDATE TODO
export const updateTodo = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid todo ID",
      });
    }

    const { title, description, dueDate, completed } = req.body ?? {};

    const updates = {};

    if (title !== undefined) {
      if (typeof title !== "string" || !title.trim()) {
        return res.status(400).json({
          message: "Title cannot be empty",
        });
      }
      updates.title = title.trim();
    }

    if (description !== undefined) {
      if (typeof description !== "string") {
        return res.status(400).json({
          message: "Description must be a string",
        });
      }
      updates.description = description.trim();
    }

    if (completed !== undefined) {
      if (typeof completed !== "boolean") {
        return res.status(400).json({
          message: "Completed must be a boolean",
        });
      }
      updates.completed = completed;
    }

    if (dueDate !== undefined) {
      const parsedDate = parseDueDate(dueDate);

      if (!parsedDate) {
        return res.status(400).json({
          message: "Invalid due date",
        });
      }

      updates.dueDate = parsedDate;
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No update fields provided",
      });
    }

    const todo = await Todo.findOneAndUpdate(
      {
        _id: req.params.id,
        userId: req.user.id,
      },
      updates,
      {
        new: true,
        runValidators: true,
      },
    );

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    res.status(200).json({
      message: "Todo updated successfully",
      todo,
    });
  } catch (error) {
    console.error("Update Todo Error:", error);
    res.status(500).json({
      message: "Failed to update todo",
    });
  }
};

// DELETE TODO
export const deleteTodo = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(400).json({
        message: "Invalid todo ID",
      });
    }

    const todo = await Todo.findOneAndDelete({
      _id: req.params.id,
      userId: req.user.id,
    });

    if (!todo) {
      return res.status(404).json({
        message: "Todo not found",
      });
    }

    res.status(200).json({
      message: "Todo deleted successfully",
    });
  } catch (error) {
    console.error("Delete Todo Error:", error);
    res.status(500).json({
      message: "Failed to delete todo",
    });
  }
};
