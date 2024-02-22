import { BrowseItems } from "@/components/inventory/item-detail/browse-items";

export default function ItemDetailLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="flex flex-col border-r border-border min-h-0 flex-grow-0 w-[420px] bg-background flex-shrink-0">
        <BrowseItems />
      </div>
      <div className="min-h-0 overflow-y-scroll scrollbar-medium flex-1">
        {children}
      </div>
    </div>
  );
}
