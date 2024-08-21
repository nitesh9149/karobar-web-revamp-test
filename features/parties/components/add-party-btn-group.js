import React from "react";
import { ChevronDown, ImportIcon, PlusIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { AddEditPartyWithCustomField } from "./add-edit-party-with-custom-field";
import { useRouter } from "next/router";
import { useBusinessStore } from "@/stores/business";

export function AddPartyBtnGroup() {
  const router = useRouter();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance
  );

  return (
    <div className="flex">
      <AddEditPartyWithCustomField>
        <Button
          size="2"
          iconStart={PlusIcon}
          className={isPersonalFinance ? "" : "rounded-tr-none rounded-br-none"}
        >
          Add Party
        </Button>
      </AddEditPartyWithCustomField>

      {!isPersonalFinance && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <IconButton
              size="2"
              label="Import Parties"
              className="rounded-tl-none rounded-bl-none bg-fill-primary-hover"
            >
              <ChevronDown />
            </IconButton>
          </DropdownMenuTrigger>

          <DropdownMenuContent align="end">
            <DropdownMenuItem
              onSelect={() => {
                router.push("/import-data/parties");
              }}
            >
              <DropdownMenuIcon>
                <ImportIcon />
              </DropdownMenuIcon>
              Import Parties
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
