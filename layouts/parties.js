import React, { Fragment } from "react";
import { DashboardLayout } from "./dashboard";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { Button, ButtonLink } from "@/components/ui/button";
import { ImportIcon, PlusIcon } from "@/components/icons";
import Image from "next/image";
import { ProtectedLayout } from "./protected";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "./browse-and-detail";
import { BrowseParties } from "@/features/parties/components/browser-parties";
import { useInfinitePartiesList } from "@/features/parties/queries-mutations";
import { AddEditPartyWithCustomField } from "@/features/parties/components/add-edit-party-with-custom-field";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useTranslation } from "@/lib/next-i18next";
import { isCurrentBusinessArchived } from "@/utils";
import BannerAdSection from "@/features/banner-and-ads/componentss/banner-ad-section";

function PartiesLayout({ children }) {
  const partyListQuery = useInfinitePartiesList();
  const parties = partyListQuery?.data?.pages?.flatMap((page) => page.results);
  const noPartiesOnInitialFetch =
    !partyListQuery?.isLoading && !parties?.length;
  return (
    <Fragment>
      {noPartiesOnInitialFetch && (
        <BannerAdSection
          bannerSectionName="webPartiesPage"
          className="h-[100px] -mb-[100px]"
        />
      )}
      <BrowseAndDetailLayout
        className={
          noPartiesOnInitialFetch ? "items-center justify-center" : "-m-6"
        }
      >
        {noPartiesOnInitialFetch ? (
          <PartiesEmptyView />
        ) : (
          <Fragment>
            <BrowseView>
              <BrowseParties />
            </BrowseView>
            <DetailView>{children}</DetailView>
          </Fragment>
        )}
      </BrowseAndDetailLayout>
    </Fragment>
  );
}

function PartiesEmptyView() {
  const { t } = useTranslation();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const isPermissionImportBulk = useStaffPermissionCheck("import_bulk");
  return (
    <Empty className="max-w-[400px] flex flex-col items-center">
      <figure className="relative w-[226px] h-[226px]">
        <Image
          fill
          alt="No Parties"
          src="/img/no-parties.png"
          className="w-full h-full object-contain"
        />
      </figure>
      <EmptyTitle>{t("addYourFirstParty")}</EmptyTitle>
      <EmptyDescription>{t("clickToAddNewParty")}</EmptyDescription>
      {!isCurrentBusinessArchived() && (
        <EmptyFooter>
          <AddEditPartyWithCustomField saveAndAddNew={false}>
            <Button size="2" iconStart={PlusIcon}>
              {t("addNewParty")}
            </Button>
          </AddEditPartyWithCustomField>

          {!isPersonalFinance && isPermissionImportBulk && (
            <ButtonLink
              size="2"
              intent="outline"
              iconStart={ImportIcon}
              href="/import-data/parties"
            >
              {t("importParties")}
            </ButtonLink>
          )}
        </EmptyFooter>
      )}
    </Empty>
  );
}

function PartiesLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout className="p-6">
        <PartiesLayout>{page}</PartiesLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { PartiesLayoutWrapper };
