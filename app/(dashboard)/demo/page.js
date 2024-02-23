"use client";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { InputwithIcons } from "@/components/ui/input";
import { Textarea } from "@/components/ui/text-area";
import React from "react";
import { useForm } from "react-hook-form";

export default function DemoPage() {
  return (
    <div>
      <Dialog>
        <DialogTrigger asChild>
          <Button>Add Stock</Button>
        </DialogTrigger>
        <DialogContentBordered className="max-w-xl" title="Add Stock">
          <AddStockForm />
        </DialogContentBordered>
      </Dialog>

      <Dialog>
        <DialogTrigger asChild>
          <Button intent="secondary">Reduce Stock</Button>
        </DialogTrigger>
        <DialogContentBordered classNam e="max-w-xl" title="Add Stock">
          <ReduceStockForm />
        </DialogContentBordered>
      </Dialog>
    </div>
  );
}

function AddStockForm(props) {
  const form = useForm({
    defaultValues: { quantity: "0", purchasePrice: "0", description: "" },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                name="quantity"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <InputwithIcons endIcon="Box" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="purchasePrice"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purchase Price</FormLabel>
                    <FormControl>
                      <InputwithIcons endIcon="Box" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              name="description"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write Description here...."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </DialogContentBorderedScrollableArea>

        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button>Add Stock</Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

function ReduceStockForm(props) {
  const form = useForm({
    defaultValues: { quantity: "0", salesPrice: "0", description: "" },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                name="quantity"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    <FormControl>
                      <InputwithIcons endIcon="Box" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                name="salesPrice"
                control={form.control}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Sales Price</FormLabel>
                    <FormControl>
                      <InputwithIcons endIcon="Box" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              name="description"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write Description here...."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </DialogContentBorderedScrollableArea>

        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button intent="secondary">Reduce Stock</Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}
