import { authAxios } from "@/lib/axios";

function getStaffs() {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/staffs/", {
      params: { page: pageParam },
    });
    return response.data;
  };
}
function getStaffDetail(idx) {
  return async () => {
    const response = await authAxios.get(`/staffs/${idx}`);
    return response.data;
  };
}
function getPermissions() {
  return async () => {
    const response = await authAxios.get("/permissions/");
    return response.data;
  };
}
async function createStaff(payload) {
  const response = await authAxios.post("/staffs/", payload);
  return response.data;
}
async function updateStaff({ idx, ...payload }) {
  const response = await authAxios.patch(`/staffs/${idx}/`, payload);
  return response.data;
}
async function deleteStaff(idx) {
  const response = await authAxios.delete(`/staffs/${idx}/`);
  return response.data;
}
export {
  createStaff,
  updateStaff,
  getStaffs,
  getStaffDetail,
  getPermissions,
  deleteStaff,
};
