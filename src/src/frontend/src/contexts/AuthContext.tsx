import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

interface AuthContextType {
  isAuthenticated: boolean;
  phoneNumber: string | null;
  setPhoneNumber: (phone: string) => void;
  logout: () => void;
  hasCompletedProfile: boolean;
  setHasCompletedProfile: (completed: boolean) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const AUTH_STORAGE_KEY = "auth_phone";
const PROFILE_STORAGE_KEY = "profile_completed";

export function AuthProvider({ children }: { children: ReactNode }) {
  const [phoneNumber, setPhoneNumberState] = useState<string | null>(() => {
    return localStorage.getItem(AUTH_STORAGE_KEY);
  });
  const [hasCompletedProfile, setHasCompletedProfileState] = useState(() => {
    return localStorage.getItem(PROFILE_STORAGE_KEY) === "true";
  });

  const isAuthenticated = !!phoneNumber;

  const setPhoneNumber = (phone: string) => {
    setPhoneNumberState(phone);
    localStorage.setItem(AUTH_STORAGE_KEY, phone);
  };

  const setHasCompletedProfile = (completed: boolean) => {
    setHasCompletedProfileState(completed);
    localStorage.setItem(PROFILE_STORAGE_KEY, completed.toString());
  };

  const logout = () => {
    setPhoneNumberState(null);
    setHasCompletedProfileState(false);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    localStorage.removeItem(PROFILE_STORAGE_KEY);
  };

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated,
        phoneNumber,
        setPhoneNumber,
        logout,
        hasCompletedProfile,
        setHasCompletedProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
