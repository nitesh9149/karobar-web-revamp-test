import { useState } from "react";
import Image from "next/image";
import { AddPartyBtnGroup } from "./add-party-btn-group";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "../ui/empty-state";
import { PartiesCard } from "./parties-card";
import { HeadingLg } from "../ui/typography";
import { SearchInput } from "../ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { IconButton } from "../ui/icon-button";
import { FilterIcon } from "../icons";
import { Button } from "../ui/button";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { cn } from "@/utils";
import { usePartiesList } from "@/query-mutations/parties";

function BrowseParties() {
  const [search, setSearch] = useState("");
  const [partType, setPartType] = useState(null);
  const [selectedPaymentType, setSelectedPaymentType] = useState(
    paymentOptions[0].value
  );
  const [selectedSortBy, setSelectedSortBy] = useState(sortByOptions[0].value);

  function handlePartyType(value) {
    setPartType((prevType) => (prevType === value ? null : value));
  }

  const { data: parties, isLoading } = usePartiesList({
    params: {
      search,
      party_type: partType,
      custom_ordering: selectedSortBy,
      amount_type:
        selectedPaymentType === "allPayment" ? "" : selectedPaymentType,
    },
  });

  return (
    <>
      <div className="px-6 pb-6 pt-7">
        <div className="flex items-center justify-between">
          <HeadingLg>Parties ({parties?.count ?? 0})</HeadingLg>
          <AddPartyBtnGroup />
        </div>
        <div className="flex flex-col gap-y-3">
          <div className="flex items-center gap-2 mt-6">
            <SearchInput
              size="slim"
              value={search}
              onValueChange={setSearch}
              placeholder="Search parties..."
            />

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton intent="neutralOutline" size="2" label="Filter">
                  <FilterIcon />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent>
                <DropdownMenuLabel>Sort By</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                  value={selectedSortBy}
                  onValueChange={setSelectedSortBy}
                >
                  {sortByOptions.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <div className="flex gap-2">
            {partTypes.map(({ label, value }) => {
              const isSelected = partType === value;
              return (
                <Button
                  key={value}
                  intent={isSelected ? "primary" : "neutralAccent"}
                  size="2"
                  className={cn(
                    "font-normal",
                    !isSelected && "text-default-secondary"
                  )}
                  onClick={() => handlePartyType(value)}
                  iconEnd={isSelected ? PartyTypeSelectedIcon : null}
                >
                  {label}
                </Button>
              );
            })}

            <Select
              value={selectedPaymentType}
              onValueChange={setSelectedPaymentType}
            >
              <SelectTrigger>
                <SelectValue placeholder="Payment" />
              </SelectTrigger>
              <SelectContent>
                {paymentOptions.map(({ label, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {label}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>
      <ul className="mr-1 min-h-0 overflow-y-auto scrollbar-thin flex-1">
        {isLoading ? (
          <p>loading...</p>
        ) : parties?.results?.length ? (
          parties.results.map((party) => (
            <PartiesCard
              key={party.idx}
              idx={party.idx}
              name={party.name}
              image={party.image}
              balance={party.balance}
              phoneNumber={party.phone_number}
            />
          ))
        ) : (
          <NoPartiesEmptyView />
        )}
      </ul>
    </>
  );
}

function NoPartiesEmptyView() {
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
        <EmptyTitle>No Parties Data Found</EmptyTitle>
        <EmptyDescription>
          Please search different party name or create new party.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

const sortByOptions = [
  {
    label: "Latest",
    value: "",
  },
  {
    label: "Amount: High to Low",
    value: "-amount",
  },
  {
    label: "Amount: Low to High",
    value: "amount",
  },
  {
    label: "Name: A to Z",
    value: "name",
  },
  {
    label: "Name: Z to A",
    value: "-name",
  },
];

const paymentOptions = [
  {
    label: "All Payment",
    value: "allPayment",
  },
  {
    label: "To Recieve",
    value: "receivable",
  },
  {
    label: "To Give",
    value: "payable",
  },
  {
    label: "Settled",
    value: "settled",
  },
];

const partTypes = [
  {
    label: "Customer",
    value: "customer",
  },
  {
    label: "Supplier",
    value: "supplier",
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
