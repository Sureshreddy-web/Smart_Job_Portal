import { createContext, useContext, useEffect, useState } from "react";

const AuthContext = createContext(null);

const USERS_KEY = "jobportal:users";
const TOKEN_KEY = "jobportal:token";
const CURRENT_USER_KEY = "jobportal:currentUser";

function readUsers() {
  try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; } catch { return []; }
}

function writeUsers(users) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem(TOKEN_KEY);
    const cu = localStorage.getItem(CURRENT_USER_KEY);
    if (token && cu) {
      try { setUser(JSON.parse(cu)); } catch { /* noop */ }
    }
    setLoading(false);
  }, []);

  const signup = ({ name, email, password }) => {
    const users = readUsers();
    if (users.find((u) => u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error("An account with this email already exists.");
    }
    const newUser = { id: Date.now(), name, email, password };
    users.push(newUser);
    writeUsers(users);
    const safe = { id: newUser.id, name, email };
    const token = btoa(`${email}:${Date.now()}`);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safe));
    setUser(safe);
    return safe;
  };

  const login = ({ email, password }) => {
    const users = readUsers();
    const found = users.find(
      (u) => u.email.toLowerCase() === email.toLowerCase() && u.password === password
    );
    if (!found) throw new Error("Invalid email or password.");
    const safe = { id: found.id, name: found.name, email: found.email };
    const token = btoa(`${found.email}:${Date.now()}`);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(CURRENT_USER_KEY, JSON.stringify(safe));
    setUser(safe);
    return safe;
  };

  const logout = () => {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(CURRENT_USER_KEY);
    setUser(null);
  };

  const resetPassword = ({ email, newPassword }) => {
    const users = readUsers();
    const idx = users.findIndex((u) => u.email.toLowerCase() === email.toLowerCase());
    if (idx === -1) throw new Error("No account found with that email address.");
    users[idx] = { ...users[idx], password: newPassword };
    writeUsers(users);
    return true;
  };

  return (
    <AuthContext.Provider value={{ user, loading, signup, login, logout, resetPassword }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
}
