import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { TOKEN_KEY } from "./data/constants";

export async function middleware(req) {
  const token = cookies().get(TOKEN_KEY)?.value;

  if (!req.nextUrl.pathname.startsWith("/login") && !token) {
    return NextResponse.redirect(new URL("/login", req.url));
  }

  // TODO: Find better alternative's, making an api call
  // to the server for every route change can lead to bad performance
  // We also need to consider that middleware run's on edge runtime
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/user/", {
    headers: {
      Authorization: `Token ${token}`,
    },
  });

  const user = await response.json();
  console.log({ user });

  const isSemiAuthenticated = Boolean(user?.idx && !user?.businesses?.length);
  const isAuthenticated = Boolean(user?.idx && user?.businesses?.length);
  console.log({ isSemiAuthenticated, isAuthenticated });

  const isAccountSetupPage = req.nextUrl.pathname.startsWith("/account-setup");
  const isAuthPage = req.nextUrl.pathname.startsWith("/login");

  if (isSemiAuthenticated) {
    if (!isAccountSetupPage) {
      return NextResponse.redirect(new URL("/account-setup", req.url));
    }
    return null;
  } else {
    if (isAccountSetupPage) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
  }

  if (isAuthPage) {
    if (isAuthenticated) {
      return NextResponse.redirect(new URL("/", req.url));
    }
    return null;
  }

  if (!isAuthenticated) {
    console.log("this is being called");
    return NextResponse.redirect(new URL("/login", req.url));
  }
  return null;
}

export const config = {
  // this make sure that middleware is only run for pages
  matcher: "/((?!api|static|.*\\..*|_next).*)",
};
