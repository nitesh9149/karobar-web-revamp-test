import { RedirectLoader } from "@/components/redirect-loader";
import { Fragment, useEffect } from "react";
import { useRouter } from "next/router";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { useBusinessStore } from "@/stores/business";

function ProtectedLayout({ children }) {
  const router = useRouter();

  const { user, isUserLoading } = useUserStore(
    useShallow((state) => ({
      user: state.user,
      isUserLoading: state.isUserLoading,
    }))
  );

  const { prepareForBusinessSwitch, business, fetchAndPopulateBusinessStore } =
    useBusinessStore(
      useShallow((state) => ({
        business: state.business,
        prepareForBusinessSwitch: state.prepareForBusinessSwitch,
        fetchAndPopulateBusinessStore: state.fetchAndPopulateBusinessStore,
      }))
    );

  const isChooseAccountPage = router.pathname === "/choose-account";
  const isAccountSetupPage = router.pathname === "/account-setup";

  useEffect(() => {
    fetchAndPopulateBusinessStore();
  }, [fetchAndPopulateBusinessStore]);

  if (
    (!user && isUserLoading) ||
    (!business && !isChooseAccountPage && !isAccountSetupPage)
  ) {
    return <RedirectLoader portal={false}>Getting things ready</RedirectLoader>;
  }

  return (
    <Fragment>
      {prepareForBusinessSwitch && (
        <RedirectLoader>Switching Business...</RedirectLoader>
      )}
      {children}
    </Fragment>
  );
}

const ProtectedLayoutWrapper = (component) => {
  component.getLayout = (page) => <ProtectedLayout>{page}</ProtectedLayout>;
};

export { ProtectedLayout, ProtectedLayoutWrapper };
