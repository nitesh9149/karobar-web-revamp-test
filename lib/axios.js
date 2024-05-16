<<<<<<< HEAD
import { BUSINESS_HEADER_KEY, BUSINESS_IDX, TOKEN_KEY } from "@/data/constants";
=======
import { BUSINESS_IDX, TOKEN_KEY } from "@/data/constants";
>>>>>>> 189d7a7ebc0d9bb60331861c7e9e7e52f147e589
import a from "axios";
import Cookies from "js-cookie";

const API_URL = process.env.NEXT_PUBLIC_API_URL;

const axios = a.create({
  baseURL: API_URL,
});

const authAxios = a.create({
  baseURL: API_URL,
});

authAxios.interceptors.request.use(
  (req) => {
    const token = Cookies.get(TOKEN_KEY);
    const businessIdx = Cookies.get(BUSINESS_IDX);
<<<<<<< HEAD
=======

    if (businessIdx) {
      req.headers["X-Business-Idx"] = businessIdx;
    }

>>>>>>> 189d7a7ebc0d9bb60331861c7e9e7e52f147e589
    if (token) {
      req.headers.Authorization = `Token ${token}`;
    }
    if (businessIdx) {
      req.headers[BUSINESS_HEADER_KEY] = `${businessIdx}`;
    }
    return req;
  },
  (error) => Promise.reject(error)
);

authAxios.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(error)
);

export { axios, authAxios };
