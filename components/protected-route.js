// "use client";
// import { useAuth } from "@/context/auth";
// import { useRouter } from "next/navigation";
// import { useEffect } from "react";

function ProtectedRoute({ children }) {
  // const router = useRouter();
  // const { auth } = useAuth();

  // useEffect(() => {
  //   if (!auth) {
  //     router.push("/login");
  //   }
  // }, [auth, router]);

  return children;
  // return auth ? (
  //   children
  // ) : (
  //   <div className="h-full grid place-content-center">
  //     <h1 className="text-32 text-primary">loading....</h1>
  //   </div>
  // );
}

export { ProtectedRoute };
