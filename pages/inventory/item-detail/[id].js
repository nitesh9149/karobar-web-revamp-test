import Avatar from "@/components/avatar";
import { ItemActionDropdown } from "@/components/inventory/item-detail/item-detail-operations";
import {
  ItemDetailTabbedView,
  getPriceTaxTypeLabel,
  isItemTaxApplied,
} from "@/components/inventory/item-detail/item-detail-tabbed-view";
import { useBusinessStore } from "@/stores/business";
import { ItemActivityTabbedView } from "@/components/inventory/item-detail/item-activity-tabbed-view";
import { Page } from "@/components/ui/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { ItemsLayoutWrapper } from "@/layouts/inventory/items";
import { useRouter } from "next/router";
import { useErrorBoundary } from "react-error-boundary";
import { useInventoryItemDetail } from "@/query-mutations/inventory";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { getInitialsOfFirstTwoWords, isCurrentBusinessArchived } from "@/utils";
import { ImagePreview } from "../../../components/image-preview";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import mixpanel from "@/lib/mixpanel";
import { usePrivacyMode } from "@/hooks/use-privacy-mode";
import { useTranslation } from "@/lib/next-i18next";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import BannerAds from "@/features/banner-and-ads/componentss/banner-ads";

function ItemDetailPage() {
  const router = useRouter();
  const { t } = useTranslation();
  const itemId = router.query.id;
  const privacyMode = usePrivacyMode();
  const quantityFormatter = useQuantityFormatter();
  const currencyFormatter = useCurrencyPositionFormatter();
  const { showBoundary } = useErrorBoundary();
  const { data: itemDetail, isLoading, error } = useInventoryItemDetail(itemId);
  const hasHidePurchasePricePerm = useStaffPermissionCheck(
    "hide_purchase_price",
  );
  const itemWiseTax = useBusinessStore(
    (state) => state.settings.inventorySettings?.itemWiseTax,
  );
  const isTaxApplied = isItemTaxApplied(itemDetail, itemWiseTax);

  if (error?.response?.status === 404) {
    showBoundary(error);
  }

  return (
    <Page>
      {isLoading ? (
        <ItemDetailSkeletons />
      ) : (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="flex gap-x-3">
              <ImagePreview src={[itemDetail?.item_image]}>
                <Avatar
                  className="cursor-pointer"
                  alt={itemDetail?.name}
                  src={itemDetail?.item_image}
                  fallback={getInitialsOfFirstTwoWords(itemDetail?.name)}
                />
              </ImagePreview>
              <div className="space-y-1.5">
                <HeadingLg className="break-all">{itemDetail?.name}</HeadingLg>
                <BodyMd className="text-default-secondary">
                  {itemDetail?.category_title}
                </BodyMd>
              </div>
            </div>
            {!isCurrentBusinessArchived() && (
              <ItemActionDropdown item={itemDetail} />
            )}
          </div>
          <div className="mt-6">
            <ul className="flex flex-wrap gap-x-14 gap-y-4">
              {itemDetail?.item_type === "product" && (
                <ItemInfo
                  label="stockQuantity"
                  value={`${quantityFormatter(itemDetail?.net_quantity ?? 0)} ${
                    itemDetail?.primary_unit_title
                  }`}
                />
              )}
              <ItemInfo
                label="salesPrice"
                taxTypeLabel={
                  isTaxApplied &&
                  getPriceTaxTypeLabel(itemDetail?.sales_price_with_tax)
                }
                value={currencyFormatter(itemDetail?.sales_price ?? 0)}
              />
              {privacyMode || hasHidePurchasePricePerm ? null : (
                <ItemInfo
                  label="purchasePrice"
                  taxTypeLabel={
                    isTaxApplied &&
                    getPriceTaxTypeLabel(itemDetail?.purchase_price_with_tax)
                  }
                  value={currencyFormatter(itemDetail?.purchase_price ?? 0)}
                />
              )}
              {itemDetail?.item_type === "product" && (
                <ItemInfo
                  label="stockValue"
                  value={currencyFormatter(itemDetail?.stock_value ?? 0)}
                />
              )}
            </ul>
          </div>
        </>
      )}

      <BannerAds
        bannerSectionName="webItemDetailsPage"
        className="h-[64px] mt-8"
      />

      <div className="mt-8">
        <Tabs
          key={itemId}
          defaultValue="activity"
          onValueChange={() => {
            mixpanel.trackViewItemDetailsTab();
          }}
        >
          <TabsList>
            {/* {itemDetail?.tracking_type === "serial" && (
              <TabsTrigger value="serial">Serial Number</TabsTrigger>
            )}
            {itemDetail?.tracking_type === "batch" && (
              <TabsTrigger value="batch">Item Batches</TabsTrigger>
            )} */}
            <TabsTrigger value="activity">{t("itemActivity")}</TabsTrigger>
            <TabsTrigger value="detail">{t("itemDetails")}</TabsTrigger>
          </TabsList>
          <div className="mt-6">
            {/* <TabsContent value="serial">
              <ItemSerialNoTabbedView item={itemDetail} />
            </TabsContent>
            <TabsContent value="batch">
              <ItemBatchesTabbedView item={itemDetail} />
            </TabsContent> */}
            <TabsContent value="activity">
              <ItemActivityTabbedView item={itemDetail} />
            </TabsContent>
            <TabsContent value="detail">
              <ItemDetailTabbedView
                itemDetail={itemDetail}
                isLoading={isLoading}
              />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </Page>
  );
}

function ItemDetailSkeletons() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-start">
        <div className="flex gap-x-3">
          <Skeleton className="w-16 h-16 rounded-4" />
          <div className="flex flex-col gap-4">
            <Skeleton className="h-5 rounded-4 w-40" />
            <Skeleton className="h-3 rounded-4 w-28" />
          </div>
        </div>
        <Skeleton className="w-[135px] h-9 rounded-4" />
      </div>
      <div className="flex gap-4">
        {new Array(4).fill().map((_, i) => (
          <div key={i} className="space-y-1">
            <Skeleton className="h-2.5 w-[150px] rounded-4" />
            <Skeleton className="h-8 w-[150px] rounded-4" />
          </div>
        ))}
      </div>
    </div>
  );
}

function ItemInfo({ label, value, taxTypeLabel = null }) {
  const { t } = useTranslation();
  return (
    <li className="space-y-1">
      <BodySm>
        {t(label)}
        {taxTypeLabel && ` (${t(taxTypeLabel)})`}
      </BodySm>
      <BodyMd className="font-medium">{value}</BodyMd>
    </li>
  );
}

ItemsLayoutWrapper(ItemDetailPage);
export default ItemDetailPage;
