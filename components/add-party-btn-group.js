"use client";

import React from "react";
import { Button, buttonVariants } from "./ui/button";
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
      <Link
        className={buttonVariants({
          size: "2",
          className: "rounded-tr-none rounded-br-none",
        })}
        href="/add-parties"
      >
        <span aria-hidden>
          <PlusIcon />
        </span>
        <span>Add Party</span>
      </Link>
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
