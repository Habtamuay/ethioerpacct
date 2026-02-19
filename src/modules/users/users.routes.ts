import express from "express";
import * as usersController from "./users.controller";

const router = express.Router();

// GET /api/users - Get all users
router.get("/", usersController.getAllUsers);

// GET /api/users/:id - Get user by ID
router.get("/:id", usersController.getUserById);

// POST /api/users - Create new user
router.post("/", usersController.createUser);

// PUT /api/users/:id - Update user
router.put("/:id", usersController.updateUser);

// DELETE /api/users/:id - Delete user
router.delete("/:id", usersController.deleteUser);

// POST /api/users/login - User login
router.post("/login", usersController.login);

// POST /api/users/register - User registration
router.post("/register", usersController.register);

export default router;
