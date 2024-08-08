"use client";
import { PageActions } from "@/components/ui/page";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { FilterIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { RequestForWithdrawalDialog } from "./request-for-withdrawal-dialog";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
function WithdrawalActions({ selectedSortBy, setSelectedSortBy }) {
  return (
    <>
      <PageActions className="max-[600px]:ml-auto max-[600px]:flex-row-reverse max-[600px]:flex-grow flex-row">
        <DropdownMenu>
          <Tooltip>
            <DropdownMenuTrigger asChild>
              <TooltipTrigger asChild>
                <IconButton intent="neutralOutline" size="2" label="Filter">
                  <FilterIcon />
                </IconButton>
              </TooltipTrigger>
            </DropdownMenuTrigger>
            <TooltipContent title="Sort By" />
          </Tooltip>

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
        <RequestForWithdrawalDialog />
      </PageActions>
    </>
  );
}
const sortByOptions = [
  {
    label: "Latest",
    value: "-created_on",
  },
  {
    label: "Oldest",
    value: "created_on",
  },
  {
    label: "Amount: High to Low",
    value: "-amount",
  },
  {
    label: "Amount: Low to High",
    value: "amount",
  },
];
export { WithdrawalActions };
