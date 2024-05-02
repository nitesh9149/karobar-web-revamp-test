import { authAxios } from "@/lib/axios";

async function getCountriesList() {
  const response = await authAxios.get("/core/countries/");
  return response.data;
}

function getProvinces(params) {
  return async () => {
    const response = await authAxios.get("/locations/provinces/", { params });
    return response.data;
  };
}

function getDistricts(params) {
  return async () => {
    const response = await authAxios.get("/locations/districts/", { params });
    return response.data;
  };
}

function getMunicipalities(params) {
  return async () => {
    const response = await authAxios.get("/locations/municipalities/", {
      params,
    });
    return response.data;
  };
}

export { getCountriesList, getProvinces, getDistricts, getMunicipalities };
