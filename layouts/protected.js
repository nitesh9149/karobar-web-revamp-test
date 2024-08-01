import { BusinessProvider } from "@/context/business";
import { RedirectLoader } from "@/components/redirect-loader";
import { useEffect, useState } from "react";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { snakeToCamelCase } from "@/utils";
import { useRouter } from "next/router";
import { getBusinessDetail } from "@/features/business/services";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";

function ProtectedLayout({ children }) {
  const router = useRouter();
  const { user, isUserLoading } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      isUserLoading: state.isUserLoading,
    }))
  );

  const [featureSetting, setFeatureSetting] = useState(null);
  const isChooseAccountPage = router.pathname === "/choose-account";
  const isAccountSetupPage = router.pathname === "/account-setup";

  useEffect(() => {
    const businessIdx = Cookies.get(BUSINESS_IDX);

    if (businessIdx) {
      getBusinessDetail(businessIdx)
        .then((data) => {
          setFeatureSetting(snakeToCamelCase(data.meta));
        })
        .catch((error) => {
          console.log({ error });
        });
    }
  }, []);

  if (
    (!user && isUserLoading) ||
    (!featureSetting && !isChooseAccountPage && !isAccountSetupPage)
  ) {
    return <RedirectLoader portal={false}>Getting things ready</RedirectLoader>;
  }

  return (
    <BusinessProvider
      featureSetting={featureSetting}
      setFeatureSetting={setFeatureSetting}
    >
      {children}
    </BusinessProvider>
  );
}

const ProtectedLayoutWrapper = (component) => {
  component.getLayout = (page) => <ProtectedLayout>{page}</ProtectedLayout>;
};

export { ProtectedLayout, ProtectedLayoutWrapper };
