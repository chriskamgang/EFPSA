"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import Cookies from "js-cookie";
import api from "@/lib/api";
import type { Utilisateur } from "@/types";

interface AuthContextType {
  user: Utilisateur | null;
  token: string | null;
  loading: boolean;
  login: (compte: string, motDePasse: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Utilisateur | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const logout = useCallback(() => {
    setUser(null);
    setToken(null);
    Cookies.remove("token");
    window.location.href = "/login";
  }, []);

  // Verification du token au montage
  useEffect(() => {
    const savedToken = Cookies.get("token");
    if (savedToken) {
      setToken(savedToken);
      api
        .get("/auth/profile")
        .then((response) => {
          setUser(response.data);
        })
        .catch(() => {
          Cookies.remove("token");
          setToken(null);
          setUser(null);
        })
        .finally(() => {
          setLoading(false);
        });
    } else {
      setLoading(false);
    }
  }, []);

  const login = async (compte: string, motDePasse: string) => {
    const response = await api.post("/auth/login", { compte, motDePasse });
    const { token: newToken, utilisateur } = response.data;
    Cookies.set("token", newToken, { expires: 1 });
    setToken(newToken);
    setUser(utilisateur);
  };

  return (
    <AuthContext.Provider value={{ user, token, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth doit etre utilise dans un AuthProvider");
  }
  return context;
}
