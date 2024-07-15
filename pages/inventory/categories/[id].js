import React, { useState } from "react";
import { ItemsTable } from "@/components/inventory/categories/items-table";
import { CategoriesLayoutWrapper } from "@/layouts/inventory/categories";
import { CategoryDetailOverview } from "@/components/inventory/categories/category-detail-overview";

export default function CategoryDetailPage() {
  const [search, setSearch] = useState("");
  return (
    <section className="p-6 bg-background">
      <CategoryDetailOverview search={search} setSearch={setSearch} />
      <ItemsTable search={search} />
    </section>
  );
}

CategoriesLayoutWrapper(CategoryDetailPage);
