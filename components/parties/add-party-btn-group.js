import React from "react";
import { ChevronDown, ImportIcon, PlusIcon } from "../icons";
import { IconButton } from "../ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";
import { Button } from "../ui/button";
import { AddEditPartyWithCustomField } from "./add-edit-party-with-custom-field";
import { useRouter } from "next/router";

export function AddPartyBtnGroup() {
  const router = useRouter();
  return (
    <div className="flex">
      <AddEditPartyWithCustomField>
        <Button
          size="2"
          iconStart={PlusIcon}
          className="rounded-tr-none rounded-br-none"
        >
          Add Party
        </Button>
      </AddEditPartyWithCustomField>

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
    </div>
  );
}
