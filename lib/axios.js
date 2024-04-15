import a from "axios";
import { isBrowser } from "framer-motion";
import { getSession } from "next-auth/react";
import { getServerSession } from "./session";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const axios = a.create({
  baseURL: API_URL,
});

const authAxios = a.create({
  baseURL: API_URL,
});

authAxios.interceptors.request.use(
  async function (config) {
    const session = isBrowser ? await getSession() : await getServerSession();
    const token = session?.user?.token;
    if (token) {
      config.headers.Authorization = `Token ${token}`;
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

export { axios, authAxios };
