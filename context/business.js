import React, { Fragment, createContext, useContext, useState } from "react";
import { useAuth } from "./auth";
import Cookies from "js-cookie";
import { BUSINESS_IDX, FEATURE_SETTING_KEY } from "@/data/constants";
import { snakeToCamelCase } from "@/utils";
import { getBusinessDetail } from "@/services/business";
import { useToast } from "@/hooks/use-toast";
import { RedirectLoader } from "@/components/redirect-loader";
import { useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/router";

const BusinessContext = createContext(null);

function BusinessProvider({ children, featureSetting, setFeatureSetting }) {
  const { user } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const queryClient = useQueryClient();
  const [prepareForBusinessSwitch, setPrepareForBusinessSwitch] =
    useState(false);

  const [business, setBusiness] = useState(() => {
    const businessIdx = Cookies.get(BUSINESS_IDX);
    const businesses = user.businesses;
    if (!businessIdx) return null;
    return businesses.find((business) => business.business.idx === businessIdx);
  });

  async function setBusinessInfo(data) {
    const formattedData = snakeToCamelCase(data);
    console.log("inside setBusinessInfo", { formattedData });

    if (formattedData.business.idx !== business?.business.idx) {
      try {
        setPrepareForBusinessSwitch(true);

        const businessDetail = await getBusinessDetail(
          formattedData.business.idx
        );

        const formattedBusinessDetail = snakeToCamelCase(businessDetail);

        setFeatureSetting(formattedBusinessDetail.meta);
        console.log(
          "this value is being used to update business",
          formattedData
        );
        setBusiness(formattedData);
        setPrepareForBusinessSwitch(false);
        localStorage.removeItem(FEATURE_SETTING_KEY);
        Cookies.set(BUSINESS_IDX, formattedData.business.idx, { expires: 30 });
        router.push("/");

        // This removes all the cached queries data for previously selected business
        queryClient.removeQueries({ queryKey: ["business", "party"] });
      } catch (error) {
        setPrepareForBusinessSwitch(false);
        toast({
          intent: "destructiveOutline",
          title: "Failed to Switch Business",
        });
      }
    } else {
      setBusiness(formattedData);
    }
  }

  return (
    <Fragment>
      {prepareForBusinessSwitch && (
        <RedirectLoader>Switching Business...</RedirectLoader>
      )}

      <BusinessContext.Provider
        // Don't use featureSetting exposed by useBusiness hook
        // This is only meant to be used by FeatureSettingProvider
        // for initializing state
        value={{ business, setBusinessInfo, featureSetting }}
      >
        {children}
      </BusinessContext.Provider>
    </Fragment>
  );
}

function useBusiness() {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error("useBusiness can only be used within <BusinessProvider/>");
  }
  return context;
}

export { BusinessProvider, useBusiness };
