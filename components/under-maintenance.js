import React from "react";
import Image from "next/image";
import { Button } from "./ui/button";
import { BodyMd, Heading2Xl } from "./ui/typography";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";
import { useFirebaseRemoteConfigCountryWise } from "@/hooks/use-firestore";

/**
 * Reads the `maintenance.status` flag off the country-wise Firebase remote
 * config. Only the flag is used, the copy always comes from the translations.
 */
function useMaintenanceStatus() {
  const { data: config, loading } = useFirebaseRemoteConfigCountryWise();

  return {
    isLoading: loading,
    isUnderMaintenance: config?.maintenance?.status === true,
  };
}

function UnderMaintenance() {
  const { t } = useTranslation();

  const handleRefresh = () => {
    window.location.reload();
  };

  return (
    <div className="min-h-full flex items-center justify-center">
      <NextSeo title="underMaintenance" />
      <div className="max-w-[500px] mx-auto text-center">
        <figure className="relative w-[420px] max-w-full aspect-[17/10] mx-auto">
          <Image
            fill
            alt="Under Maintenance"
            src="/img/under-maintenance.png"
            className="object-contain h-full w-full"
          />
        </figure>
        <Heading2Xl>{t("underMaintenance", "Under Maintenance")}</Heading2Xl>
        <BodyMd className="max-w-[400px] mx-auto mt-3 mb-8">
          {t(
            "underMaintenanceDesc",
            "We’re running a scheduled maintenance task. It will be completed soon and the app will be back shortly. Thank you for your patience!",
          )}
        </BodyMd>
        <Button
          type="button"
          size="2"
          intent="neutralAccent"
          onClick={handleRefresh}
        >
          {t("refresh", "Refresh")}
        </Button>
      </div>
    </div>
  );
}

export { UnderMaintenance, useMaintenanceStatus };
