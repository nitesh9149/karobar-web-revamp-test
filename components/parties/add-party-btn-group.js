"use client";

import React from "react";
import { ButtonLink } from "../ui/button";
import { ChevronDown, ImportIcon, PlusIcon } from "../icons";
import { IconButton } from "../ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../ui/dropdown-menu";

export function AddPartyBtnGroup() {
  return (
    <div className="flex">
      <ButtonLink
        size="2"
        className="rounded-tr-none rounded-br-none"
        href="/add-parties"
        iconStart={PlusIcon}
      >
        Add Party
      </ButtonLink>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <IconButton
            size="2"
            label="Chevron Down"
            className="rounded-tl-none rounded-bl-none bg-fill-primary-hover"
          >
            <ChevronDown />
          </IconButton>
        </DropdownMenuTrigger>
        <DropdownMenuContent>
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
