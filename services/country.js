import { authAxios } from "@/lib/axios";

async function getCountriesList() {
  const response = await authAxios.get("/core/countries/");
  return response.data;
}

export { getCountriesList };
