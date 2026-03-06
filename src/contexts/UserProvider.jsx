import { useContext, useState, useEffect } from "react";
import { UserContext } from "./UserContext";

export function UserProvider({ children }) {
  const API_URL = import.meta.env.VITE_API_URL;

  const [user, setUser] = useState(() => {
    const saved = localStorage.getItem("session");
    if (saved) return JSON.parse(saved);
    return { isLoggedIn: false, name: '', email: '', role: '' };
  });

  const login = async (email, password) => {
    try {
      const response = await fetch(`${API_URL}/api/user/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "include",
        body: JSON.stringify({ email, password }),
      });
      if (response.ok) {
        const data = await response.json();
        const newUser = {
          isLoggedIn: true,
          email: data.user.email,
          role: data.user.role,
          id: data.user.id
        };
        setUser(newUser);
        localStorage.setItem("session", JSON.stringify(newUser));
        return true;
      }
      return false;
    } catch (err) {
      console.error(err);
      return false;
    }
  };

  const logout = async () => {
    await fetch(`${API_URL}/api/user/logout`, {
      method: "POST",
      credentials: "include"
    });
    const newUser = { isLoggedIn: false, name: '', email: '', role: '' };
    setUser(newUser);
    localStorage.removeItem("session");
  }

  return (
    <UserContext.Provider value={{ user, login, logout }}>
      {children}
    </UserContext.Provider>
  );
}

export function useUser() {
  return useContext(UserContext);
}