import { NextResponse } from "next/server";
import { cookies } from "next/headers";

function POST() {
  cookies().delete({ name: "token", httpOnly: true });
  return NextResponse.json({ message: "Logged out Successfully" });
}

export { POST };
