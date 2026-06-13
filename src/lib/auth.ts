import { useState, useEffect } from "react";

export type UserType = "b2c" | "b2b" | null;
export type AuthStatus = "loading" | "unauthenticated" | "authenticated";
export type PlanType = "free" | "paid";

export interface AuthState {
  status: AuthStatus;
  userType: UserType;
  plan: PlanType;
  userId: string | null;
}

const AUTH_STORAGE_KEY = "killbill_auth";
const AUTH_EVENT = "killbill_auth_change";

export function getInitialAuthState(): AuthState {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      return JSON.parse(stored);
    }
  } catch (e) {
    console.error("Error reading auth state:", e);
  }

  return {
    status: "unauthenticated",
    userType: null,
    plan: "free",
    userId: null,
  };
}

export function setAuthState(state: AuthState) {
  try {
    localStorage.setItem(AUTH_STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(AUTH_EVENT, { detail: state }));
  } catch (e) {
    console.error("Error saving auth state:", e);
  }
}

export function clearAuthState() {
  try {
    localStorage.removeItem(AUTH_STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(AUTH_EVENT));
  } catch (e) {
    console.error("Error clearing auth state:", e);
  }
}

export function useAuth() {
  const [auth, setAuth] = useState<AuthState>(getInitialAuthState());

  useEffect(() => {
    const handler = () => setAuth(getInitialAuthState());
    window.addEventListener(AUTH_EVENT, handler);
    window.addEventListener("storage", handler);
    return () => {
      window.removeEventListener(AUTH_EVENT, handler);
      window.removeEventListener("storage", handler);
    };
  }, []);

  const login = (userType: UserType, plan: PlanType = "free") => {
    const newState: AuthState = {
      status: "authenticated",
      userType,
      plan,
      userId: `user_${Date.now()}`,
    };
    setAuth(newState);
    setAuthState(newState);
  };

  const logout = () => {
    const newState: AuthState = {
      status: "unauthenticated",
      userType: null,
      plan: "free",
      userId: null,
    };
    setAuth(newState);
    setAuthState(newState);
  };

  const upgradePlan = (plan: PlanType) => {
    if (auth.status === "authenticated") {
      const newState: AuthState = {
        ...auth,
        plan,
      };
      setAuth(newState);
      setAuthState(newState);
    }
  };

  return {
    auth,
    login,
    logout,
    upgradePlan,
    isAuthenticated: auth.status === "authenticated",
    isPaid: auth.plan === "paid",
    isB2C: auth.userType === "b2c",
    isB2B: auth.userType === "b2b",
  };
}
