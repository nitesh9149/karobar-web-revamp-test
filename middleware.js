import * as jose from "jose";
import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { APPLOCK_STATUS, BUSINESS_IDX, TOKEN_KEY } from "./data/constants";

const isPage = (req, url) => req.nextUrl.pathname.startsWith(url);

async function getUserDetail(token) {
  const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/user/", {
    headers: { Authorization: `Token ${token}` },
  });
  return await response.json();
}

export async function middleware(req) {
  const cookieStore = cookies();
  const token = cookieStore.get(TOKEN_KEY)?.value;

  const user = await getUserDetail(token);
  const softBlock = user.soft_block === true;
  const authenticated = Boolean(user?.idx) && !softBlock;

  const isLoginPage = isPage(req, "/login");

  if (!authenticated) {
    if (isLoginPage) return null;
    return NextResponse.redirect(
      new URL(`/login${req.nextUrl.search}`, req.url)
    );
  }

  // only authenticated user request will be handled by code below:
  const hasBusinesses = Boolean(user.businesses.length);
  const isAccountSetupPage = isPage(req, "/account-setup");
  const isStaffInvitationPage = isPage(req, "/invitation");
  const invitationCode = req.nextUrl.pathname.split("/").at(-1);

  if (!hasBusinesses) {
    if (isAccountSetupPage || (isStaffInvitationPage && invitationCode)) {
      return null;
    } else {
      return NextResponse.redirect(new URL("/account-setup", req.url));
    }
  }

  // only user with business Idx will be handled below:
  const businessIdx = cookieStore.get(BUSINESS_IDX)?.value;
  const business = user.businesses.find(
    (business) => business.business.idx === businessIdx
  );

  const isChooseAccountPage = isPage(req, "/choose-account");

  if (!business) {
    if (invitationCode && isStaffInvitationPage) {
      return null;
    } else if (!isChooseAccountPage) {
      return NextResponse.redirect(new URL("/choose-account", req.url));
    } else {
      return null;
    }
  }

  // Handle subscription related redirects
  const subscription = user.subscription;
  const trialExpired = user.trial_expired;
  const subscriptionExpired = user.subscription_expired;
  const isTrialUser = Boolean(subscription === "free" && user.trial_user);
  const isUpgradePlanPage = isPage(req, "/upgrade-plan");

  console.log({
    subscription,
    trialExpired,
    subscriptionExpired,
    isTrialUser,
    isUpgradePlanPage,
  });

  if (subscription === "paid" && subscriptionExpired) {
    if (isUpgradePlanPage) {
      return null;
    } else {
      return NextResponse.redirect(new URL("/upgrade-plan", req.url));
    }
  }

  if (subscription !== "paid") {
    if (isTrialUser && trialExpired) {
      if (isUpgradePlanPage) {
        return null;
      } else {
        return NextResponse.redirect(new URL("/upgrade-plan", req.url));
      }
    }

    if (!isTrialUser) {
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
  const decryptedAppLockStatus = encryptedAppLockStatus
    ? jose.decodeJwt(encryptedAppLockStatus)
    : null;

  if (isAppLockPage) {
    if (appLockEnabled) {
      if (decryptedAppLockStatus?.unlocked) {
        return NextResponse.redirect(new URL("/", req.url));
      } else {
        return null;
      }
    } else {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  if (appLockEnabled && !decryptedAppLockStatus?.unlocked) {
    return NextResponse.redirect(new URL("/lock", req.url));
  }

  if (
    isLoginPage ||
    isAccountSetupPage ||
    isChooseAccountPage ||
    isStaffInvitationPage ||
    isUpgradePlanPage
  ) {
    return NextResponse.redirect(new URL("/", req.url));
  }

  return null;
}

// export async function middleware(req) {
//   const cookieStore = cookies();

//   // Accessing all the relevant values
//   const token = cookieStore.get(TOKEN_KEY)?.value;
//   const businessIdx = cookies().get(BUSINESS_IDX)?.value;
//   const encryptedAppLockStatus = cookies().get(APPLOCK_STATUS)?.value;

//   // middleware will not run often So there will be no any issue for fetching user
//   const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/user/", {
//     headers: { Authorization: `Token ${token}` },
//   });

//   const user = await response?.json();
//   const softBlock = user?.soft_block == true;
//   const appLockEnabled = user?.meta?.user_settings?.app_lock_enabled;

//   const isSettingUpAccount = Boolean(
//     user?.idx && !user?.businesses?.length && !softBlock
//   );

//   const isAuthenticated = Boolean(
//     user?.idx && user?.businesses?.length && !softBlock
//   );

//   const isAuthPage = req.nextUrl.pathname.startsWith("/login");
//   const isAccountSetupPage = req.nextUrl.pathname.startsWith("/account-setup");
//   const isStaffInvitationPage = req.nextUrl.pathname.startsWith("/invitation");
//   const invitationCode = req.nextUrl.pathname.split("/").at(-1);

//   if (isSettingUpAccount) {
//     if (isStaffInvitationPage && invitationCode) {
//       return null;
//     } else if (!isAccountSetupPage) {
//       return NextResponse.redirect(new URL("/account-setup", req.url));
//     } else {
//       return null;
//     }
//   }

//   if (isAuthenticated && isAccountSetupPage) {
//     return NextResponse.redirect(new URL("/", req.url));
//   }

//   if (isAuthenticated && isAuthPage) {
//     return NextResponse.redirect(new URL("/", req.url));
//   }

//   if (!isAuthenticated) {
//     if (!isAuthPage) {
//       return NextResponse.redirect(
//         new URL(`/login${req.nextUrl.search}`, req.url)
//       );
//     }

//     return null;
//   }

//   const isChooseAccountPage =
//     req.nextUrl.pathname.startsWith("/choose-account");

//   const business = user.businesses.find(
//     (business) => business.business.idx === businessIdx
//   );

//   if (!business) {
//     if (invitationCode && isStaffInvitationPage) {
//       return null;
//     }
//     if (!isChooseAccountPage) {
//       return NextResponse.redirect(new URL("/choose-account", req.url));
//     }
//   }

//   if (business && (isChooseAccountPage || isStaffInvitationPage)) {
//     return NextResponse.redirect(new URL("/", req.url));
//   }

//   const isAppLockPage = req.nextUrl.pathname.startsWith("/lock");

//   const decryptedAppLockStatus = encryptedAppLockStatus
//     ? jose.decodeJwt(encryptedAppLockStatus)
//     : null;

//   if (!appLockEnabled && isAppLockPage) {
//     return NextResponse.redirect(new URL("/", req.url));
//   }

//   if (
//     business &&
//     appLockEnabled &&
//     !decryptedAppLockStatus?.unlocked &&
//     !isAppLockPage
//   ) {
//     return NextResponse.redirect(new URL("/lock", req.url));
//   }

//   if (
//     isAppLockPage &&
//     business &&
//     appLockEnabled &&
//     decryptedAppLockStatus?.unlocked
//   ) {
//     return NextResponse.redirect(new URL("/", req.url));
//   }

//   return null;
// }

export const config = {
  // this make sure that middleware is only run for pages
  matcher: "/((?!api|static|.*\\..*|_next).*)",
};
