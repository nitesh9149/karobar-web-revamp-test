import { authAxios } from "@/lib/axios";

function getReferAndEarn() {
  return async () => {
    const response = await authAxios.get("/refer-and-earn/");
    return response.data;
  };
}

function getWithdrawalHistory(params) {
  return async () => {
    const response = await authAxios.get(
      "/refer-and-earn/withdrawal-requests/",
      {
        params: { ...params },
      }
    );
    return response.data;
  };
}

async function requestWithdrawal(payload) {
  const response = await authAxios.post(
    "/refer-and-earn/withdrawal-requests/",
    payload
  );
  return response.data;
}

async function sendReminder(payload) {
  const response = await authAxios.post(
    "/engagements/reminders/remind-friend/",
    payload
  );
  return response.data;
}
export {
  getReferAndEarn,
  getWithdrawalHistory,
  requestWithdrawal,
  sendReminder,
};
