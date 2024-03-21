import a from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const axios = a.create({
  baseURL: API_URL,
});

const authAxios = a.create({
  baseURL: API_URL,
});

authAxios.interceptors.request.use(
  function (config) {
    const json = localStorage.getItem("userInfo");
    const userInfo = json ? JSON.parse(json) : null;
    if (userInfo.token) {
      config.headers.Authorization = `Token ${userInfo?.token}`;
    }
    return config;
  },
  function (error) {
    return Promise.reject(error);
  }
);

export { axios, authAxios };
