import { authAxios } from "@/lib/axios";

function getReferAndEarnSummary() {
  return async () => {
    const response = await authAxios.get("/refer-and-earn/summary/");
    return response.data;
  };
}

function getReferAndEarnEarnings(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/refer-and-earn/earnings/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getWithdrawalHistory(params) {
  return async () => {
    const response = await authAxios.get(
      "/refer-and-earn/withdrawal-requests/",
      {
        params: { ...params },
      },
    );
    return response.data;
  };
}

async function requestWithdrawal(payload) {
  const response = await authAxios.post(
    "/refer-and-earn/withdrawal-requests/",
    payload,
  );
  return response.data;
}

async function sendReminder(payload) {
  const response = await authAxios.post(
    "/engagements/reminders/remind-friend/",
    payload,
  );
  return response.data;
}
export {
  getReferAndEarnSummary,
  getWithdrawalHistory,
  requestWithdrawal,
  sendReminder,
  getReferAndEarnEarnings,
};
