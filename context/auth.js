import { createContext, useContext, useEffect, useState } from "react";

const AUTH_STATUS = {
  IDLE: "idle",
  PENDING: "pending",
  SUCCESS: "success",
};

let initialState = {
  userInfo: {},
  status: AUTH_STATUS.IDLE,
};

const authContext = createContext(null);

function AuthProvider({ children }) {
  const [auth, setAuth] = useState({
    ...initialState,
    // initially the state will be pending
    // so that we can show the loading state for the user's
    // after data retrieval we should decide where it should be idle or success
    // idle or success will show the actual pages
    // pending will be responsible for showing the loading state
    status: AUTH_STATUS.PENDING,
  });

  function setAuthInfo({ userInfo, ...otherPayload }) {
    const updatedUserInfo = { ...auth.userInfo, ...userInfo };
    console.log(updatedUserInfo);
    setAuth({
      ...auth,
      userInfo: updatedUserInfo,
      ...otherPayload,
    });
    localStorage.setItem("userInfo", JSON.stringify(updatedUserInfo));
  }

  // This will only  be used to change the step for the onboarding flow
  function isSemiAuthenticated() {
    return Boolean(auth?.userInfo?.idx && !auth?.userInfo?.businesses?.length);
  }

  // This will be used for any other authentication related cases
  function isAuthenticated() {
    return Boolean(auth?.userInfo?.idx && auth?.userInfo?.businesses?.length);
  }

  function handleLogout() {
    setAuth(initialState);
    localStorage.removeItem("userInfo");
  }

  useEffect(() => {
    const json = localStorage.getItem("userInfo");
    const userInfo = json ? JSON.parse(json) : null;
    setAuth({
      userInfo,
      status: !!userInfo?.businesses?.length
        ? AUTH_STATUS.SUCCESS
        : AUTH_STATUS.IDLE,
    });
  }, []);

  return (
    <authContext.Provider
      value={{
        auth,
        setAuth: setAuthInfo,
        isAuthenticated,
        isSemiAuthenticated,
        handleLogout,
      }}
    >
      {children}
    </authContext.Provider>
  );
}

function useAuth() {
  const context = useContext(authContext);
  if (!context) {
    throw new Error("useAuth can only be used within <AuthProvider/>");
  }
  return context;
}

export { AuthProvider, useAuth, AUTH_STATUS };
