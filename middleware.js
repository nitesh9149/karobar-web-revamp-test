import { withAuth } from "next-auth/middleware";
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";

export default withAuth(
  async function middleware(req) {
    const token = await getToken({ req });
    console.log({ token });

    const isSemiAuthenticated = Boolean(
      token?.idx && !token?.businesses?.length
    );
    const isAuthenticated = Boolean(token?.idx && token?.businesses?.length);

    const isAccountSetupPage =
      req.nextUrl.pathname.startsWith("/account-setup");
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
      return NextResponse.redirect(new URL("/login", req.url));
    }

    return null;
  },

  {
    callbacks: {
      async authorized() {
        // https://github.com/shadcn-ui/taxonomy/blob/main/middleware.ts
        // This is a work-around for handling redirect on auth pages.
        // We return true here so that the middleware function above
        // is always called.
        return true;
      },
    },
  }
);

export const config = {
  // this make sure that middleware is only run for pages
  matcher: "/((?!api|static|.*\\..*|_next).*)",
};
