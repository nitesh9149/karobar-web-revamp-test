import { customFetch } from "@/lib/fetch";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";

async function POST(req) {
  try {
    const { via, ...body } = await req.json();

    let user;

    if (via === "qr") {
      user = { token: body.token };
    } else {
      let relativeUrl;

      switch (via) {
        case "google": {
          relativeUrl = "/oauth/google/";
          break;
        }
        case "facebook": {
          relativeUrl = "/oauth/facebook/";
        }
        default: {
          relativeUrl = "/oauth/otp-login/";
          break;
        }
      }

      user = await customFetch(relativeUrl, {
        data: body,
      });
    }

    cookies().set({
      name: "token",
      value: user.token,
      httpOnly: true,
    });

    return NextResponse.json({ user }, { status: 201 });
  } catch (error) {
    // we are not handling any error's we are just passing the errors sent by the actual api
    return NextResponse.json(error, { status: error?.status_code || 400 });
  }
}

export { POST };
