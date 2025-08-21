import Cookies from "js-cookie";
import a, { CreateAxiosDefaults, InternalAxiosRequestConfig } from "axios";

import { BUSINESS_HEADER_KEY, BUSINESS_IDX, TOKEN_KEY } from "@/data/constants";
import { region } from "@/config/region";

function attachLanguageCode(req: InternalAxiosRequestConfig<any>) {
  // Access the language being selected using cookies and attach to request headers
  const languageCode = (
    Cookies.get("i18next") ?? region.defaultLanguage.languageCode
  )?.split("-")?.[0];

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
