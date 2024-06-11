import { authAxios } from "@/lib/axios";

async function getStaffList() {
  const response = await authAxios.get("/staffs/search-staffs/");
  return response.data;
}

export { getStaffList };
