import { TOKEN_KEY } from "@/data/constants";
import { authAxios } from "@/lib/axios";
import { snakeToCamelCase } from "@/utils";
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
      Cookies.set(TOKEN_KEY, data.token, { expires: 30 });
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

export { AuthProvider, useAuth };
