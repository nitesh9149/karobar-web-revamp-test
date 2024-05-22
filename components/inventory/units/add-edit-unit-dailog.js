import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import React, { useCallback, useState } from "react";
import { UnitForm, UnitFormContent } from "./unit-form";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import { EditIcon, PlusIcon, VerticalDotsIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { PageActions } from "@/components/ui/page";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useMediaQueryCallback } from "@/hooks/use-media";

const AddEditUnitDailog = ({ isEditMode = false, unitDetails }) => {
  const [showUnitDialog, setShowUnitDailog] = useState(false);
  const [mobileActionOpen, setMobileActionOpen] = useState(false);
  const closeMobileActionMenu = useCallback(
    () => setMobileActionOpen(false),
    []
  );
  useMediaQueryCallback("(min-width:768px)", closeMobileActionMenu);

  return (
    <Dialog open={showUnitDialog} onOpenChange={setShowUnitDailog}>
      {isEditMode ? (
        <Tooltip>
          <TooltipTrigger asChild>
            <DialogTrigger asChild>
              <IconButton intent="ghost" label="Units Edit Button">
                <EditIcon />
              </IconButton>
            </DialogTrigger>
          </TooltipTrigger>
          <TooltipContent title="Edit Unit" />
        </Tooltip>
      ) : (
        <>
          <PageActions className="md:hidden flex">
            <DropdownMenu
              open={mobileActionOpen}
              onOpenChange={setMobileActionOpen}
            >
              <DropdownMenuTrigger asChild>
                <IconButton intent="neutralSoft" className="bg-transparent">
                  <VerticalDotsIcon />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuGroup>
                  <DropdownMenuItem
                    onClick={() => {
                      setShowUnitDailog(true);
                    }}
                  >
                    <DropdownMenuIcon>
                      <PlusIcon />
                    </DropdownMenuIcon>
                    Add New Unit
                  </DropdownMenuItem>
                </DropdownMenuGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </PageActions>
          <PageActions className="md:flex hidden">
            <DialogTrigger asChild>
              <Button size="2" iconStart={PlusIcon}>
                Add New Unit
              </Button>
            </DialogTrigger>
          </PageActions>
        </>
      )}
      <UnitFormContent title={`${isEditMode ? "Edit " : "Add New "}Unit`}>
        <UnitForm
          isEditMode={isEditMode}
          unitDetails={unitDetails}
          onClose={() => setShowUnitDailog(false)}
        />
      </UnitFormContent>
    </Dialog>
  );
};
export { AddEditUnitDailog };
