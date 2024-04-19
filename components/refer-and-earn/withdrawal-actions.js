"use client";
import { PageActions } from "@/components/ui/page";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { FilterIcon, PlusIcon, VerticalDotIcon } from "../icons";
import { IconButton } from "../ui/icon-button";
import { useMediaQueryCallback } from "@/hooks/use-media";
import { useCallback, useRef, useState } from "react";
import { RequestForWithdrawalDialog } from "./request-for-withdrawal-dialog";
function WithdrawalActions() {
  const [mobileActionOpen, setMobileActionOpen] = useState(false);
  const closeMobileActionMenu = useCallback(
    () => setMobileActionOpen(false),
    []
  );
  useMediaQueryCallback("(min-width:768px)", closeMobileActionMenu);
  const [selectedSortBy, setSelectedSortBy] = useState(sortByOptions[0].value);
  const withdrawalDialogRef = useRef();
  function withdrawalDialogOpen() {
    withdrawalDialogRef.current.withdrawalDialogOpen();
  }
  return (
    <>
      <PageActions className="max-[640px]:ml-auto max-[640px]:flex-row">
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
        <RequestForWithdrawalDialog ref={withdrawalDialogRef} />
        <DropdownMenu
          open={mobileActionOpen}
          onOpenChange={setMobileActionOpen}
        >
          <DropdownMenuTrigger className="md:hidden flex" asChild>
            <IconButton intent="neutralSoft" className="bg-transparent">
              <VerticalDotIcon />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem onClick={withdrawalDialogOpen}>
                <DropdownMenuIcon>
                  <PlusIcon />
                </DropdownMenuIcon>
                Request for Withdrawal
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </PageActions>
    </>
  );
}
const sortByOptions = [
  {
    label: "Latest",
    value: "latest",
  },
  {
    label: "Oldest",
    value: "oldest",
  },
  {
    label: "Amount: High to Low",
    value: "amountHightToLow",
  },
  {
    label: "Amount: Low to High",
    value: "amountLowToHigh",
  },
];
export { WithdrawalActions };
