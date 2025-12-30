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
import { useEffect, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { getInventoryItemSearch } from "@/services/inventory";
import { useToast } from "@/hooks/use-toast";
import { useHotKeys } from "@/hooks/use-hot-keys";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

interface BarcodeItem {
  idx: string;
  name: string;
  code: string;
  count: number;
  sales_price: string;
  purchase_price: string;
  primary_unit_title: string;
  secondary_unit_title: string;
  conversion_rate: string;
  secondary_unit_sales_price: string;
  wholesale_price: string;
  wholesale_quantity: string;
  item_type: string;
  net_quantity: string;
  low_stock: string;
}

interface BarcodeFormValues {
  code: string;
  items: BarcodeItem[];
}

function ScanBarcodeDialog({
  children,
  invoiceForm,
  isQuickPos = false,
  type,
}) {
  const { t } = useTranslation();

  const [isOpenDialog, setIsOpenDialog] = useState(false);

  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );

  const enableBarcodeScan = inventorySettings?.enableBarcodeScan ?? false;

  const directBarcodeScan = inventorySettings?.directBarcodeScan;

  const isPurchase = type === "purchase" || type === "purchase-return";

  useEffect(() => {
    if (enableBarcodeScan && directBarcodeScan) {
      setIsOpenDialog(true);
    }
  }, [enableBarcodeScan, directBarcodeScan]);

  return (
    <Dialog open={isOpenDialog} onOpenChange={setIsOpenDialog}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered title={t("scanBarcode")}>
        <div>
          <ScanBarcodeDialogContent
            invoiceForm={invoiceForm}
            setIsOpenDialog={setIsOpenDialog}
            isQuickPos={isQuickPos}
            isPurchase={isPurchase}
          />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

const ScanBarcodeDialogContent = ({
  invoiceForm,
  setIsOpenDialog,
  isQuickPos = false,
  isPurchase = false,
}) => {
  const [isSearchingItem, setIsSearchingItem] = useState(false);
  const { t } = useTranslation();

  const { toast } = useToast();

  const form = useForm<BarcodeFormValues>({
    defaultValues: { code: "", items: [] },
  });

  const itemsForInvoice = form.watch("items").map((item) => ({
    idx: "",
    name: {
      idx: item.idx,
      name: item.name,
      sales_price: item.sales_price,
      purchase_price: item.purchase_price,
      primary_unit_title: item.primary_unit_title,
      secondary_unit_title: item.secondary_unit_title,
      conversion_rate: item.conversion_rate,
    },
    quantity: item.count,
    rate: Number(isPurchase ? item.purchase_price : item.sales_price),
    discountPercent: "",
    discountAmount: "",
    taxPercent: "",
    taxAmount: "",
    amount: "",
  }));

  const itemsForQuickPos = form.watch("items").map((item) => ({
    idx: item?.idx,
    title: item?.name,
    salesPrice: item?.sales_price,
    rate: item?.sales_price,
    quantity: item.count,
    discountPercent: null,
    discountAmount: null,
    primaryUnit: item?.primary_unit_title,
    secondaryUnit: item?.secondary_unit_title,
    conversionRate: item?.conversion_rate,
    secondaryUnitSalesPrice: item?.secondary_unit_sales_price,
    isSecondaryUnit: false,
    wholesalePrice: item?.wholesale_price,
    wholesaleQuantity: item?.wholesale_quantity,
    totalAmount: 0,
    itemType: item?.item_type,
    netQuantity: item?.net_quantity,
    lowStock: item?.low_stock,
  }));

  const { fields, append, remove, update } = useFieldArray({
    name: "items",
    control: form.control,
  });
  async function onSubmit(values) {
    setIsSearchingItem(true);
    try {
      const data = await getInventoryItemSearch({ code: values.code });
      if (data.results?.length === 0) {
        toast({
          title: t("itemNotFound"),
          description: t("enteredCodeDoesntMatchAnyItemsCode"),
          intent: "destructiveOutline",
        });
        form.resetField("code");
      } else {
        const scannedItem = data.results?.[0];
        const existingItemIndex = fields.findIndex(
          (item) => item.idx === scannedItem.idx,
        );

        if (existingItemIndex !== -1) {
          // Item already exists, increment count
          const existingItem = fields[existingItemIndex];
          update(existingItemIndex, {
            ...existingItem,
            count: (existingItem.count || 1) + 1,
          });
        } else {
          // New item, add with count 1
          append({ ...scannedItem, count: 1 });
        }
        form.resetField("code");
      }
    } catch (error) {
      toast({
        title: t("itemNotFound"),
        description: t("enteredCodeDoesntMatchAnyItemsCode"),
        intent: "destructiveOutline",
      });
      form.resetField("code");
    } finally {
      setIsSearchingItem(false);
    }
  }
  function handleSave() {
    if (isQuickPos) {
      const existingItems = invoiceForm.getValues("billingItems") || [];

      const updatedItems = [...existingItems];

      itemsForQuickPos.forEach((newItem) => {
        const existingIndex = updatedItems.findIndex(
          (item) => item.idx === newItem.idx,
        );

        if (existingIndex !== -1) {
          // Item exists, increase quantity
          updatedItems[existingIndex] = {
            ...updatedItems[existingIndex],
            quantity:
              (updatedItems[existingIndex].quantity || 0) + newItem.quantity,
          };
        } else {
          // New item, add to list
          updatedItems.push(newItem);
        }
      });

      invoiceForm.setValue("billingItems", updatedItems);
    } else {
      const existingItems =
        invoiceForm
          .getValues("invoiceItems")
          ?.filter((item) => item.name && item.quantity) || [];

      invoiceForm.setValue("invoiceItems", [
        ...existingItems,
        ...itemsForInvoice,
      ]);
    }

    setIsOpenDialog(false);
  }

  useHotKeys("ctrl+s, meta+s", handleSave, {
    preventDefault: true,
    enableOnFormTags: ["input", "textarea", "select"],
  });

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
                    disabled={!form.watch("code") || isSearchingItem}
                    className="h-11 w-11 relative"
                    type="submit"
                    intent="primary"
                  >
                    {isSearchingItem ? (
                      <span className="animate-spin absolute inset-0 m-auto w-fit h-fit">
                        <svg
                          aria-hidden
                          focusable={false}
                          xmlns="http://www.w3.org/2000/svg"
                          width="19"
                          height="19"
                          fill="none"
                          viewBox="0 0 19 19"
                        >
                          <path
                            fill="#65636D"
                            fillRule="evenodd"
                            d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
                            clipRule="evenodd"
                          ></path>
                        </svg>
                      </span>
                    ) : (
                      <CheckIcon />
                    )}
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
                    key={field?.idx}
                    field={field}
                    index={index}
                    remove={remove}
                    update={update}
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
          <Button
            onClick={() => {
              handleSave();
            }}
            disabled={fields.length === 0}
            intent="primary"
          >
            <>
              {t("save")}{" "}
              <span className="text-14 font-normal opacity-70">(Ctrl + S)</span>
            </>
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const BarcodeItemCard = ({ field, remove, index, update }) => {
  const handleCountChange = (newCount: number | ((prev: number) => number)) => {
    const updatedCount =
      typeof newCount === "function" ? newCount(field.count || 1) : newCount;
    update(index, { ...field, count: updatedCount });
  };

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
        <IncreaseOrDecreaseNumberInput
          count={field.count || 1}
          setCount={handleCountChange}
          disabled={false}
        />
        <IconButton intent="ghost" onClick={() => remove(index)}>
          <RedCrossIcon />
        </IconButton>
      </div>
    </li>
  );
};
export default ScanBarcodeDialog;
