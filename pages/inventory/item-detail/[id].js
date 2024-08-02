import Avatar from "@/components/avatar";
import {
  ItemOperationDropdown,
  ItemActionDropdown,
} from "@/components/inventory/item-detail/item-detail-operations";
import { ItemDetailTabbedView } from "@/components/inventory/item-detail/item-detail-tabbed-view";
import { ItemActivityTabbedView } from "@/components/inventory/item-detail/item-activity-tabbed-view";
import { Page } from "@/components/ui/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BodyMd, BodySm, HeadingLg } from "@/components/ui/typography";
import { ItemsLayoutWrapper } from "@/layouts/inventory/items";
import { useRouter } from "next/router";
import { useInventoryItemDetail } from "@/query-mutations/inventory";
import { Skeleton } from "@/components/ui/skeleton";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { getInitialsOfFirstTwoWords } from "@/utils";
import { ImagePreview } from "../../../components/image-preview";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { formatStockWithUnits } from "@/components/inventory/format-stock-with-units";

function ItemDetailPage() {
  const router = useRouter();
  const itemId = router.query.id;
  const { data: itemDetail, isLoading } = useInventoryItemDetail(itemId);
  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();

  return (
    <Page>
      {isLoading ? (
        <ItemDetailSkeletons />
      ) : (
        <>
          <div className="flex items-start justify-between">
            <div className="flex gap-x-3">
              <ImagePreview src={[itemDetail?.image_1]}>
                <Avatar
                  className="cursor-pointer"
                  alt={itemDetail?.name}
                  src={itemDetail?.image_1}
                  fallback={getInitialsOfFirstTwoWords(itemDetail?.name)}
                />
              </ImagePreview>
              <div className="space-y-1.5">
                <HeadingLg className="capitalize">
                  {itemDetail?.name}
                  {/* {itemDetail?.as_of_date
                    ? ` (${dateFormatter(itemDetail?.as_of_date)})`
                    : null} */}
                </HeadingLg>
                <BodyMd className="text-default-secondary">
                  {itemDetail?.category_title}
                </BodyMd>
              </div>
            </div>
            <div className="flex justify-between gap-2 flex-shrink-0">
              <ItemOperationDropdown item={itemDetail} />
              <ItemActionDropdown item={itemDetail} />
            </div>
          </div>
          <div className="mt-6">
            <ul className="flex flex-wrap gap-x-14 gap-y-4">
              {itemDetail?.item_type === "product" && (
                <ItemInfo
                  label="Stock Quantity"
                  value={formatStockWithUnits({
                    stock: itemDetail?.net_quantity,
                    primaryUnit: itemDetail?.primary_unit_title,
                    secondaryUnit: itemDetail?.secondary_unit_title,
                    conversionRate: itemDetail?.conversion_rate,
                  })}
                />
              )}
              <ItemInfo
                label="Sales Price"
                value={currencyFormatter(itemDetail?.sales_price ?? 0)}
              />
              {itemDetail?.item_type === "product" && (
                <>
                  <ItemInfo
                    label="Purchase Price"
                    value={currencyFormatter(itemDetail?.purchase_price ?? 0)}
                  />
                  {/* removed for future use */}
                  {/* <ItemInfo
                    label="Stock Value"
                    value={currencyFormatter(itemDetail?.stock_value ?? 0)}
                  /> */}
                </>
              )}
            </ul>
          </div>
        </>
      )}
      <div className="mt-8">
        <Tabs defaultValue="activity">
          <TabsList>
            {/* {itemDetail?.tracking_type === "serial" && (
              <TabsTrigger value="serial">Serial Number</TabsTrigger>
            )}
            {itemDetail?.tracking_type === "batch" && (
              <TabsTrigger value="batch">Item Batches</TabsTrigger>
            )} */}
            <TabsTrigger value="activity">Item Activity</TabsTrigger>
            <TabsTrigger value="detail">Item Details</TabsTrigger>
          </TabsList>
          <div className="mt-6">
            {/* <TabsContent value="serial">
              <ItemSerialNoTabbedView item={itemDetail} />
            </TabsContent>
            <TabsContent value="batch">
              <ItemBatchesTabbedView item={itemDetail} />
            </TabsContent> */}
            <TabsContent key={itemId} value="activity">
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
      <div className="flex gap-x-3">
        <Skeleton className="w-16 h-16 rounded-4" />
        <div className="flex flex-col gap-4">
          <Skeleton className="h-5 rounded-4 w-40" />
          <Skeleton className="h-3 rounded-4 w-28" />
        </div>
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

function ItemInfo({ label, value }) {
  return (
    <li className="space-y-1">
      <BodySm>{label}</BodySm>
      <BodyMd className="font-medium">{value}</BodyMd>
    </li>
  );
}

ItemsLayoutWrapper(ItemDetailPage);
export default ItemDetailPage;
