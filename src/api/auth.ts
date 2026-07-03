import api from "./client";
import type { LoginSchemaType, SignupSchemaType } from "../lib/schemas";

export interface UserResponse {
  id: string;
  email: string;
  avatar?: string;
  authProvider: string;
  createdAt: string;
  updatedAt: string;
}

export interface AuthResponse {
  success: boolean;
  accessToken: string;
  user: UserResponse;
}

/**
 * Log in a user with email and password.
 */
export const login = async (data: LoginSchemaType): Promise<AuthResponse> => {
  console.log("called login")
  const response = await api.post<AuthResponse>("/auth/login", data);
  return response.data;
};

/**
 * Register a new user. Supports optional profile picture upload.
 */
export const register = async (
  data: Omit<SignupSchemaType, "confirmPassword"> & { profilePic?: File }
): Promise<{ success: boolean; data: UserResponse }> => {
  console.log("singup caalled ")
  const formData = new FormData();
  formData.append("email", data.email);
  formData.append("password", data.password);

  if (data.profilePic) {
    formData.append("profilePic", data.profilePic);
  }

  const response = await api.post<{ success: boolean; data: UserResponse }>(
    "/auth/register",
    formData,
    {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    }
  );

  console.log("inside register ....")
  return response.data;
};

/**
 * Log out the current user, invalidating their active refresh tokens.
 */
export const logout = async (): Promise<{ success: boolean; message: string }> => {
  const response = await api.post<{ success: boolean; message: string }>("/auth/logout");
  return response.data;
};
