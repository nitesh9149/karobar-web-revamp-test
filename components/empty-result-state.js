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
      <figure className="relative mx-auto w-[266px] h-[266px]">
        <Image alt="no results" fill src={imageSrc} unoptimized={true} />
      </figure>
      <EmptyHeader>
        <EmptyTitle className="text-20 font-semibold">{title}</EmptyTitle>
        <EmptyDescription>{description}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
export { EmptyResultState };
