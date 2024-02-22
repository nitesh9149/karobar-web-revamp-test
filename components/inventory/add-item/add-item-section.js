"use client";
import React, { useState } from "react";
import { AddItemForm } from "./add-item-form";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { DefaultUnitForm } from "@/components/settings/inventory/default-unit-form";
import { AddCategoryForm } from "@/components/settings/parties/add-category-form";
import { useToggle } from "@/hooks/use-toggle";
import { AddSerialNumberForm } from "./add-serial-number-form";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { BodyMd, HeadingLg } from "@/components/ui/typography";

export const AddItemSection = () => {
  const [isUnitDialogOpen, setUnitDialogOpen] = useState(false);
  const [isCategoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [isOpeningStockDialogOpen, toggleOpeningStockDialog] = useToggle();
  const [isAddSerialNumberDialogOpen, toggleSerialNumberDialog] = useToggle();
  return (
    <>
      <AddItemForm
        openUnitDialog={() => setUnitDialogOpen(true)}
        openCategoryDialog={() => setCategoryDialogOpen(true)}
        toggleOpeningStockDialog={toggleOpeningStockDialog}
      />
      <Dialog open={isUnitDialogOpen} onOpenChange={setUnitDialogOpen}>
        <DialogContent className="p-0 lg:max-w-lg">
          <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
            <DialogTitle>Select Measuring Unit</DialogTitle>
          </DialogHeader>
          <DefaultUnitForm />
        </DialogContent>
      </Dialog>
      <Dialog open={isCategoryDialogOpen} onOpenChange={setCategoryDialogOpen}>
        <DialogContent className="p-0 max-w-lg">
          <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
            <DialogTitle>Add New Category</DialogTitle>
          </DialogHeader>
          <AddCategoryForm />
        </DialogContent>
      </Dialog>
      <Dialog
        open={isOpeningStockDialogOpen}
        onOpenChange={toggleOpeningStockDialog}
      >
        <DialogContent className="p-0 w-4/5 md:max-w-[500px]">
          <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
            <DialogTitle>Opening Stock</DialogTitle>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center px-[50px] pt-3 pb-12 text-center">
            <div className="p-5 md:p-10">
              <StockIcon />
            </div>
            <HeadingLg className="pb-1.5">
              Ready to Add Your Products?
            </HeadingLg>
            <BodyMd weight="400" className="text-default-secondary">
              You can do it by typing it manually.
            </BodyMd>
            <DialogFooter className="pt-6 gap-3">
              <DialogClose asChild>
                <Button intent="outline" size="2">
                  Cancel
                </Button>
              </DialogClose>
              <Button
                size="2"
                iconStart={PlusIcon}
                onClick={() => {
                  toggleOpeningStockDialog();
                  toggleSerialNumberDialog();
                }}
              >
                Add Manually
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>
      <Dialog
        open={isAddSerialNumberDialogOpen}
        onOpenChange={toggleSerialNumberDialog}
      >
        <DialogContent className="p-0 max-w-[500px]">
          <DialogHeader className="border-b-2 border-b-soft py-3.5 px-6">
            <DialogTitle>Add Serial Number</DialogTitle>
          </DialogHeader>
          <AddSerialNumberForm />
        </DialogContent>
      </Dialog>
    </>
  );
};

function StockIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="226"
      height="226"
      fill="none"
      viewBox="0 0 226 226"
    >
      <circle cx="113" cy="113" r="72" fill="#F3F1F5"></circle>
      <path
        fill="#01AE60"
        fillOpacity="0.224"
        d="M71.75 91.438a12.482 12.482 0 00-9 8.999 12.482 12.482 0 00-9-9c4.42-1.13 7.87-4.58 9-9 1.13 4.42 4.58 7.87 9 9z"
      ></path>
      <path
        fill="#fff"
        d="M170.219 142.197a7.487 7.487 0 00-5.4 5.4 7.489 7.489 0 00-5.4-5.4 7.49 7.49 0 005.4-5.4 7.489 7.489 0 005.4 5.4z"
      ></path>
      <mask
        id="mask0_5245_42763"
        style={{ maskType: "alpha" }}
        width="144"
        height="144"
        x="41"
        y="41"
        maskUnits="userSpaceOnUse"
      >
        <circle cx="113" cy="113" r="72" fill="#F3F1F5"></circle>
      </mask>
      <g filter="url(#filter0_dd_5245_42763)" mask="url(#mask0_5245_42763)">
        <mask id="path-5-inside-1_5245_42763" fill="#fff">
          <path d="M74 72a8 8 0 018-8h63a8 8 0 018 8v113H74V72z"></path>
        </mask>
        <g filter="url(#filter1_i_5245_42763)">
          <path
            fill="#FAF9FB"
            d="M74 72a8 8 0 018-8h63a8 8 0 018 8v113H74V72z"
          ></path>
        </g>
        <path
          fill="#65636D"
          d="M71 72c0-6.075 4.925-11 11-11h63c6.075 0 11 4.925 11 11h-6a5 5 0 00-5-5H82a5 5 0 00-5 5h-6zm82 113H74h79zm-82 0V72c0-6.075 4.925-11 11-11v6a5 5 0 00-5 5v113h-6zm74-124c6.075 0 11 4.925 11 11v113h-6V72a5 5 0 00-5-5v-6z"
          mask="url(#path-5-inside-1_5245_42763)"
        ></path>
        <g filter="url(#filter2_ddd_5245_42763)">
          <rect
            width="62.013"
            height="62.013"
            x="82.406"
            y="90.008"
            fill="#fff"
            rx="10.336"
          ></rect>
          <rect
            width="61.309"
            height="61.309"
            x="82.759"
            y="90.36"
            stroke="#1C0037"
            strokeOpacity="0.11"
            strokeWidth="0.705"
            rx="9.983"
          ></rect>
          <path
            stroke="#3AB98D"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeMiterlimit="10"
            strokeWidth="2.819"
            d="M89.883 110.964v-6.718H96.6M136.956 110.964v-6.718h-6.718M89.883 131.121v6.718H96.6M136.956 131.121v6.718h-6.718M96.648 109.27v10.077M104.977 109.27v10.077M130.238 109.27v10.077M121.762 109.27v10.077M113.453 109.27v10.077M89.883 124.426h47.026M96.648 129.426v3.359M104.977 129.426v1.679M130.238 129.426v3.359M121.762 129.426v1.679M113.453 129.426v1.679"
          ></path>
        </g>
      </g>
      <defs>
        <filter
          id="filter0_dd_5245_42763"
          width="159"
          height="201"
          x="34"
          y="32"
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          ></feColorMatrix>
          <feOffset dy="8"></feOffset>
          <feGaussianBlur stdDeviation="20"></feGaussianBlur>
          <feComposite in2="hardAlpha" operator="out"></feComposite>
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.24 0 0 0 0.051 0"></feColorMatrix>
          <feBlend
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5245_42763"
          ></feBlend>
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          ></feColorMatrix>
          <feMorphology
            in="SourceAlpha"
            radius="16"
            result="effect2_dropShadow_5245_42763"
          ></feMorphology>
          <feOffset dy="12"></feOffset>
          <feGaussianBlur stdDeviation="16"></feGaussianBlur>
          <feComposite in2="hardAlpha" operator="out"></feComposite>
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.055 0"></feColorMatrix>
          <feBlend
            in2="effect1_dropShadow_5245_42763"
            result="effect2_dropShadow_5245_42763"
          ></feBlend>
          <feBlend
            in="SourceGraphic"
            in2="effect2_dropShadow_5245_42763"
            result="shape"
          ></feBlend>
        </filter>
        <filter
          id="filter1_i_5245_42763"
          width="79"
          height="122.5"
          x="74"
          y="64"
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
          <feBlend
            in="SourceGraphic"
            in2="BackgroundImageFix"
            result="shape"
          ></feBlend>
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          ></feColorMatrix>
          <feOffset dy="1.5"></feOffset>
          <feGaussianBlur stdDeviation="1"></feGaussianBlur>
          <feComposite
            in2="hardAlpha"
            k2="-1"
            k3="1"
            operator="arithmetic"
          ></feComposite>
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.133 0"></feColorMatrix>
          <feBlend
            in2="shape"
            result="effect1_innerShadow_5245_42763"
          ></feBlend>
        </filter>
        <filter
          id="filter2_ddd_5245_42763"
          width="73.287"
          height="73.992"
          x="76.769"
          y="86.484"
          colorInterpolationFilters="sRGB"
          filterUnits="userSpaceOnUse"
        >
          <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          ></feColorMatrix>
          <feMorphology
            in="SourceAlpha"
            radius="1.409"
            result="effect1_dropShadow_5245_42763"
          ></feMorphology>
          <feOffset dy="1.409"></feOffset>
          <feGaussianBlur stdDeviation="1.057"></feGaussianBlur>
          <feComposite in2="hardAlpha" operator="out"></feComposite>
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.24 0 0 0 0.051 0"></feColorMatrix>
          <feBlend
            in2="BackgroundImageFix"
            result="effect1_dropShadow_5245_42763"
          ></feBlend>
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          ></feColorMatrix>
          <feMorphology
            in="SourceAlpha"
            radius="2.819"
            result="effect2_dropShadow_5245_42763"
          ></feMorphology>
          <feOffset dy="2.114"></feOffset>
          <feGaussianBlur stdDeviation="4.228"></feGaussianBlur>
          <feComposite in2="hardAlpha" operator="out"></feComposite>
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.055 0"></feColorMatrix>
          <feBlend
            in2="effect1_dropShadow_5245_42763"
            result="effect2_dropShadow_5245_42763"
          ></feBlend>
          <feColorMatrix
            in="SourceAlpha"
            result="hardAlpha"
            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
          ></feColorMatrix>
          <feMorphology
            in="SourceAlpha"
            radius="5.638"
            result="effect3_dropShadow_5245_42763"
          ></feMorphology>
          <feOffset dy="2.819"></feOffset>
          <feGaussianBlur stdDeviation="5.638"></feGaussianBlur>
          <feComposite in2="hardAlpha" operator="out"></feComposite>
          <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.078 0"></feColorMatrix>
          <feBlend
            in2="effect2_dropShadow_5245_42763"
            result="effect3_dropShadow_5245_42763"
          ></feBlend>
          <feBlend
            in="SourceGraphic"
            in2="effect3_dropShadow_5245_42763"
            result="shape"
          ></feBlend>
        </filter>
      </defs>
    </svg>
  );
}
