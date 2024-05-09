import React, { useState } from "react";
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
import { AddEditPartyFlowWithCustomField } from "./add-update-party-with-custom-field";

export function AddPartyBtnGroup() {
  const [isAddPartyModalOpen, setAddPartyModalOpen] = useState(false);

  return (
    <div className="flex">
      <Button
        size="2"
        onClick={() => setAddPartyModalOpen(true)}
        className="rounded-tr-none rounded-br-none"
        iconStart={PlusIcon}
      >
        Add Party
      </Button>

      <AddEditPartyFlowWithCustomField
        isPartyModalOpen={isAddPartyModalOpen}
        setPartyModelOpen={setAddPartyModalOpen}
      />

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
          <DropdownMenuItem>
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
