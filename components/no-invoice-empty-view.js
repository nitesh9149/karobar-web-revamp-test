import Image from "next/image";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "./ui/empty-state";

function NoInvoiceEmptyView() {
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>No Invoice Data Found</EmptyTitle>
        <EmptyDescription>
          Please search with different keywords or create new invoice.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
export { NoInvoiceEmptyView };
