import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import {
  APPLOCK_STATUS,
  BUSINESS_IDX,
  PROFILE_TYPES,
  TOKEN_KEY,
} from "./data/constants";
import * as jose from "jose";

export async function middleware(req) {
  const cookieStore = cookies();

  // Accessing all the relevant values
  const token = cookieStore.get(TOKEN_KEY)?.value;
  const businessIdx = cookies().get(BUSINESS_IDX)?.value;
  const encryptedAppLockStatus = cookies().get(APPLOCK_STATUS)?.value;

  // middleware will not run often So there will be no any issue for fetching user
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/user/", {
    headers: { Authorization: `Token ${token}` },
  });

  const user = await response?.json();
  const appLockEnabled = user?.meta?.user_settings?.app_lock_enabled;

  const isSettingUpAccount = Boolean(user?.idx && !user?.businesses?.length);
  const isAuthenticated = Boolean(user?.idx && user?.businesses?.length);

  const isAuthPage = req.nextUrl.pathname.startsWith("/login");
  const isAccountSetupPage = req.nextUrl.pathname.startsWith("/account-setup");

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

  const isChooseAccountPage =
    req.nextUrl.pathname.startsWith("/choose-account");

  const business = user.businesses.find(
    (business) => business.business.idx === businessIdx
  );

  if (!business && !isChooseAccountPage) {
    return NextResponse.redirect(new URL("/choose-account", req.url));
  }

  if (business && isChooseAccountPage) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const isAppLockPage = req.nextUrl.pathname.startsWith("/lock");

  const decryptedAppLockStatus = encryptedAppLockStatus
    ? jose.decodeJwt(encryptedAppLockStatus)
    : null;

  if (!appLockEnabled && isAppLockPage) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  if (
    business &&
    appLockEnabled &&
    !decryptedAppLockStatus?.unlocked &&
    !isAppLockPage
  ) {
    return NextResponse.redirect(new URL("/lock", req.url));
  }

  console.log({
    isAppLockPage,
    business: Boolean(business),
    appLockEnabled,
    decryptedAppLockStatus,
    unlocked: decryptedAppLockStatus?.unlocked,
  });

  if (
    isAppLockPage &&
    business &&
    appLockEnabled &&
    decryptedAppLockStatus?.unlocked
  ) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  const businessProfileType = business?.business?.profile_type;

  if (businessProfileType === PROFILE_TYPES.PERSONAL) {
    const restrictedRoutes = [
      "/inventory/",
      "/sales/",
      "/purchase/",
      "/manage-staffs",
      "/import-data/",
      "/refer-and-earn",
      "/recycle-bin",
      "/settings/business-profile",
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
