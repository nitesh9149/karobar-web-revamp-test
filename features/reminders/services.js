import { authAxios } from "@/lib/axios";
import { sleep } from "@/utils";

function getReminders(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/engagements/reminders/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

async function addReminder(payload) {
  const response = await authAxios.post("/engagements/reminders/", payload);
  return response.data;
}

async function editReminder({ idx, ...payload }) {
  const response = await authAxios.patch(
    `/engagements/reminders/${idx}/`,
    payload
  );
  return response.data;
}

async function deleteReminder(idx) {
  const response = await authAxios.delete(`/engagements/reminders/${idx}/`);
  return response.data;
}

export { getReminders, addReminder, editReminder, deleteReminder };
