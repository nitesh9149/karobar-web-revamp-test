import React from "react";
import { ItemsTable } from "@/components/inventory/categories/items-table";
import { CategoriesLayoutWrapper } from "@/layouts/inventory/categories";
import { CategoryDetailOverview } from "@/components/inventory/categories/category-detail-overview";

export default function CategoryDetailPage() {
  return (
    <section className="p-6 bg-background">
      <CategoryDetailOverview />
      <ItemsTable />
    </section>
  );
}

CategoriesLayoutWrapper(CategoryDetailPage);
