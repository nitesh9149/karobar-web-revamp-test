import React from "react";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";
import { ManageAccountLayoutWrapper } from "@/layouts/manage-account";
import { NextSeo } from "next-seo";

export default function ManageAccountPage() {
  return (
    <>
      <NextSeo title="Manage Accounts" />
      <div className="h-full grid place-content-center">
        <Empty>
          <figure className="w-[226px] aspect-square  mx-auto relative">
            <Image
              fill
              className="object-cover"
              src="/img/empty-list.webp"
              alt="Image for Empty List"
            />
          </figure>
          <EmptyHeader className="max-w-[400px] px-3">
            <EmptyTitle>Account Not Selected!</EmptyTitle>
            <EmptyDescription>
              Click any account to view their transactions.{" "}
            </EmptyDescription>
          </EmptyHeader>
        </Empty>
      </div>
    </>
  );
}

ManageAccountLayoutWrapper(ManageAccountPage);
