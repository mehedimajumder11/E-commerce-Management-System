import { z } from "zod";

export const roleSchema = z.enum(["customer", "manager", "rider", "admin"]);

export const registerSchema = z.object({
  name: z.string().min(3, "Name must be at least 3 characters"),

  email: z.email("Invalid email"),

  password: z.string().min(6, "Password must be at least 6 characters").regex(/[A-Z]/, "Password must contain at least one uppercase letter" ).regex(/[a-z]/,"Password must contain at least one lowercase letter").regex(/[0-9]/,"Password must contain at least one number" ).regex(/[^A-Za-z0-9]/,"Password must contain at least one special character"),

  phone: z.string().min(11, "Phone number is required"),

  address: z.string().min(3, "Address is required"),
});

export const loginSchema = z.object({

  email: z.email("Invalid email"),

  password: z.string().min(8, "Password must be at least 8 characters"),

  role: roleSchema,
});
