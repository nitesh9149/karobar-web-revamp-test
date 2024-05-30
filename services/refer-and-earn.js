import { authAxios } from "@/lib/axios";

function getReferAndEarn() {
  return async () => {
    const response = await authAxios.get("/refer-and-earn/");
    return response.data;
  };
}
export { getReferAndEarn };
