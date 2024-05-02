import { useAuth } from "@/context/auth";

function ShowFallbackUntilUserStateIsPopulated({ children }) {
  const { user, isUserLoading } = useAuth();

  if (!user && isUserLoading) {
    return (
      <div className="z-50 fixed inset-0 flex items-center justify-center">
        <p className="text-36 text-primary">Loading...</p>
      </div>
    );
  }

  return children;
}

export { ShowFallbackUntilUserStateIsPopulated };
