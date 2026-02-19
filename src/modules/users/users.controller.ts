import { Request, Response } from "express";
import * as usersService from "./users.service";
import { CreateUserDto } from "./users.service";

// Get all users
export const getAllUsers = async (req: Request, res: Response) => {
  try {
    const users = await usersService.getAllUsers();
    res.json(users);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch users" });
  }
};

// Get user by ID
export const getUserById = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });

    const user = await usersService.getUserById(userId);
    if (!user) return res.status(404).json({ error: "User not found" });

    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch user" });
  }
};

// Create a new user
export const createUser = async (req: Request, res: Response) => {
  try {
    const data: CreateUserDto = req.body;
    const user = await usersService.createUser(data);
    res.status(201).json(user);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Failed to create user" });
  }
};

// Update user
export const updateUser = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });

    const user = await usersService.updateUser(userId, req.body);
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Failed to update user" });
  }
};

// Delete user
export const deleteUser = async (req: Request, res: Response) => {
  try {
    const userId = Number(req.params.id);
    if (isNaN(userId)) return res.status(400).json({ error: "Invalid user ID" });

    await usersService.deleteUser(userId);
    res.status(204).send();
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Failed to delete user" });
  }
};

// Login
export const login = async (req: Request, res: Response) => {
  try {
    const { email, password } = req.body;
    const result = await usersService.login(email, password);
    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(401).json({ error: "Login failed" });
  }
};

// Register
export const register = async (req: Request, res: Response) => {
  try {
    const data: CreateUserDto = req.body;
    const user = await usersService.register(data);
    res.status(201).json(user);
  } catch (error) {
    console.error(error);
    res.status(400).json({ error: "Registration failed" });
  }
};
