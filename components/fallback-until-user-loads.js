import { useAuth } from "@/context/auth";
import { RedirectLoader } from "./redirect-loader";

function ShowFallbackUntilUserStateIsPopulated({ children }) {
  const { user, isUserLoading } = useAuth();

  if (!user && isUserLoading) {
    return <RedirectLoader portal={false}>Setting up....</RedirectLoader>;
  }

  return children;
}

export { ShowFallbackUntilUserStateIsPopulated };
