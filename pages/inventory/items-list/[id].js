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

const tabs = ["Serial Number", "Item Batches", "Item Activity", "Item Details"];

function ItemDetailPage() {
  return (
    <Page>
      <div className="flex items-start justify-between">
        <div className="flex gap-x-3">
          <Avatar
            alt="Macbook Pro 16 inch (2020)"
            src="https://images.unsplash.com/photo-1541807084-5c52b6b3adef?q=80&w=1374&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
            fallback="M"
          />
          <div className="space-y-1.5">
            <HeadingLg>Macbook Pro 16 inch (2020)</HeadingLg>
            <BodyMd className="text-default-secondary">Electronics</BodyMd>
          </div>
        </div>
        <div className="flex gap-x-2">
          <ItemOperationDropdown />
          <ItemActionDropdown />
        </div>
      </div>

      <div className="mt-6">
        <ul className="flex flex-wrap gap-x-14 ">
          <ItemInfo label="Stock Quantity" value="5 Pac" />
          <ItemInfo label="Sales Price" value="Rs. 190" />
          <ItemInfo label="Purchase Price" value="Rs. 150" />
          <ItemInfo label="Stock Value" value="Rs 15,00000" />
        </ul>
      </div>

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
              <ItemSerialNoTabbedView />
            </TabsContent>
            <TabsContent value={tabs[1]}>
              <ItemBatchesTabbedView />
            </TabsContent>
            <TabsContent value={tabs[2]}>
              <ItemActivityTabbedView />
            </TabsContent>
            <TabsContent value={tabs[3]}>
              <ItemDetailTabbedView />
            </TabsContent>
          </div>
        </Tabs>
      </div>
    </Page>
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
