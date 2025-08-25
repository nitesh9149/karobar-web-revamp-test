import { ButtonLink } from "@/components/ui/button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { CategoryActions } from "./category-action";
import { IconButton } from "@/components/ui/icon-button";
import { PlusIcon, VerticalDotIcon } from "@/components/icons";
import { useRouter } from "next/router";
import { useInventoryCategoriesDetail } from "@/query-mutations/inventory-categories";
import Error from "next/error";
import { Fragment } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { ExpandableSearch } from "@/components/expandable-search";
import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

function CategoryDetailOverview({ search, setSearch }) {
  const router = useRouter();
  const { t } = useTranslation();
  const inventoryCategoryId = router.query.id;

  const {
    data: categoryDetail,
    isLoading,
    isError,
  } = useInventoryCategoriesDetail(inventoryCategoryId);

  if (isError) {
    return <Error statusCode={404} />;
  }
  return (
    <Fragment>
      <NextSeo
        title={`${t("itemCategories")}
          ${categoryDetail?.name ? `(${categoryDetail?.name})` : ""}`}
      />
      <div className="pb-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
          <div className="space-y-1.5">
            {!isLoading ? (
              <Fragment>
                <HeadingLg className="break-all" as="h3">
                  {categoryDetail?.name}
                </HeadingLg>
                <BodyMd className="text-default-secondary">
                  {categoryDetail?.total_items} {t("items")}
                </BodyMd>
              </Fragment>
            ) : (
              <Fragment>
                <Skeleton className="h-[25px] w-[8rem] rounded-5" />{" "}
                <Skeleton className="h-[20px] w-[4rem] rounded-5" />{" "}
              </Fragment>
            )}
          </div>
          <div className="flex items-start gap-2 flex-shrink-0">
            <ExpandableSearch value={search} onChange={setSearch} />
            <ButtonLink
              href={`/inventory/add/?category=${inventoryCategoryId}`}
              disabled={isLoading}
              iconStart={PlusIcon}
              intent="outline"
              size="2"
            >
              {t("addNewItem")}
            </ButtonLink>
            {categoryDetail?.name?.toLowerCase() != "general" && (
              <CategoryActions categoryDetail={categoryDetail}>
                <IconButton
                  disabled={isLoading}
                  label="More Action"
                  intent="neutralOutline"
                >
                  <VerticalDotIcon />
                </IconButton>
              </CategoryActions>
            )}
          </div>
        </div>
      </div>
    </Fragment>
  );
}
export { CategoryDetailOverview };
