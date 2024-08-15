import { authAxios } from "@/lib/axios";

async function getReminders(params) {
  const response = await authAxios.get("/engagements/reminders/", { params });
  return response.data;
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
