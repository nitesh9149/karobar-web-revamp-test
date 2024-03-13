import { BrowseCategories } from "@/components/inventory/categories/browse-categories";

export default function CategoriesLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
        <BrowseCategories />
      </div>
      <div className="overflow-y-auto scrollbar-medium min-w-0 min-h-0 flex-1">
        {children}
      </div>
    </div>
  );
}
