import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import Image from "next/image";

function EmptyResultState({ imageSrc, title, description }) {
  return (
    <Empty className="max-w-[25rem]">
      <Image
        className="m-auto"
        alt="no results"
        width={226}
        height={226}
        src={imageSrc}
        unoptimized={true}
      />
      <EmptyHeader>
        <EmptyTitle className="text-20 font-semibold">{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
export { EmptyResultState };
