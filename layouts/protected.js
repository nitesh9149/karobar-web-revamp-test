import { useAuth } from "@/context/auth";
import { BusinessProvider } from "@/context/business";
import { PreferencesProvider } from "@/context/preference";
import { RedirectLoader } from "@/components/redirect-loader";

function ShowFallbackUntilUserStateIsPopulated({ children }) {
  const { user, isUserLoading } = useAuth();

  if (!user && isUserLoading) {
    return <RedirectLoader portal={false}>Setting up....</RedirectLoader>;
  }

  return children;
}

function ProtectedLayout({ children }) {
  return (
    <ShowFallbackUntilUserStateIsPopulated>
      <PreferencesProvider>
        <BusinessProvider>{children}</BusinessProvider>
      </PreferencesProvider>
    </ShowFallbackUntilUserStateIsPopulated>
  );
}

const ProtectedLayoutWrapper = (component) => {
  component.getLayout = (page) => <ProtectedLayout>{page}</ProtectedLayout>;
};

export { ProtectedLayout, ProtectedLayoutWrapper };
