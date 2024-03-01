"use client";
import { PlusIcon, VerticalDotIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { PageActions } from "@/components/ui/page";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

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
export function UnitsPageAction() {
  const [mobileActionOpen, setMobileActionOpen] = useState(false);
  const [addUnitModalOpen, setAddUnitModalOpen] = useState(false);
  const closeMobileActionMenu = useCallback(
    () => setMobileActionOpen(false),
    []
  );
  useMediaQueryCallback("(min-width:768px)", closeMobileActionMenu);
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      unitName: "",
      shortUnitName: "",
    },
  });
  function onSubmit(values) {
    console.log("values", values);
  }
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
              <DropdownMenuItem
                onClick={() => {
                  setAddUnitModalOpen(true);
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
        <Dialog open={addUnitModalOpen} onOpenChange={setAddUnitModalOpen}>
          <DialogTrigger asChild>
            <Button size="2" iconStart={PlusIcon}>
              Add New Unit
            </Button>
          </DialogTrigger>
          <DialogContentBordered title="Add New Unit">
            <div>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)}>
                  <div className="flex flex-col gap-y-6">
                    <FormField
                      name="unitName"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Unit Name</FormLabel>
                          <FormControl>
                            <Input placeholder="eg. Kilogram" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      name="shortUnitName"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Short Unit Name</FormLabel>
                          <FormControl>
                            <Input placeholder="eg. Kg" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <DialogFooterBordered>
                    <DialogClose asChild>
                      <Button intent="outline">Cancel</Button>
                    </DialogClose>
                    <Button
                      type="submit"
                      className="capitalize"
                      intent="primary"
                    >
                      Add Unit
                    </Button>
                  </DialogFooterBordered>
                </form>
              </Form>
            </div>
          </DialogContentBordered>
        </Dialog>
      </PageActions>
    </>
  );
}
const schema = z.object({
  unitName: z.string().min(1, {
    message: "Please enter unit name",
  }),
  shortUnitName: z.string().min(1, {
    message: "Please enter short unit name",
  }),
});
