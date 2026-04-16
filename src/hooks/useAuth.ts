 import { useState, useEffect, useCallback } from "react";
 import { authApi, User } from "@/lib/api";
 
 export function useAuth() {
   const [user, setUser] = useState<User | null>(null);
   const [isLoading, setIsLoading] = useState(true);
   const [error, setError] = useState<string | null>(null);
 
   // Check if user is logged in on mount
   useEffect(() => {
     const storedUser = localStorage.getItem("user");
     const token = localStorage.getItem("auth_token");
 
     if (storedUser && token) {
       setUser(JSON.parse(storedUser));
     }
     setIsLoading(false);
   }, []);
 
   const login = useCallback(async (email: string, password: string) => {
     setIsLoading(true);
     setError(null);
     try {
       const { token, user } = await authApi.login(email, password);
       localStorage.setItem("auth_token", token);
       localStorage.setItem("user", JSON.stringify(user));
       setUser(user);
       return user;
     } catch (err) {
       const message = err instanceof Error ? err.message : "Login failed";
       setError(message);
       throw err;
     } finally {
       setIsLoading(false);
     }
   }, []);
 
   const register = useCallback(
     async (data: { email: string; password: string; name: string; department?: string }) => {
       setIsLoading(true);
       setError(null);
       try {
         const { token, user } = await authApi.register(data);
         localStorage.setItem("auth_token", token);
         localStorage.setItem("user", JSON.stringify(user));
         setUser(user);
         return user;
       } catch (err) {
         const message = err instanceof Error ? err.message : "Registration failed";
         setError(message);
         throw err;
       } finally {
         setIsLoading(false);
       }
     },
     []
   );
 
   const logout = useCallback(() => {
     authApi.logout();
     setUser(null);
   }, []);
 
   return {
     user,
     isLoading,
     error,
     isAuthenticated: !!user,
     isStudent: user?.role === "student",
     isEventAdmin: user?.role === "event_admin",
     isSuperAdmin: user?.role === "super_admin",
     isCoordinator: user?.role === "coordinator",
     login,
     register,
     logout,
   };
 }