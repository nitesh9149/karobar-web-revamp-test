import { useRef, useState } from "react";
import Image from "next/image";
import { AddPartyBtnGroup } from "./add-party-btn-group";
import { PartiesCard, PartiesCardSkeleton } from "./parties-card";
import { HeadingLg } from "@/components/ui/typography";
import { SearchInput } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { FilterIcon, ManageCategoryIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  cn,
  debounceMixpanelTracking,
  isCurrentBusinessArchived,
} from "@/utils";
import { useDebounce } from "@/hooks/use-debounce";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useFetchNextDataOnLastVirtualizedItem } from "@/hooks/use-fetch-next-data-on-last-virtualized-item";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { VirtualizedBrowseList } from "@/components/virtualized-browse-list";
import {
  useInfinitePartiesList,
  usePartyCategories,
} from "../queries-mutations";
import { useBusinessStore } from "@/stores/business";
import { useRouter } from "next/router";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";

const ALL_PARTY_TYPE = "allParty";
const ALL_PARTY_CATEGORY = "allPartyCategory";
const ALL_PAYMENT = "allPayment";

const debouncedTrackSearchParty = debounceMixpanelTracking(({ value }) => {
  if (value) {
    mixpanel.trackSearchParty();
  }
});

function BrowseParties() {
  const router = useRouter();
  const { t } = useTranslation();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );
  const [query, setQuery] = useState("");
  const [partyType, setPartyType] = useState(ALL_PARTY_TYPE);
  const [sortBy, setSortBy] = useState(sortByOptions[0].value);
  const [partyCategory, setPartyCategory] = useState(ALL_PARTY_CATEGORY);

  const [paymentType, setPaymentType] = useState(() => {
    const type = router.query["party-payment-type"];
    const isAvailableType = partyPaymentTypes.some(
      ({ value }) => value === type,
    );

    return isAvailableType ? type : ALL_PAYMENT;
  });

  const debouncedQuery = useDebounce(query);
  const scrollableContainerRef = useRef();

  const isPermissionViewPartyCustomer =
    useStaffPermissionCheck("view_customer");

  const isPermissionViewPartySupplier =
    useStaffPermissionCheck("view_supplier");

  const partyTypeParam = !isPermissionViewPartyCustomer
    ? "supplier"
    : !isPermissionViewPartySupplier
      ? "customer"
      : partyType;

  const isPartyPermissionsApplied =
    !isPermissionViewPartyCustomer || !isPermissionViewPartySupplier;

  const { data, hasNextPage, isLoading, fetchNextPage, isFetchingNextPage } =
    useInfinitePartiesList({
      params: {
        search: debouncedQuery,
        category: partyCategory === ALL_PARTY_CATEGORY ? null : partyCategory,
        party_type: isPartyPermissionsApplied
          ? partyTypeParam
          : partyType === ALL_PARTY_TYPE
            ? null
            : partyType,
        ordering: sortBy,
        amount_type: paymentType === ALL_PAYMENT ? null : paymentType,
      },
    });

  const partiesCount = data?.pages?.[0]?.count ?? 0;
  const parties = data?.pages.flatMap((page) => page.results) ?? [];

  const virtualizer = useVirtualizer({
    count: hasNextPage ? parties.length + 1 : parties.length,
    getScrollElement: () => scrollableContainerRef.current,
    estimateSize: () => 80,
  });

  const items = virtualizer.getVirtualItems();

  useFetchNextDataOnLastVirtualizedItem({
    items,
    fetchNextPage,
    totalFetchedCount: parties.length,
    hasNextPage,
    isFetchingNextPage,
  });

  function handleSortByChange(sortBy) {
    setSortBy(sortBy);
    mixpanel.trackSortParty(sortBy);
  }

  function handlePartyTypeChange(type) {
    setPartyType((prevType) => (prevType === type ? undefined : type));
    mixpanel.trackFilterPartyByPartyType(type);
  }

  function handlePaymentTypeChange(type) {
    setPaymentType(type);
    mixpanel.trackFilterPartyByPaymentType(paymentType);
  }

  return (
    <>
      <div className="px-6 pt-7">
        <div className="flex items-center justify-between">
          <HeadingLg>
            {t("parties")} ({partiesCount})
          </HeadingLg>
          {!isCurrentBusinessArchived() && <AddPartyBtnGroup />}
        </div>

        <div className="flex flex-col ">
          <div className="flex items-center gap-2 mt-6">
            <SearchInput
              size="slim"
              value={query}
              onValueChange={(value) => {
                setQuery(value);
                debouncedTrackSearchParty({ value });
              }}
              placeholder={`${t("searchParties")}...`}
            />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton intent="neutralOutline" size="2" label="Filter">
                  <FilterIcon />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>{t("sortBy")}</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={sortBy}
                  onValueChange={handleSortByChange}
                >
                  {sortByOptions.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      {t(label)}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          <div className="flex px-2 pt-3 pb-6 -mx-2 overflow-x-scroll scrollbar-none gap-x-2">
            {!isPersonalFinance && (
              <PartyTypeFilter
                value={partyType}
                onValueChange={handlePartyTypeChange}
              />
            )}

            <Select value={paymentType} onValueChange={handlePaymentTypeChange}>
              <SelectTrigger className="text-default-secondary">
                <SelectValue placeholder={t("payment")} />
              </SelectTrigger>
              <SelectContent>
                {partyPaymentTypes.map(({ label, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {t(label)}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>

            <PartyCategorySelect
              value={partyCategory}
              onValueChange={setPartyCategory}
            />
          </div>
        </div>
      </div>

      <VirtualizedBrowseList
        ref={scrollableContainerRef}
        empty={<NoPartiesEmptyView />}
        isLoading={isLoading}
        loader={<PartiesCardSkeleton />}
        virtualizer={virtualizer}
      >
        {items.map((virtualRow) => {
          const isLoaderRow = virtualRow.index > parties.length - 1;
          const party = parties[virtualRow.index];
          return (
            <div
              key={isLoaderRow ? virtualRow.index : virtualRow.key}
              data-index={virtualRow.index}
              ref={virtualizer.measureElement}
            >
              {isLoaderRow ? (
                <PartiesCardSkeleton n={1} />
              ) : (
                <PartiesCard
                  idx={party.idx}
                  name={party.name}
                  image={party.party_image}
                  balance={party.balance}
                  phoneNumber={party.phone_number}
                  address={party.address}
                />
              )}
            </div>
          );
        })}
      </VirtualizedBrowseList>
    </>
  );
}

function PartyTypeFilter({ value, onValueChange }) {
  const { t } = useTranslation();
  const partyCategory = useBusinessStore(
    (state) => state.settings.partySettings.partyCategory,
  );

  const isPermissionViewPartyCustomer =
    useStaffPermissionCheck("view_customer");

  const isPermissionViewPartySupplier =
    useStaffPermissionCheck("view_supplier");

  if (!isPermissionViewPartyCustomer || !isPermissionViewPartySupplier)
    return null;

  return partyCategory ? (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="text-default-secondary">
        <SelectValue placeholder={t("type")} />
      </SelectTrigger>
      <SelectContent>
        <SelectItemWithItemText value={ALL_PARTY_TYPE}>
          {t("allParty")}
        </SelectItemWithItemText>
        {partyTypes.map((partyType) => (
          <SelectItemWithItemText key={partyType.value} value={partyType.value}>
            {t(partyType.label)}
          </SelectItemWithItemText>
        ))}
      </SelectContent>
    </Select>
  ) : (
    partyTypes.map((partyType) => {
      const isSelected = partyType.value === value;
      return (
        <Button
          size="2"
          key={partyType.value}
          intent={isSelected ? "primary" : "neutralAccent"}
          onClick={() => onValueChange(partyType.value)}
          iconEnd={isSelected ? PartyTypeSelectedIcon : null}
          className={cn("font-normal", !isSelected && "text-default-secondary")}
        >
          {t(partyType.label)}
        </Button>
      );
    })
  );
}

function PartyCategorySelect({ value, onValueChange }) {
  const { t } = useTranslation();
  const partyCategoryQuery = usePartyCategories();
  const partyCategory = useBusinessStore(
    (state) => state.settings.partySettings.partyCategory,
  );

  return partyCategory &&
    !partyCategoryQuery.isLoading &&
    partyCategoryQuery.data.length > 0 ? (
    <Select value={value} onValueChange={onValueChange}>
      <SelectTrigger className="max-w-[200px] text-default-secondary">
        <SelectValue placeholder={t("category")} />
      </SelectTrigger>
      <SelectContent
        className="max-w-[300px]"
        fixedContent={
          <div className="pb-2">
            <SelectSeparator />
            <ButtonLink
              size="2"
              intent="outline"
              iconStart={ManageCategoryIcon}
              className="w-full border-transparent"
              href="/settings/feature-settings/parties/categories"
            >
              {t("manageCategory")}
            </ButtonLink>
          </div>
        }
      >
        <SelectItemWithItemText value={ALL_PARTY_CATEGORY}>
          {t("allPartyCategory")}
        </SelectItemWithItemText>
        {partyCategoryQuery?.data?.map(({ name, idx }) => (
          <SelectItemWithItemText key={idx} value={idx}>
            {name}
          </SelectItemWithItemText>
        ))}
      </SelectContent>
    </Select>
  ) : null;
}

function NoPartiesEmptyView() {
  const { t } = useTranslation();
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
        <EmptyTitle>{t("noPartiesDataFound")}</EmptyTitle>
        <EmptyDescription>{t("searchOrCreateNewParty")}</EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

const sortByOptions = [
  {
    label: "latest",
    value: "",
  },
  {
    label: "amountHighToLow",
    value: "-abs_amount",
  },
  {
    label: "amountLowToHigh",
    value: "abs_amount",
  },
  {
    label: "nameAToZ",
    value: "name",
  },
  {
    label: "nameZToA",
    value: "-name",
  },
];

const partyPaymentTypes = [
  {
    label: "allPayment",
    value: ALL_PAYMENT,
  },
  {
    label: "toReceive",
    value: "receivable",
  },
  {
    label: "toGive",
    value: "payable",
  },
  {
    label: "settled",
    value: "settled",
  },
];

const partyTypes = [
  {
    label: "customer",
    value: "customer",
  },
  {
    label: "supplier",
    value: "supplier",
  },
  {
    label: "others",
    value: "others",
  },
];

function PartyTypeSelectedIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_2094_33761"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_2094_33761)">
        <path
          fill="#fff"
          d="M8 8.933l-1.933 1.934a.632.632 0 01-.467.183.632.632 0 01-.467-.183.632.632 0 01-.183-.467c0-.189.061-.345.183-.467L7.067 8 5.133 6.083a.632.632 0 01-.183-.466c0-.19.061-.345.183-.467a.632.632 0 01.467-.183c.189 0 .344.06.467.183L8 7.083 9.917 5.15a.632.632 0 01.466-.183c.19 0 .345.06.467.183.133.133.2.292.2.475a.596.596 0 01-.2.458L8.917 8l1.933 1.933a.632.632 0 01.183.467.632.632 0 01-.183.467.65.65 0 01-.475.2.596.596 0 01-.458-.2L8 8.933z"
        ></path>
      </g>
    </svg>
  );
}

export { BrowseParties };
