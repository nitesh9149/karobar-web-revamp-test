import a from "axios";

const axios = a.create({
  baseURL: "https://revamp-beta.karobarapp.com/api",
});

const authAxios = a.create({
  baseURL: "https://revamp-beta.karobarapp.com/api",
});

export { axios, authAxios };
