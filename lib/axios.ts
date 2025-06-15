import { BUSINESS_HEADER_KEY, BUSINESS_IDX, TOKEN_KEY } from "@/data/constants";
import a, { CreateAxiosDefaults } from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const config: CreateAxiosDefaults = { baseURL: API_URL };

const axios = a.create(config);
const authAxios = a.create(config);

authAxios.interceptors.request.use(
  (req) => {
    const token = Cookies.get(TOKEN_KEY);
    const businessIdx = Cookies.get(BUSINESS_IDX);

    console.log({ token, businessIdx });

    if (businessIdx) {
      req.headers["X-Business-Idx"] = businessIdx;
    }

    if (token) {
      req.headers.Authorization = `Token ${token}`;
    }
    if (businessIdx) {
      req.headers[BUSINESS_HEADER_KEY] = `${businessIdx}`;
    }
    return req;
  },
  (error) => Promise.reject(error),
);

authAxios.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);

export { axios, authAxios };
