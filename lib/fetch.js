import { isBrowser } from "@/utils";
import { getSession } from "next-auth/react";
import { getServerSession } from "./session";

async function customFetch(
  endpoint,
  { data, method, headers: customHeaders, ...customConfig }
) {
  const isFormData = data instanceof FormData;
  const config = {
    method: method ?? (data ? "POST" : "GET"),
    body: isFormData ? data : data ? JSON.stringify(data) : undefined,
    headers: {
      ...(isFormData ? {} : { "Content-type": "application/json" }),
      ...customHeaders,
    },
    ...customConfig,
  };

  const response = await fetch(
    `${process.env.NEXT_PUBLIC_API_URL}${endpoint}`,
    config
  );

  const json = await response.json();
  if (response.ok) {
    return json;
  } else {
    return Promise.reject(json);
  }
}

async function authFetch(
  url,
  { headers: customHeaders, ...customConfig } = {}
) {
  const session = isBrowser ? await getSession() : await getServerSession();
  const token = session?.user?.token;

  let config = {};

  if (token) {
    config.Authorization = `Token ${token}`;
  }

  return customFetch(url, {
    headers: {
      ...customHeaders,
      ...config,
    },
    ...customConfig,
  });
}

export { customFetch, authFetch };
