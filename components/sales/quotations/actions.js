"use client";
import { PlusIcon, VerticalDotIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { PageActions } from "@/components/ui/page";
import { useCallback, useEffect, useState } from "react";

// this hooks call's the callback function when the specified media query matches
function useMediaQueryCallback(mq, callback) {
  useEffect(() => {
    const media = window.matchMedia(mq);
    function observeMediaQueryChange() {
      if (media.matches) {
        callback();
      }
    }
    media.addEventListener("change", observeMediaQueryChange);
    return () => media.removeEventListener("change", observeMediaQueryChange);
  }, [callback, mq]);
}

function QuotationsPageAction() {
  const [mobileActionOpen, setMobileActionOpen] = useState(false);
  const closeMobileActionMenu = useCallback(
    () => setMobileActionOpen(false),
    []
  );
  useMediaQueryCallback("(min-width:768px)", closeMobileActionMenu);
  return (
    <>
      <PageActions className="md:hidden flex">
        <DropdownMenu
          open={mobileActionOpen}
          onOpenChange={setMobileActionOpen}
        >
          <DropdownMenuTrigger asChild>
            <IconButton intent="neutralSoft" className="bg-transparent">
              <VerticalDotIcon />
            </IconButton>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuGroup>
              <DropdownMenuItem>
                <DropdownMenuIcon>
                  <PlusIcon />
                </DropdownMenuIcon>
                Create New Quotation
              </DropdownMenuItem>
            </DropdownMenuGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </PageActions>
      <PageActions className="md:flex hidden">
        <Button size="2" iconStart={PlusIcon}>
          Create New Quotation
        </Button>
      </PageActions>
    </>
  );
}
export { QuotationsPageAction };
