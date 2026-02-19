import prisma from "../../prisma";
import { User, Prisma } from "@prisma/client";
import bcrypt from "bcryptjs";

// Optional: define UserRole if you want TypeScript typing
export type UserRole = "USER" | "ADMIN" | "MANAGER";

export interface CreateUserDto {
  email: string;
  name?: string;
  password: string;
  role?: UserRole;
}

export interface UserResponse {
  id: number; // Prisma id is number
  email: string;
  name: string | null;
  role: UserRole;
  createdAt: Date;
  updatedAt: Date;
}

const selectUserFields = {
  id: true,
  email: true,
  name: true,
  role: true,
  createdAt: true,
  updatedAt: true,
};

// Get all users
export const getAllUsers = async (): Promise<UserResponse[]> => {
  return prisma.user.findMany({
    select: selectUserFields,
  });
};

// Get user by ID
export const getUserById = async (id: number): Promise<UserResponse | null> => {
  return prisma.user.findUnique({
    where: { id },
    select: selectUserFields,
  });
};

// Create a new user
export const createUser = async (data: CreateUserDto): Promise<UserResponse> => {
  const hashedPassword = await bcrypt.hash(data.password, 10);

  return prisma.user.create({
    data: {
      email: data.email,
      name: data.name,
      password: hashedPassword,
      role: data.role || "USER",
    },
    select: selectUserFields,
  });
};

// Update user
export const updateUser = async (
  id: number,
  data: Partial<CreateUserDto>
): Promise<UserResponse> => {
  const updateData: Prisma.UserUpdateInput = {
    ...data,
  };

  // Hash password if provided
  if (data.password) {
    updateData.password = await bcrypt.hash(data.password, 10);
  }

  return prisma.user.update({
    where: { id },
    data: updateData,
    select: selectUserFields,
  });
};

// Delete user
export const deleteUser = async (id: number): Promise<void> => {
  await prisma.user.delete({ where: { id } });
};

// Login
export const login = async (
  email: string,
  password: string
): Promise<{ user: UserResponse; token?: string }> => {
  const user = await prisma.user.findUnique({
    where: { email },
  });

  if (!user) throw new Error("User not found");

  const isValidPassword = await bcrypt.compare(password, user.password);
  if (!isValidPassword) throw new Error("Invalid password");

  const userResponse: UserResponse = {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role as UserRole,
    createdAt: user.createdAt,
    updatedAt: user.updatedAt,
  };

  return { user: userResponse, token: "jwt-token-here" };
};

// Register (similar to createUser)
export const register = async (data: CreateUserDto): Promise<UserResponse> => {
  return createUser(data);
};
