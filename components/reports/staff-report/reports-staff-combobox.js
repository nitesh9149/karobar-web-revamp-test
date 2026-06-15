import React, { useState } from "react";
import Image from "next/image";
import { cn } from "@/utils";
import { BodySm, BodyXs } from "@/components/ui/typography";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import { useDebounce } from "@/hooks/use-debounce";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { useInfiniteStaffs } from "@/features/staffs/queries-mutations";
import { useTranslation } from "@/lib/next-i18next";

const ReportsStaffCombobox = React.forwardRef(function (
  {
    value,
    disabled,
    onChange,
    placeholder,
    contentClassname,
    autoFocus = true,
    ...props
  },
  ref,
) {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query);

  const { data, isLoading, isFetching, fetchNextPage, isFetchingNextPage } =
    useInfiniteStaffs({
      params: { search: debouncedQuery },
      gcTime: 0,
    });

  const normalizedQuery = debouncedQuery.trim().toLowerCase();
  const staffsData = data?.pages
    .flatMap((page) => page.results)
    ?.filter((staff) => staff.status === "accepted")
    ?.filter((staff) =>
      normalizedQuery
        ? staff.name?.toLowerCase().includes(normalizedQuery)
        : true,
    );
  const staffsCount = staffsData?.length ?? 0;

  const [selectContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: staffsData?.length,
      totalDbRowCount: staffsCount,
    });

  return (
    <Combobox
      by="idx"
      immediate
      disabled={disabled}
      value={value}
      onChange={(value) => {
        onChange(value);
      }}
    >
      <ComboboxInput
        ref={ref}
        intent="transparent"
        size="slim"
        className="w-[300px] pr-8"
        autoFocus={autoFocus}
        placeholder={t(placeholder || "searchForStaff")}
        disabled={disabled}
        displayValue={(val) => val?.name}
        onChange={(event) => setQuery(event.target.value)}
        {...props}
      />
      <ComboboxContent
        portal={false}
        onScroll={fetchMoreOnBottomReached}
        ref={selectContainerRef}
        afterLeave={() => setQuery("")}
        className={cn(
          "max-h-[200px] overflow-y-auto scrollbar-thin z-50 w-full",
          contentClassname,
        )}
      >
        {isLoading ? (
          <ComboboxLoader />
        ) : staffsCount < 1 ? (
          <ComboboxEmpty />
        ) : (
          <>
            {staffsData?.map((staff) => (
              <ComboboxItem key={staff.idx} value={staff}>
                <div className="flex items-start justify-start gap-4 ">
                  <figure className="size-[24px] mt-1 relative overflow-hidden flex-shrink-0">
                    <Image
                      fill
                      className="rounded-3"
                      style={{ objectFit: "cover" }}
                      alt={`avatar of ${staff.name}`}
                      src={staff?.photo || "/img/avatar.png"}
                    />
                  </figure>
                  <div className="flex flex-col items-start gap-0.5">
                    <BodySm className="text-default">{staff.name}</BodySm>
                    {staff.role_title && (
                      <BodyXs className="text-default-secondary">
                        {staff.role_title}
                      </BodyXs>
                    )}
                  </div>
                </div>
              </ComboboxItem>
            ))}
          </>
        )}
        {isFetchingNextPage && <ComboboxLoader />}
      </ComboboxContent>
    </Combobox>
  );
});

ReportsStaffCombobox.displayName = "ReportsStaffCombobox";

export { ReportsStaffCombobox };
