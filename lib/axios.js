import a from "axios";
import { getSession } from "next-auth/react";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const axios = a.create({
  baseURL: API_URL,
});

const authAxios = a.create({
  baseURL: API_URL,
});

authAxios.interceptors.request.use(
  async function (config) {
    const { user } = await getSession();
    if (user.token) {
      config.headers.Authorization = `Token ${user?.token}`;
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

export { axios, authAxios };
