import { authAxios } from "@/lib/axios";

async function getPartiesList() {
  const response = await authAxios.get("/parties/");
  return response.data;
}

async function getPartyCategories() {
  const response = await authAxios.get("/party-categories/");
  return response.data;
}

export { getPartiesList, getPartyCategories };
