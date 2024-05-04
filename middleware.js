import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { BUSINESS_IDX, TOKEN_KEY } from "./data/constants";
import { profileTypes } from "./components/profile-type-radio-group";

export async function middleware(req) {
  const cookieStore = cookies();
  const token = cookieStore.get(TOKEN_KEY)?.value;
  const businessIdx = cookies().get(BUSINESS_IDX)?.value;
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/user/", {
    headers: { Authorization: `Token ${token}` },
  });
  const user = await response.json();
  // TODO: build a proper mental model for logical operator's  and short circuiting on them
  const isSettingUpAccount = Boolean(user?.idx && !user?.businesses?.length);
  const isAuthenticated = Boolean(user?.idx && user?.businesses?.length);
  const isAuthPage = req.nextUrl.pathname.startsWith("/login");
  const isAccountSetupPage = req.nextUrl.pathname.startsWith("/account-setup");
  console.log({
    token,
    user,
    businessIdx,
    isAuthenticated,
    isAccountSetupPage,
    isSettingUpAccount,
    pathname: req.nextUrl.pathname,
  });
  if (isSettingUpAccount) {
    if (!isAccountSetupPage) {
      return NextResponse.redirect(new URL("/account-setup", req.url));
    } else {
      return null;
    }
  }
  if (isAuthenticated && isAuthPage) {
    return NextResponse.redirect(new URL("/", req.url));
  }
  if (!isAuthenticated) {
    if (!isAuthPage) {
      return NextResponse.redirect(new URL("/login", req.url));
    }
    return null;
  }
  // permission based redirect's
  const businessProfileType = (
    businessIdx
      ? user.businesses.find(
          (business) => business.business.idx === businessIdx
        )
      : user.businesses[0]?.business
  ).profile_type;
  if (businessProfileType === profileTypes[1].type) {
    const restrictedRoutes = [
      "/inventory/",
      "/sales/",
      "/purchase/",
      "/manage-staffs",
      "/import-data/",
      "/refer-and-earn",
      "/recycle-bin",
    ];
    const isRestricted = restrictedRoutes.some((route) =>
      req.nextUrl.pathname.startsWith(route)
    );
    if (isRestricted) return NextResponse.redirect(new URL("/", req.url));
  }
  return null;
}

export const config = {
  // this make sure that middleware is only run for pages
  matcher: "/((?!api|static|.*\\..*|_next).*)",
};
