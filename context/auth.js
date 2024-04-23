"use client";

import { TOKEN_KEY } from "@/data/constants";
import { authAxios } from "@/lib/axios";
import Cookies from "js-cookie";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const AuthContext = createContext(null);

function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isUserLoading, setIsUserLoading] = useState(true);

  const setUserInfo = useCallback((data) => {
    const formattedData = snakeToCamelCase(data);
    setUser(formattedData);
    if (formattedData.token) {
      Cookies.set(TOKEN_KEY, data.token);
    }
  }, []);

  useEffect(() => {
    const token = Cookies.get(TOKEN_KEY);
    if (token) {
      setIsUserLoading(true);
      authAxios
        .get("/user/")
        .then(({ data }) => {
          setIsUserLoading(false);
          setUser(snakeToCamelCase(data));
        })
        .catch((error) => {
          setIsUserLoading(false);
          console.log({ error });
        });
    }
  }, []);

  return (
    <AuthContext.Provider value={{ isUserLoading, user, setUserInfo }}>
      {children}
    </AuthContext.Provider>
  );
}

function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth can only be used within <AuthProvider/>");
  }
  return context;
}

// copied from chatgpt
function snakeToCamelCase(obj) {
  if (typeof obj !== "object" || obj === null || Array.isArray(obj)) {
    return obj;
  }

  const camelCaseObj = {};
  for (const key in obj) {
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const camelCaseKey = key.replace(/_([a-z])/g, (_, letter) =>
        letter.toUpperCase()
      );
      camelCaseObj[camelCaseKey] = snakeToCamelCase(obj[key]);
    }
  }

  return camelCaseObj;
}

export { AuthProvider, useAuth };
