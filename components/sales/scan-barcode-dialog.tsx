import { useFieldArray, useForm } from "react-hook-form";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "../ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { IconButton } from "../ui/icon-button";
import { CheckIcon, RedCrossIcon } from "../icons";
import { Button, ButtonWithLoader } from "../ui/button";
import { useTranslation } from "@/lib/next-i18next";
import { BodySm } from "../ui/typography";
import { IncreaseOrDecreaseNumberInput } from "@/features/quick-pos/components/increase-decrease-number-input";
import { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";

interface BarcodeItem {
  id: string;
  name: string;
  code: string;
}

interface BarcodeFormValues {
  code: string;
  items: BarcodeItem[];
}

function ScanBarcodeDialog({ children }) {
  const { t } = useTranslation();
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered title={t("scanBarcode")}>
        <div>
          <ScanBarcodeDialogContent />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

const ScanBarcodeDialogContent = () => {
  const { t } = useTranslation();
  const form = useForm<BarcodeFormValues>({
    defaultValues: { code: "", items: [] },
  });
  const { fields, remove } = useFieldArray({
    name: "items",
    control: form.control,
  });
  function onSubmit(values) {
    console.log("Scanned Code:", values);
    form.setValue("items", itemsList);
  }
  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.stopPropagation();
          form.handleSubmit(onSubmit)(e);
        }}
      >
        <div className="min-h-96 space-y-4">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <div className="flex gap-2 items-center">
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="enterOrScanCode"
                      autoComplete="off"
                      {...field}
                    />
                  </FormControl>
                  <IconButton
                    disabled={!form.watch("code")}
                    className="h-11 w-11"
                    type="submit"
                    intent="primary"
                  >
                    <CheckIcon />
                  </IconButton>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          {fields.length > 0 && (
            <div className="py-2 space-y-3">
              <BodySm className="font-semibold text-default">
                {t("addedItems")} ({fields.length})
              </BodySm>
              <ul className="max-h-[50vh] overflow-y-auto scrollbar-thin pr-1">
                {fields.map((field, index) => (
                  <BarcodeItemCard
                    key={field.id}
                    field={field}
                    index={index}
                    remove={remove}
                  />
                ))}
              </ul>
            </div>
          )}
        </div>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader
            disabled={fields.length === 0}
            intent="primary"
            disabledAndLoading={false}
          >
            <>
              {t("save")}{" "}
              <span className="text-14 font-normal opacity-70">(Ctrl + S)</span>
            </>
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const BarcodeItemCard = ({ field, remove, index }) => {
  const [count, setCount] = useState(1);
  return (
    <li className="flex justify-between py-3 border-t border-soft">
      <div className="space-y-1">
        <Tooltip>
          <TooltipTrigger>
            <BodySm className="text-default font-medium truncate max-w-64">
              {field.name}
            </BodySm>
          </TooltipTrigger>
          <TooltipContent className="max-w-64" title={field.name} />
        </Tooltip>
        <BodySm className="font-normal">{field.code}</BodySm>
      </div>
      <div className="flex gap-1.5">
        <IncreaseOrDecreaseNumberInput count={count} setCount={setCount} />
        <IconButton intent="ghost" onClick={() => remove(index)}>
          <RedCrossIcon />
        </IconButton>
      </div>
    </li>
  );
};

const itemsList = [
  { id: "1", name: "Organic Apples", code: "0293847561" },
  {
    id: "2",
    name: "Fair Trade Bananas Fair Trade Bananas Fair Trade Bananas Fair Trade Bananas Fair Trade Bananas",
    code: "1234567890",
  },
  { id: "3", name: "Grapes", code: "0987654321" },
  { id: "4", name: "Oranges", code: "5678901234" },
  { id: "5", name: "Strawberries", code: "3456789012" },
  { id: "6", name: "Blueberries", code: "2345678901" },
  { id: "7", name: "Pineapples", code: "4567890123" },
];
export default ScanBarcodeDialog;
