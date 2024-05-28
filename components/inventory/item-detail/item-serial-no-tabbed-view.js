import React, { Fragment, useState } from "react";
import { ExpandableSearch } from "@/components/expandable-search";
import { EditIcon, EyeIcon, TrashIcon, UnfoldIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { HeadingLg } from "@/components/ui/typography";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { IconButton } from "@/components/ui/icon-button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useInventorySerialNumbers } from "@/query-mutations/inventory";

export function ItemSerialNoTabbedView({ itemId }) {
  const { data: serialNumbers, isLoading } = useInventorySerialNumbers({
    item: itemId,
  });
  const [sort, setSort] = useState(sortOptions[0].value);
  return (
    <div>
      <div className="flex items-center gap-x-3">
        <HeadingLg>Serial Numbers (4)</HeadingLg>
        <div className="ml-auto">
          <ExpandableSearch />
        </div>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button iconStart={UnfoldIcon} intent="outline" size="2">
              Sort
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuRadioGroup value={sort} onValueChange={setSort}>
              {sortOptions.map(({ label, value }) => (
                <DropdownMenuRadioItem key={value} value={value}>
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
      <div className="mt-6">
        <SerialNoTable />
      </div>
    </div>
  );
}

function SerialNoTable() {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Serial Number</TableHead>
          <TableHead>Status</TableHead>
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {[...Array(16).keys()].map((id) => {
          const isEven = id % 2 === 0;
          return (
            <TableRow key={id}>
              <TableCell>NNBBH21200001033</TableCell>
              <TableCell>
                <Badge intent={isEven ? "secondarySoft" : "primarySoft"}>
                  {isEven ? "Unsold" : "Sold"}
                </Badge>
              </TableCell>
              <TableCell>
                {isEven ? (
                  <Fragment>
                    <EditSerialNoDialog>
                      <IconButton
                        className="bg-transparent"
                        intent="neutralSoft"
                      >
                        <EditIcon />
                      </IconButton>
                    </EditSerialNoDialog>

                    <DeleteSerialNoDialog>
                      <IconButton
                        className="bg-transparent hover:text-icon-error text-icon-error"
                        intent="neutralSoft"
                      >
                        <TrashIcon />
                      </IconButton>
                    </DeleteSerialNoDialog>
                  </Fragment>
                ) : (
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <IconButton
                        className="bg-transparent"
                        intent="neutralSoft"
                      >
                        <EyeIcon />
                      </IconButton>
                    </TooltipTrigger>
                    <TooltipContent title="View Invoice" />
                  </Tooltip>
                )}
              </TableCell>
            </TableRow>
          );
        })}
      </TableBody>
    </Table>
  );
}

function EditSerialNoDialog({ children }) {
  const form = useForm({
    defaultValues: {
      serialNo: "",
    },
  });

  function onSubmit(values) {
    console.log({ values });
  }

  return (
    <Dialog>
      <Tooltip>
        <DialogTrigger asChild>
          <TooltipTrigger asChild>{children}</TooltipTrigger>
        </DialogTrigger>
        <TooltipContent title="Edit Serial No." />
      </Tooltip>

      <DialogContentBordered title="Edit Serial Number">
        <div>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)}>
              <FormField
                name="serialNo"
                control={form.control}
                rules={{ required: "Serial No. is required" }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Serial No.</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter Serial No." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <DialogFooterBordered>
                <DialogClose asChild>
                  <Button intent="outline">Cancel</Button>
                </DialogClose>
                <Button type="submit">Update Serial No.</Button>
              </DialogFooterBordered>
            </form>
          </Form>
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

function DeleteSerialNoDialog({ children }) {
  return (
    <AlertDialog>
      <Tooltip>
        <AlertDialogTrigger asChild>
          <TooltipTrigger asChild>{children}</TooltipTrigger>
        </AlertDialogTrigger>
        <TooltipContent title="Delete Serial No." />
      </Tooltip>
      <AlertDialogContentBasic
        title="Remove Stock"
        className="max-w-[432px]"
        description="Are you sure you want to remove this serial Number stock from Ice-Cream? "
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              No, Keep
            </Button>
          </AlertDialogCancel>
          <Button size="2" intent="secondary">
            Yes, Remove
          </Button>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

const sortOptions = [
  {
    label: "All Serial Number",
    value: "allSerialNumber",
  },
  {
    label: "Sold",
    value: "sold",
  },
  {
    label: "Unsold",
    value: "unsold",
  },
  {
    label: "Reduced Stock",
    value: "reducedStock",
  },
];
