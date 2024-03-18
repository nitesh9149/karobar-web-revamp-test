import { cookies } from "next/headers";

export function middleware(request) {
  const cookieStore = cookies();
  console.log("middleware", request.url, cookieStore.getAll());
  return null;
}

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico).*)"],
};
