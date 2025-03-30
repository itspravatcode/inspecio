import { createContext, ReactNode, useContext, useMemo, useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import axios, { AxiosResponse } from "axios";
import { useClients } from "./ClientContext";
import { useInspectors } from "./InspectorContext";
import { Role, User, LoginData, LoginContextProps } from "../types/models";
import { Client } from "../types/client";
import { Inspector } from "../types/inspector";

interface EditUserData {
  id: number;
  role: string; // "inspector" or "client"
  [key: string]: any;
}

const LoginContext = createContext<LoginContextProps | null>(null);

export const LoginProvider = ({ children }: { children: ReactNode }) => {
  // Local state for token and current user
  const [token, setToken] = useState<string | undefined>(undefined);
  const [user, setUser] = useState<User | null>(null);

  const { clients } = useClients();
  const { inspectors } = useInspectors();
  const queryClient = useQueryClient();

  // Rehydrate state from localStorage on mount
  useEffect(() => {
    const storedToken = localStorage.getItem("authToken");
    const storedUser = localStorage.getItem("authUser");
    if (storedToken) {
      setToken(storedToken);
    }
    if (storedUser) {
      try {
        setUser(JSON.parse(storedUser));
      } catch (error) {
        console.error("Error parsing stored user:", error);
      }
    }
  }, []);

  // Login mutation using React Query
  const loginMutation = useMutation<AxiosResponse, Error, LoginData>({
    mutationFn: async (loginData: LoginData) =>
      axios.post("/api/login", loginData),
    onSuccess: (response, variables) => {
      const tokenFromResponse = response.data.token;
      const responseRole = response.data.responseRole as Role;
      const userId = response.data.id;
      
      // Save token in state and localStorage
      setToken(tokenFromResponse);
      localStorage.setItem("authToken", tokenFromResponse);

      if (responseRole === "client") {
        const minimalClient: User = {
          id: userId,
          name: "",
          email: variables.email,
          phone: "",
          address: "",
          joiningDate: "",
          photo: "",
          role: "client" as const,  // Explicit literal type
          token: tokenFromResponse,
        };
        const clientUser = clients?.find((client: Client) => client.id === userId);
        const newUser = clientUser
          ? { ...clientUser, role: "client" as const, token: tokenFromResponse }
          : minimalClient;
        setUser(newUser);
        localStorage.setItem("authUser", JSON.stringify(newUser));
      } else if (responseRole === "inspector") {
        const minimalInspector: User = {
          id: userId,
          name: "",
          email: variables.email,
          phone: "",
          address: "",
          joiningDate: "",
          employeeNo: "",
          completedJobs: 0,
          role: "inspector" as const,  // Explicit literal type
          token: tokenFromResponse,
          photo: "",  
        };
        const inspectorUser = inspectors?.find((inspector: Inspector) => inspector.id === userId);
        const newUser = inspectorUser
          ? { ...inspectorUser, role: "inspector" as const, token: tokenFromResponse }
          : minimalInspector;
        setUser(newUser);
        localStorage.setItem("authUser", JSON.stringify(newUser));
      }
      
    },
    onError: (error) => {
      console.error("Login failed:", error);
    },
  });

  // Edit user mutation using React Query
  const editUserMutation = useMutation<AxiosResponse, Error, EditUserData, unknown>({
    mutationFn: async (editData: EditUserData) => {
      return await axios.put("/api/edit-user", editData);
    },
    onSuccess: (response, variables) => {
      if (user && user.id === variables.id) {
        const updatedUser = response.data.client || response.data.inspector;
        const newUser = updatedUser ? updatedUser : { ...user, ...variables };
        setUser(newUser);
        localStorage.setItem("authUser", JSON.stringify(newUser));
      }
      if (variables.role.toLowerCase() === "client") {
        queryClient.invalidateQueries({ queryKey: ["clients"] });
      } else if (variables.role.toLowerCase() === "inspector") {
        queryClient.invalidateQueries({ queryKey: ["inspectors"] });
      }
    },
    onError: (error) => {
      console.error("Edit user failed:", error);
    },
  });

  const logout = () => {
    setToken(undefined);
    setUser(null);
    localStorage.removeItem("authToken");
    localStorage.removeItem("authUser");
    console.log("Logged out successfully.");
  };

  const isLoading = loginMutation.status === "pending";

  const value = useMemo(
    () => ({
      login: loginMutation.mutate,
      logout,
      isLoading,
      error: loginMutation.error,
      token,
      user,
      isLoggedIn: Boolean(token),
      editUser: editUserMutation.mutate,
      editUserIsLoading: editUserMutation.status === "pending",
      editUserError: editUserMutation.error,
    }),
    [
      loginMutation.mutate,
      logout,
      isLoading,
      loginMutation.error,
      token,
      user,
      editUserMutation.mutate,
      editUserMutation.status,
      editUserMutation.error,
    ]
  );

  return <LoginContext.Provider value={value}>{children}</LoginContext.Provider>;
};

export const useLogin = () => {
  const context = useContext(LoginContext);
  if (context === null) {
    throw new Error("useLogin must be used within a LoginProvider");
  }
  return context;
};
