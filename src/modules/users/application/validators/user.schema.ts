import { z } from "zod";

export const createUserSchema = z.object({
  name: z.string().min(2, "Name must have at least 2 characters"),
  lastname: z.string().min(2, "Lastname must have at least 2 characters"),
  dni: z.string().min(5, "DNI must have at least 5 characters").max(20, "DNI must have at most 20 characters"),
  email: z.string().email("Invalid email format"),
  password: z.string().min(6, "Password must have at least 6 characters"),
});

export const updateUserSchema = z.object({
  name: z.string().min(2, "Name must have at least 2 characters").optional(),
  lastname: z.string().min(2, "Lastname must have at least 2 characters").optional(),
  dni: z.string().min(5, "DNI must have at least 5 characters").max(20, "DNI must have at most 20 characters").optional(),
  email: z.string().email("Invalid email format").optional(),
  password: z.string().min(6, "Password must have at least 6 characters").optional(),
});

export type CreateUserDto = z.infer<typeof createUserSchema>;
export type UpdateUserDto = z.infer<typeof updateUserSchema>;