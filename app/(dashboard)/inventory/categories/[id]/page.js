"use client";
import React from "react";
import { PlusIcon, VerticalDotIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { CategoryActions } from "@/components/inventory/categories/category-action";
import { ItemsTable } from "@/components/inventory/categories/items-table";

export default function CategoryDetailPage({ params: { id } }) {
  return (
    <section className="p-6 bg-background">
      <div className="border-b border-border pb-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:justify-between">
          <div className="space-y-1.5">
            <HeadingLg as="h3">Electronics</HeadingLg>
            <BodyMd className="text-default-secondary">0 Items</BodyMd>
          </div>
          <div className="flex items-start gap-2">
            <Button iconStart={PlusIcon} intent="outline" size="2">
              Add New Item
            </Button>
            <CategoryActions>
              <IconButton label="More Action" intent="neutralOutline">
                <VerticalDotIcon />
              </IconButton>
            </CategoryActions>
          </div>
        </div>
      </div>
      <ItemsTable />
    </section>
  );
}
