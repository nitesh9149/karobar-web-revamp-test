"use server";

import { authConfig } from "@/lib/auth";
import { getServerSession } from "next-auth";

async function getCurrentUser() {
  const { user } = await getServerSession(authConfig);
  return user;
}

export { getCurrentUser };
