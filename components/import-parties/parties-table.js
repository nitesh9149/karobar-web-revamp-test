import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";
import { EditIcon, TrashIcon } from "../icons";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { IconButton } from "../ui/icon-button";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogTrigger,
  DialogClose,
  DialogFooter,
  DialogHeader,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { columns } from "@/app/(dashboard)/import-parties/page";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useForm } from "react-hook-form";
import { Input } from "../ui/input";
import { useState } from "react";
import * as z from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { sleep } from "@/lib/utils";
import { ToggleButton, ToggleButtonGroup } from "../ui/toggle-button";

function PartiesToImportTable({ partiesToImport, deleteDataRow }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column}>{column}</TableHead>
          ))}
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {partiesToImport.map((row, index) => (
          <TableRow key={index}>
            {columns.map((column) => (
              <TableCell key={column}>{row[column]}</TableCell>
            ))}
            <TableCell>
              <ImportPartyDetailModal />
              <IconButton
                label="Delete"
                onClick={() => deleteDataRow(row.id)}
                intent="neutralSoft"
                className="bg-transparent hover:text-icon-error text-icon-error"
              >
                <TrashIcon />
              </IconButton>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

function PartiesWithErrorTable({ partiesWithError, deleteDataRow }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {columns.map((column) => (
            <TableHead key={column}>{column}</TableHead>
          ))}
          <TableHead>Action</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {partiesWithError.map((row, index) => (
          <TableRow key={index}>
            {columns.map((column) => {
              const cell = row[column];
              return (
                <TableCell key={column}>
                  {typeof cell === "object" ? (
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <button className="flex gap-2 items-center text-icon-error">
                          <span>
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="14"
                              height="14"
                              viewBox="0 0 14 14"
                              fill="none"
                            >
                              <path
                                d="M7.20036 10.333C7.38925 10.333 7.54758 10.2691 7.67536 10.1413C7.80314 10.0136 7.86702 9.85523 7.86702 9.66634C7.86702 9.47745 7.80314 9.31912 7.67536 9.19134C7.54758 9.06356 7.38925 8.99967 7.20036 8.99967C7.01147 8.99967 6.85314 9.06356 6.72536 9.19134C6.59758 9.31912 6.53369 9.47745 6.53369 9.66634C6.53369 9.85523 6.59758 10.0136 6.72536 10.1413C6.85314 10.2691 7.01147 10.333 7.20036 10.333ZM7.20036 7.66634C7.38925 7.66634 7.54758 7.60245 7.67536 7.47468C7.80314 7.3469 7.86702 7.18856 7.86702 6.99967V4.33301C7.86702 4.14412 7.80314 3.98579 7.67536 3.85801C7.54758 3.73023 7.38925 3.66634 7.20036 3.66634C7.01147 3.66634 6.85314 3.73023 6.72536 3.85801C6.59758 3.98579 6.53369 4.14412 6.53369 4.33301V6.99967C6.53369 7.18856 6.59758 7.3469 6.72536 7.47468C6.85314 7.60245 7.01147 7.66634 7.20036 7.66634ZM7.20036 13.6663C6.27814 13.6663 5.41147 13.4913 4.60036 13.1413C3.78925 12.7913 3.08369 12.3163 2.48369 11.7163C1.88369 11.1163 1.40869 10.4108 1.05869 9.59968C0.708691 8.78856 0.533691 7.9219 0.533691 6.99967C0.533691 6.07745 0.708691 5.21079 1.05869 4.39967C1.40869 3.58856 1.88369 2.88301 2.48369 2.28301C3.08369 1.68301 3.78925 1.20801 4.60036 0.858008C5.41147 0.508008 6.27814 0.333008 7.20036 0.333008C8.12258 0.333008 8.98925 0.508008 9.80036 0.858008C10.6115 1.20801 11.317 1.68301 11.917 2.28301C12.517 2.88301 12.992 3.58856 13.342 4.39967C13.692 5.21079 13.867 6.07745 13.867 6.99967C13.867 7.9219 13.692 8.78856 13.342 9.59968C12.992 10.4108 12.517 11.1163 11.917 11.7163C11.317 12.3163 10.6115 12.7913 9.80036 13.1413C8.98925 13.4913 8.12258 13.6663 7.20036 13.6663ZM7.20036 12.333C8.68925 12.333 9.95036 11.8163 10.9837 10.783C12.017 9.74967 12.5337 8.48856 12.5337 6.99967C12.5337 5.51079 12.017 4.24967 10.9837 3.21634C9.95036 2.18301 8.68925 1.66634 7.20036 1.66634C5.71147 1.66634 4.45036 2.18301 3.41703 3.21634C2.38369 4.24967 1.86702 5.51079 1.86702 6.99967C1.86702 8.48856 2.38369 9.74967 3.41703 10.783C4.45036 11.8163 5.71147 12.333 7.20036 12.333Z"
                                fill="currentColor"
                              />
                            </svg>
                          </span>
                          <span>{cell.title}</span>
                        </button>
                      </TooltipTrigger>
                      <TooltipContent
                        intent="error"
                        className="max-w-40"
                        title={cell.message}
                      />
                    </Tooltip>
                  ) : (
                    cell
                  )}
                </TableCell>
              );
            })}
            <TableCell>
              <ImportPartyDetailModal />
              <IconButton
                label="Delete"
                onClick={() => deleteDataRow(row.id)}
                intent="neutralSoft"
                className="bg-transparent hover:text-icon-error text-icon-error"
              >
                <TrashIcon />
              </IconButton>
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}

const partyTypes = ["Customer", "Supplier"];
const openingBalanceTypes = ["To Give", "To Recieve"];

const schema = z.object({
  fullName: z.string().min(1, {
    message: "Full Name is required",
  }),
  phoneNumber: z.coerce.number().min(1, {
    message: "Phone Number is required",
  }),
  partyType: z.string().min(1, {
    message: "Party Type is required",
  }),
  partyAddress: z.string().min(1, { message: "Party Address is required" }),
  openingBalance: z.coerce.number().min(1, {
    message: "Opening Balance is required",
  }),
  openingBalanceType: z.string().min(1, {
    message: "Opening Balance Type is required",
  }),
});

function ImportPartyDetailModal() {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <IconButton
          label="Edit"
          intent="neutralSoft"
          className="bg-transparent"
        >
          <EditIcon />
        </IconButton>
      </DialogTrigger>
      <DialogContent className="py-4 max-w-2xl">
        <DialogHeader>
          <DialogTitle className="pb-3.5">Edit Party Details</DialogTitle>
        </DialogHeader>
        <ImportPartyDetailForm afterSubmit={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ImportPartyDetailForm({ afterSubmit }) {
  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      fullName: "",
      phoneNumber: "",
      partyType: "",
      partyAddress: "",
      openingBalance: "",
      openingBalanceType: "",
    },
  });

  async function onSubmit(values) {
    await sleep(5000);
    afterSubmit();
  }

  return (
    <Form {...form}>
      <form noValidate onSubmit={form.handleSubmit(onSubmit)}>
        <div className="-mx-6 px-6 py-4 border-y border-border">
          <div className="grid grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Full Name</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter the name of party" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter party phone no."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="partyType"
              render={({ field: { onChange, ...otherField } }) => (
                <FormItem>
                  <FormLabel>Party Type</FormLabel>
                  <ToggleButtonGroup>
                    {partyTypes.map((partyType) => (
                      <ToggleButton
                        onClick={() => {
                          onChange(partyType);
                        }}
                        size="2"
                        intent={
                          otherField.value === partyType
                            ? "primary"
                            : "neutralAccent"
                        }
                        key={partyType}
                        {...otherField}
                      >
                        {partyType}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="partyAddress"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Party Address</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter party address" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="openingBalance"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Opening Balance</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="Enter opening balance"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="openingBalanceType"
              render={({ field: { onChange, ...otherField } }) => (
                <FormItem>
                  <FormLabel>Opening Balance Type</FormLabel>
                  <ToggleButtonGroup>
                    {openingBalanceTypes.map((openingBalanceType) => (
                      <ToggleButton
                        key={openingBalanceType}
                        onClick={() => onChange(openingBalanceType)}
                        intent={
                          otherField.value === openingBalanceType
                            ? "primary"
                            : "neutralAccent"
                        }
                        {...otherField}
                      >
                        {openingBalanceType}
                      </ToggleButton>
                    ))}
                  </ToggleButtonGroup>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button disabled={form.formState.isSubmitting} type="submit">
            Update Details
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
}

export { PartiesToImportTable, PartiesWithErrorTable };
