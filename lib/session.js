"use server";

import { authConfig } from "@/lib/auth";
import { getServerSession as get } from "next-auth";

async function getServerSession() {
  const session = await get(authConfig);
  return session;
}

export { getServerSession };
