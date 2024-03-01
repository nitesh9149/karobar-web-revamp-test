import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";

export const metadata = {
  title: "Categories",
};
export default function CategoryListPage() {
  return (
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
          <EmptyTitle>No Items Found</EmptyTitle>
          <EmptyDescription>
            To add items to this category, click on the &apos;Add New Item&apos; button.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}
