import * as jose from "jose";
import { cookies } from "next/headers";
import { NextRequest, NextResponse } from "next/server";
import { APPLOCK_STATUS, BUSINESS_IDX, TOKEN_KEY } from "./data/constants";
import { isAndroid, isIOS } from "./hooks/use-os";
import { getOtherRegionWebAppUrl } from "./config/region/region-web-app";

const isPage = (req: NextRequest, url: string) =>
  req.nextUrl.pathname.startsWith(url);

async function generateHmacSha256(secret, message) {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign(
    "HMAC",
    key,
    encoder.encode(message),
  );
  return [...new Uint8Array(signature)]
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

async function getUserDetail(token: string) {
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/user/", {
    headers: { Authorization: `Token ${token}` },
  });
  return await response.json();
}

export async function middleware(req: NextRequest) {
  const cookieStore = cookies();
  const token = cookieStore.get(TOKEN_KEY)?.value;
  const userAgent = req.headers.get("user-agent");

  const user = await getUserDetail(token);

  const softBlock = user.soft_block === true;
  const authenticated = Boolean(user?.idx) && !softBlock;
  const isLoginPage = isPage(req, "/login");

  if (!authenticated) {
    if (isLoginPage) return null;
    return NextResponse.redirect(
      new URL(`/login${req.nextUrl.search}`, req.url),
    );
  }

  // only authenticated user request will be handled by code below:

  // Every region shares one backend, so log out users who belong to another
  // country and send them to their own region's web app
  const otherRegionWebAppUrl = getOtherRegionWebAppUrl(user.country?.code);

  if (otherRegionWebAppUrl) {
    const response = NextResponse.redirect(otherRegionWebAppUrl);
    response.cookies.set(TOKEN_KEY, "", {
      maxAge: 0,
      domain: process.env.NEXT_PUBLIC_COOKIE_DOMAIN,
    });
    response.cookies.delete(BUSINESS_IDX);
    response.cookies.delete(APPLOCK_STATUS);
    return response;
  }

  const isPaymentProcessPage = isPage(req, "/payment-process");

  if (isPaymentProcessPage) {
    return null;
  }

  const hasBusinesses = Boolean(user.businesses.length);

  const isAccountSetupPage = isPage(req, "/account-setup");
  const isStaffInvitationPage = isPage(req, "/invitation");

  const invitationCode = isStaffInvitationPage
    ? req.nextUrl.pathname.split("/").at(-1)
    : req.nextUrl.searchParams.get("invitationCode");

  if (!hasBusinesses) {
    if (isAccountSetupPage || (isStaffInvitationPage && invitationCode)) {
      return null;
    } else {
      return NextResponse.redirect(new URL("/account-setup", req.url));
    }
  }

  // only user with business Idx will be handled below:
  const businessIdx = cookieStore.get(BUSINESS_IDX)?.value;

  const businesses = [...user.businesses, ...user.archived_businesses];

  const business = businesses.find(
    (business) => business.business.idx === businessIdx,
  );

  const isChooseAccountPage = isPage(req, "/choose-account");

  if (!business) {
    // We need to clear the business Idx cookie in the client
    // so that It wouldn't make request for role and permission with
    // removed business
    if (invitationCode) {
      if (isStaffInvitationPage) {
        const response = NextResponse.next();
        response.cookies.delete(BUSINESS_IDX);
        return response;
      } else {
        const response = NextResponse.redirect(
          new URL(`/invitation/${invitationCode}`, req.url),
        );
        response.cookies.delete(BUSINESS_IDX);
        return response;
      }
    } else if (!isChooseAccountPage) {
      const response = NextResponse.redirect(
        new URL("/choose-account", req.url),
      );
      response.cookies.delete(BUSINESS_IDX);
      return response;
    } else {
      const response = NextResponse.next();
      response.cookies.delete(BUSINESS_IDX);
      return response;
    }
  }

  // At this point of code business will always be defined
  const isMobileDevice = isIOS(userAgent) || isAndroid(userAgent);

  if (isMobileDevice) {
    const isDownloadMobileAppPage = isPage(req, "/download-app");
    const isMobileInvitationPage = isPage(req, "/mobile-invitation");

    if (isDownloadMobileAppPage || isMobileInvitationPage) {
      return null;
    } else {
      return NextResponse.redirect(new URL("/download-app", req.url));
    }
  }

  // Handle subscription related redirects
  const subscriptionData = business.subscription_data;
  const trialExpired = subscriptionData.trial_expired;
  const subscriptionExpired = subscriptionData.subscription_expired;
  const isTrialUser = Boolean(subscriptionData.trial_user);
  const isWebPaidUser = Boolean(subscriptionData.platform === "all");
  const isUpgradePlanPage = isPage(req, "/upgrade-plan");

  if (isWebPaidUser) {
    if (subscriptionExpired) {
      if (isUpgradePlanPage) {
        return null;
      } else {
        return NextResponse.redirect(new URL("/upgrade-plan", req.url));
      }
    }
  } else {
    if (isTrialUser) {
      if (trialExpired) {
        if (isUpgradePlanPage) {
          return null;
        } else {
          return NextResponse.redirect(new URL("/upgrade-plan", req.url));
        }
      }
    } else {
      if (isUpgradePlanPage) {
        return null;
      } else {
        return NextResponse.redirect(new URL("/upgrade-plan", req.url));
      }
    }
  }

  const isAppLockPage = isPage(req, "/lock");
  const appLockEnabled = user.meta.user_settings.app_lock_enabled;
  const encryptedAppLockStatus = cookieStore.get(APPLOCK_STATUS)?.value;

  let unlock = false;

  const decryptedAppLockStatus = encryptedAppLockStatus
    ? jose.decodeJwt(encryptedAppLockStatus)
    : null;

  if (decryptedAppLockStatus?.unlocked === true) {
    unlock = true;
  } else if (
    decryptedAppLockStatus?.pin &&
    decryptedAppLockStatus?.identifier
  ) {
    const hash = await generateHmacSha256(token, decryptedAppLockStatus.pin);

    if (hash === decryptedAppLockStatus.identifier) {
      unlock = true;
    }
  }

  if (isAppLockPage) {
    if (appLockEnabled) {
      if (unlock) {
        return NextResponse.redirect(new URL("/", req.url));
      } else {
        return null;
      }
    } else {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (appLockEnabled && !unlock) {
    return NextResponse.redirect(new URL("/lock", req.url));
  }

  if (
    isLoginPage ||
    isAccountSetupPage ||
    isChooseAccountPage ||
    isStaffInvitationPage ||
    isUpgradePlanPage
  ) {
    const redirectUrl = new URL("/", req.url);
    redirectUrl.searchParams.delete("referCode");
    return NextResponse.redirect(redirectUrl);
  }

  // Remove referCode query param after login if present
  if (req.nextUrl.searchParams.has("referCode")) {
    const cleanUrl = new URL(req.nextUrl.pathname, req.url);
    req.nextUrl.searchParams.forEach((value, key) => {
      if (key !== "referCode") {
        cleanUrl.searchParams.set(key, value);
      }
    });
    return NextResponse.redirect(cleanUrl);
  }

  return null;
}

export const config = {
  // this make sure that middleware is only run for pages
  matcher: "/((?!api|static|.*\\..*|_next).*)",
};
