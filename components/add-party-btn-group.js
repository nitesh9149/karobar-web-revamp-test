"use client";

import React from "react";
import { Button } from "./ui/button";
import Link from "next/link";
import { ChevronDown, ImportIcon, PlusIcon } from "./icons";
import { IconButton } from "./ui/icon-button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "./ui/dropdown-menu";

export default function AddPartyBtnGroup() {
  return (
    <div className="flex">
      <Button size="2" className="rounded-tr-none rounded-br-none" asChild>
        <Link href="/add-parties">
          <span>
            <PlusIcon />
          </span>
          <span>Add Party</span>
        </Link>
      </Button>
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
