"use server";
import { authConfig } from "@/config/auth";
import { getServerSession } from "next-auth";

async function getCurrentUser() {
  const { user } = await getServerSession(authConfig);
  return user;
}

export { getCurrentUser };
