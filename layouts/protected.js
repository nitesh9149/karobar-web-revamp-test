import { useAuth } from "@/context/auth";
import { BusinessProvider } from "@/context/business";
import { PreferencesProvider } from "@/context/preference";
import { RedirectLoader } from "@/components/redirect-loader";
import { useEffect, useState } from "react";
import { getBusinessDetail } from "@/services/business";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { snakeToCamelCase } from "@/utils";
import { useRouter } from "next/router";

function ProtectedLayout({ children }) {
  const router = useRouter();
  const { user, isUserLoading } = useAuth();

  const [featureSettings, setFeatureSettings] = useState(null);
  const isChooseAccountPage = router.pathname === "/choose-account";

  useEffect(() => {
    const businessIdx = Cookies.get(BUSINESS_IDX);

    if (businessIdx) {
      getBusinessDetail(businessIdx)
        .then((data) => {
          setFeatureSettings(snakeToCamelCase(data.meta));
        })
        .catch((error) => {
          console.log({ error });
        });
    }
  }, []);

  if ((!user && isUserLoading) || (!featureSettings && !isChooseAccountPage)) {
    return <RedirectLoader portal={false}>Setting up....</RedirectLoader>;
  }

  return (
    <PreferencesProvider>
      <BusinessProvider
        featureSettings={featureSettings}
        setFeatureSettings={setFeatureSettings}
      >
        {children}
      </BusinessProvider>
    </PreferencesProvider>
  );
}

const ProtectedLayoutWrapper = (component) => {
  component.getLayout = (page) => <ProtectedLayout>{page}</ProtectedLayout>;
};

export { ProtectedLayout, ProtectedLayoutWrapper };
