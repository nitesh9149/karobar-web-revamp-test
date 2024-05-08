import { BUSINESS_IDX } from "@/data/constants";
import { authAxios } from "@/lib/axios";
import Cookies from "js-cookie";

async function getPartiesList() {
  const businessId = Cookies.get(BUSINESS_IDX);
  const response = await authAxios.get("/parties/", {
    headers: {
      "X-Business-Idx": businessId,
    },
  });
  return response.data;
}

export { getPartiesList };
