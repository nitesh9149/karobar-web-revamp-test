"use client";

import { EditIcon, TrashIcon } from "@/components/icons";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function StockActions({ children }) {
  return (
    <DropdownMenu>
      <Tooltip>
        <DropdownMenuTrigger asChild>
          <TooltipTrigger asChild>{children}</TooltipTrigger>
        </DropdownMenuTrigger>
        <TooltipContent title="More Action" />
      </Tooltip>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Adjust Stock</DropdownMenuLabel>
        <DropdownMenuGroup>
          <DropdownMenuItem>
            <DropdownMenuIcon>
              <AddStockIcon />
            </DropdownMenuIcon>
            Add Stock
          </DropdownMenuItem>
          <DropdownMenuItem intent="secondary">
            <DropdownMenuIcon>
              <ReduceStockIcon />
            </DropdownMenuIcon>
            Reduce Stock
          </DropdownMenuItem>
        </DropdownMenuGroup>

        <DropdownMenuSeparator />
        <DropdownMenuGroup>
          <DropdownMenuLabel>Actions</DropdownMenuLabel>
          <DropdownMenuItem>
            <DropdownMenuIcon>
              <EditIcon />
            </DropdownMenuIcon>
            Edit Item
          </DropdownMenuItem>
          <DropdownMenuItem intent="error">
            <DropdownMenuIcon>
              <TrashIcon />
            </DropdownMenuIcon>
            Delete Item
          </DropdownMenuItem>
        </DropdownMenuGroup>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function AddStockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <path
        fill="currentColor"
        fillRule="evenodd"
        d="M8.938 1.675a2.5 2.5 0 00-1.879 0L2.06 3.702c-.44.178-.728.606-.728 1.081v6.435c0 .475.288.903.728 1.082l5 2.026a2.5 2.5 0 001.31.156 4.336 4.336 0 01-.626-.968.974.974 0 01-.12-.04l-.125-.051a1.378 1.378 0 01-.064-.024l-4.999-2.026a.167.167 0 01-.104-.155V5.167l5.167 2.01v3.295a4.328 4.328 0 011-1.763V7.177l5.166-1.995v2.64c.368.192.704.434 1 .718V4.783c0-.475-.288-.903-.728-1.081L8.938 1.675zm-1.503.927a1.5 1.5 0 011.127 0l4.395 1.782-1.78.687L6.16 3.119l1.275-.517zM8 6.298L3.059 4.376l1.75-.71 4.984 1.94L8 6.297z"
        clipRule="evenodd"
      ></path>
      <path
        fill="currentColor"
        d="M7.999 11.667a3.667 3.667 0 107.333 0 3.667 3.667 0 00-7.333 0zm3.638 2.332l-.057-.01-.042-.014-.045-.023-.032-.021-1.698-1.695-.039-.046a.333.333 0 01.464-.464l.046.038 1.099 1.099-.001-3.53.005-.06a.334.334 0 01.268-.268l.06-.005.06.005a.334.334 0 01.268.268l.006.06v3.528l1.097-1.097.046-.038a.334.334 0 01.38 0l.046.038.038.046a.334.334 0 010 .38l-.038.046-1.675 1.674-.038.03-.049.029-.055.02-.04.008-.038.003-.036-.001z"
      ></path>
    </svg>
  );
}

function ReduceStockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <path
        fill="currentColor"
        d="M7.06 1.675a2.5 2.5 0 011.878 0l4.999 2.027c.44.178.728.606.728 1.081V8.54a4.348 4.348 0 00-1-.718v-2.64L8.5 7.177v1.532a4.328 4.328 0 00-1 1.763V7.176l-5.167-2.01v6.052c0 .068.041.13.104.155l5 2.026.063.025v-.001l.126.05c.039.017.079.03.119.04.166.352.377.677.626.969a2.5 2.5 0 01-1.31-.156l-5-2.027a1.167 1.167 0 01-.728-1.08V4.782c0-.475.288-.903.728-1.081l5-2.027zm1.502.927a1.5 1.5 0 00-1.127 0L6.16 3.12l5.018 1.952 1.779-.687-4.395-1.782zM3.06 4.376l4.94 1.922 1.794-.693L4.81 3.667l-1.75.71zm12.273 7.291a3.667 3.667 0 10-7.333 0 3.667 3.667 0 007.333 0zm-3.638-2.332l.057.01.042.014.045.023.031.021 1.699 1.695.038.046a.334.334 0 01-.463.464l-.047-.038-1.098-1.099v3.53l-.005.06a.334.334 0 01-.268.268l-.06.005-.06-.005a.334.334 0 01-.268-.268l-.005-.06v-3.528l-1.098 1.097-.046.038a.334.334 0 01-.379 0l-.046-.038-.039-.046a.334.334 0 010-.38l.039-.046 1.675-1.674.038-.03.048-.029.056-.02.04-.008.037-.003.037.001z"
      ></path>
    </svg>
  );
}
