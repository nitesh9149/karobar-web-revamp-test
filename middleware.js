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

// export async function middleware(req) {
//   const cookieStore = cookies();

//   const token = cookieStore.get(TOKEN_KEY)?.value;
//   console.log(req.nextUrl.pathname, token);

//   if (!req.nextUrl.pathname.startsWith("/login") && !token) {
//     return NextResponse.redirect(new URL("/login", req.url));
//   }
//   // TODO: Find better alternative's, making an api call
//   // to the server for every route change can lead to bad performance
//   const response = await fetch(process.env.NEXT_PUBLIC_API_URL + "/user/", {
//     headers: {
//       Authorization: `Token ${token}`,
//     },
//   });
//   const user = await response.json();
//   console.log({ user });

//   // authenticated related redirect's
//   const isSemiAuthenticated = Boolean(user?.idx && !user?.businesses?.length);
//   const isAuthenticated = Boolean(user?.idx && user?.businesses?.length);
//   const isAccountSetupPage = req.nextUrl.pathname.startsWith("/account-setup");
//   const isAuthPage = req.nextUrl.pathname.startsWith("/login");

//   if (isSemiAuthenticated) {
//     if (!isAccountSetupPage) {
//       return NextResponse.redirect(new URL("/account-setup", req.url));
//     }
//     return null;
//   } else {
//     if (isAccountSetupPage) {
//       return NextResponse.redirect(new URL("/login", req.url));
//     }
//   }
//   if (isAuthPage) {
//     if (isAuthenticated) {
//       return NextResponse.redirect(new URL("/", req.url));
//     }
//     return null;
//   }

//   if (!isAuthenticated) {
//     return NextResponse.redirect(new URL("/login", req.url));
//   }

//   // permission based redirect's
//   const businessIdx = cookieStore.get(BUSINESS_IDX)?.value;

//   const businessProfileType = user.businesses.find(
//     (business) => business.idx === businessIdx
//   ).profile_type;

//   console.log({ businessProfileType });

//   if (businessProfileType === profileTypes[1].type) {
//     const restrictedRoutes = [
//       "/parties",
//       "/inventory/",
//       "/sales/",
//       "/purchase/",
//       "/manage-staffs",
//       "/import-data/",
//       "/refer-and-earn",
//       "/recycle-bin",
//     ];

//     const isRestricted = restrictedRoutes.some((route) =>
//       req.nextUrl.pathname.startsWith(route)
//     );
//     console.log({ isRestricted });

//     if (isRestricted) return NextResponse.redirect(new URL("/", req.url));
//   }
//   return null;
// }

export const config = {
  // this make sure that middleware is only run for pages
  matcher: "/((?!api|static|.*\\..*|_next).*)",
};
