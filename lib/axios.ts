import Cookies from "js-cookie";
import { i18n } from "next-i18next";
import a, { CreateAxiosDefaults, InternalAxiosRequestConfig } from "axios";

import { BUSINESS_HEADER_KEY, BUSINESS_IDX, TOKEN_KEY } from "@/data/constants";

function attachLanguageCode(req: InternalAxiosRequestConfig<any>) {
  // Resolved language will be in this format languageCode-countryCode
  // we can split string using "-" seperator and access the first element in the array to get
  // only the language code
  const languageCode = i18n?.resolvedLanguage?.split("-")?.at(0);

  if (languageCode) {
    req.headers["Accept-Language"] = languageCode;
  }
}

const config: CreateAxiosDefaults = {
  baseURL: process.env.NEXT_PUBLIC_API_URL,
};

const axios = a.create(config);

axios.interceptors.request.use(
  (req) => {
    attachLanguageCode(req);
    return req;
  },
  (error) => Promise.reject(error),
);

axios.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error),
);

const authAxios = a.create(config);

authAxios.interceptors.request.use(
  (req) => {
    const token = Cookies.get(TOKEN_KEY);
    const businessIdx = Cookies.get(BUSINESS_IDX);

    attachLanguageCode(req);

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
