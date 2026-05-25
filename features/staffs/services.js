import { authAxios } from "@/lib/axios";

function getStaffs(extraParams) {
  return async ({ pageParam } = {}) => {
    const response = await authAxios.get("/staffs/", {
      params: { page: pageParam, ...extraParams },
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

function getPermissions(params) {
  return async () => {
    const response = await authAxios.get("/permissions/", {
      params: { ...params },
    });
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

async function getInvitationDetail(invitationCode) {
  const response = await authAxios.get("/staffs/invitation-detail/", {
    params: { invitation_code: invitationCode },
  });
  return response.data;
}

async function handleStaffInvitation(params, payload) {
  const response = await authAxios.post("/staffs/handle-invitation/", payload, {
    params,
  });
  return response?.data;
}

async function handleStaffLeave() {
  const response = await authAxios.delete("/staffs/leave-business/");
  return response?.data;
}

export {
  createStaff,
  updateStaff,
  getStaffs,
  getInvitationDetail,
  getStaffDetail,
  getPermissions,
  deleteStaff,
  handleStaffLeave,
  handleStaffInvitation,
};
