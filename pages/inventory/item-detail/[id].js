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
import { ItemBatchesTabbedView } from "@/components/inventory/item-detail/item-batches-tabbed-view";
import { ItemSerialNoTabbedView } from "@/components/inventory/item-detail/item-serial-no-tabbed-view";
import { ItemsLayoutWrapper } from "@/layouts/inventory/items";
import { useRouter } from "next/router";
import { useInventoryItemDetail } from "@/query-mutations/inventory";
import { formatDate } from "date-fns";
import { Skeleton } from "@/components/ui/skeleton";

const tabs = ["Serial Number", "Item Batches", "Item Activity", "Item Details"];

function ItemDetailPage() {
  const router = useRouter();
  const itemId = router.query.id;
  const { data: itemDetail, isLoading } = useInventoryItemDetail(itemId);
  return (
    <Page>
      {isLoading ? (
        <ItemDetailSkeletons />
      ) : (
        <>
          <div className="flex items-start justify-between">
            <div className="flex gap-x-3">
              <Avatar
                alt={itemDetail?.name}
                src={itemDetail?.image_1}
                fallback={itemDetail?.name?.split("")[0]}
              />
              <div className="space-y-1.5">
                <HeadingLg>
                  {itemDetail?.name}
                  {itemDetail?.as_of_date
                    ? ` (${formatDate(
                        new Date(itemDetail.as_of_date),
                        "yyyy"
                      )})`
                    : null}
                </HeadingLg>
                <BodyMd className="text-default-secondary">
                  {itemDetail?.category_title}
                </BodyMd>
              </div>
            </div>
            <div className="flex gap-x-2">
              <ItemOperationDropdown item={itemDetail} />
              <ItemActionDropdown item={itemDetail} />
            </div>
          </div>
          <div className="mt-6">
            <ul className="flex flex-wrap gap-x-14">
              <ItemInfo
                label="Stock Quantity"
                value={`${itemDetail?.net_quantity ?? 0} ${
                  itemDetail?.primary_unit_title
                }`}
              />
              <ItemInfo
                label="Sales Price"
                value={`Rs. ${itemDetail?.sales_price}`}
              />
              <ItemInfo
                label="Purchase Price"
                value={`Rs. ${itemDetail?.purchase_price}`}
              />
              <ItemInfo
                label="Stock Value"
                value={`Rs. ${itemDetail?.purchase_price}`}
              />
            </ul>
          </div>
        </>
      )}
      <div className="mt-8">
        <Tabs defaultValue={tabs[0]}>
          <TabsList>
            {tabs.map((tab) => (
              <TabsTrigger key={tab} value={tab}>
                {tab}
              </TabsTrigger>
            ))}
          </TabsList>
          <div className="mt-6">
            <TabsContent value={tabs[0]}>
              <ItemSerialNoTabbedView
                itemId={itemId}
                itemName={itemDetail?.name}
              />
            </TabsContent>
            <TabsContent value={tabs[1]}>
              <ItemBatchesTabbedView />
            </TabsContent>
            <TabsContent value={tabs[2]}>
              <ItemActivityTabbedView item={itemDetail} />
            </TabsContent>
            <TabsContent value={tabs[3]}>
              <ItemDetailTabbedView itemDetail={itemDetail} />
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
      <BodyMd weight="500">{value}</BodyMd>
    </li>
  );
}

ItemsLayoutWrapper(ItemDetailPage);
export default ItemDetailPage;
