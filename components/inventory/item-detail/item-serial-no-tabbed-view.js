import React, { Fragment, useState } from "react";
import { ExpandableSearch } from "@/components/expandable-search";
import { EditIcon, EyeIcon, TrashIcon, UnfoldIcon } from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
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
  TableSkeleton,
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
import {
  useDeleteInventorySerialNumber,
  useInventorySerialNumbers,
  useUpdateSerialNumber,
} from "@/query-mutations/inventory";
import { useToast } from "@/hooks/use-toast";
import { useDebounce } from "@uidotdev/usehooks";
import { TableEmptySection } from "./table-empty";

export function ItemSerialNoTabbedView({ item }) {
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState(sortOptions[0].value);
  const debouncedSearch = useDebounce(search, 300);
  const { data: serialNumbers, isLoading } = useInventorySerialNumbers(
    {
      search: debouncedSearch,
      item: item?.idx,
      ordering: sort === "all" ? "" : sort,
    },
    { enabled: !!item?.idx }
  );

  return (
    <div>
      <div className="flex items-center gap-x-3">
        <HeadingLg>Serial Numbers ({serialNumbers?.count ?? 0})</HeadingLg>
        <div className="ml-auto">
          <ExpandableSearch value={search} onChange={setSearch} />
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
        {isLoading || serialNumbers?.count > 0 ? (
          <SerialNoTable
            serialNumbers={serialNumbers}
            itemName={item?.name}
            isLoading={isLoading}
          />
        ) : (
          <TableEmptySection title="Serial Numbers" />
        )}
      </div>
    </div>
  );
}

function SerialNoTable({ serialNumbers, itemName, isLoading }) {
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
        {isLoading ? (
          <TableSkeleton col={3} />
        ) : (
          serialNumbers?.results?.map((serial) => (
            <TableRow key={serial.idx}>
              <TableCell>{serial?.number}</TableCell>
              <TableCell>
                <Badge
                  intent={
                    serial?.status === "unsold"
                      ? "secondarySoft"
                      : "primarySoft"
                  }
                >
                  {serial?.status_title}
                </Badge>
              </TableCell>
              <TableCell>
                {serial?.status === "unsold" ? (
                  <Fragment>
                    <EditSerialNoDialog serial={serial}>
                      <IconButton
                        className="bg-transparent"
                        intent="neutralSoft"
                      >
                        <EditIcon />
                      </IconButton>
                    </EditSerialNoDialog>
                    <DeleteSerialNoDialog serial={serial} itemName={itemName} />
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
          ))
        )}
      </TableBody>
    </Table>
  );
}

function EditSerialNoDialog({ serial, children }) {
  const { toast } = useToast();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const form = useForm({
    defaultValues: {
      serialNo: serial?.number || "",
    },
  });

  const updateSerialNumberMutation = useUpdateSerialNumber({
    id: serial?.idx,
    itemId: serial?.item,
    onSuccess: () => {
      toast({ title: "Serial Number Updated" });
      setDialogOpen(false);
    },
    onError: (error) => {
      const errorObj = error?.response?.data?.detail;
      const backEndFrontendMap = { number: "serialNo" };
      for (let key of Object.keys(errorObj)) {
        form.setError(backEndFrontendMap[key], {
          type: "custom",
          message: errorObj[key][0],
        });
      }
    },
  });

  function onSubmit(values) {
    updateSerialNumberMutation.mutate({ number: values.serialNo });
  }

  return (
    <Dialog open={isDialogOpen} onOpenChange={setDialogOpen}>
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
                <ButtonWithLoader
                  disabledAndLoading={updateSerialNumberMutation.isPending}
                  type="submit"
                >
                  Update Serial No.
                </ButtonWithLoader>
              </DialogFooterBordered>
            </form>
          </Form>
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

function DeleteSerialNoDialog({ serial, itemName }) {
  const { toast } = useToast();
  const [isDialogOpen, setDialogOpen] = useState(false);
  const deleteSerialMutation = useDeleteInventorySerialNumber(serial?.idx, {
    itemId: serial?.item,
    onSuccess: () => {
      toast({
        title: "Serial Number Deleted Successfully",
      });
      setDialogOpen(false);
    },
    onError: ({ response }) => {
      const message =
        response?.non_field_errors?.[0] ?? response?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
    },
  });

  return (
    <AlertDialog open={isDialogOpen} onOpenChange={setDialogOpen}>
      <Tooltip>
        <AlertDialogTrigger asChild>
          <TooltipTrigger asChild>
            <IconButton
              className="bg-transparent hover:text-icon-error text-icon-error"
              intent="neutralSoft"
            >
              <TrashIcon />
            </IconButton>
          </TooltipTrigger>
        </AlertDialogTrigger>
        <TooltipContent title="Delete Serial No." />
      </Tooltip>
      <AlertDialogContentBasic
        title="Remove Stock"
        className="max-w-[432px]"
        description={`Are you sure you want to remove this serial Number stock from ${itemName}? `}
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              No, Keep
            </Button>
          </AlertDialogCancel>
          <ButtonWithLoader
            disabledAndLoading={deleteSerialMutation.isPending}
            onClick={() => deleteSerialMutation.mutate()}
            size="2"
            intent="secondary"
          >
            Yes, Remove
          </ButtonWithLoader>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

const sortOptions = [
  {
    label: "All Serial Number",
    value: "all",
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
