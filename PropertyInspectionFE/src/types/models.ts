// In your models file (or wherever you define LoginContextProps)
import { Client } from "./client";
import { Inspector } from "./inspector";

// Only allow "client" and "inspector" roles for now.
export type Role = "client" | "inspector";

// Data sent to the login endpoint.
export interface LoginData {
  email: string;
  password: string;
  role: Role;
}

// The unified User type is a union of Client and Inspector, with additional properties.
export type User =
  | (Client & { role: "client"; token?: string })
  | (Inspector & { role: "inspector"; token?: string });

// Define a type for editing user data if needed.
export interface EditUserData {
  id: number;
  role: string;
  [key: string]: any;
}

// Updated LoginContextProps including edit user properties.
export interface LoginContextProps {
  login: (data: LoginData) => void;
  logout: () => void;
  isLoading: boolean;
  error: unknown;
  token?: string;
  user?: User | null;
  isLoggedIn: boolean;
  // Added properties for editing user
  editUser: (data: EditUserData) => void;
  editUserIsLoading: boolean;
  editUserError: unknown;
}
