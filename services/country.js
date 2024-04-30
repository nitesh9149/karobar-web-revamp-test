import { authAxios, axios } from "@/lib/axios";

async function getCountriesList() {
  const response = await authAxios.get("/core/countries/");
  return response.data;
}

async function getProvincesByCountryCode(params) {
  const response = await axios.get("/locations/municipalities/", { params });
  return response.data;
}

export { getCountriesList, getProvincesByCountryCode };
