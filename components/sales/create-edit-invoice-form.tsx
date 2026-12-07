import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  DatePicker as DatePickerBase,
  Input,
  PositiveDecimalInput as PositiveDecimalInputBase,
} from "@/components/ui/input";
import { useFieldArray, useForm } from "react-hook-form";
import { IconButton as IconButtonBase } from "@/components/ui/icon-button";
import {
  CheckIcon,
  ChevronDown,
  EditIcon,
  MinusIcon,
  PdfIcon,
  PlusIcon,
  TrashFillIcon,
  WarningIcon,
} from "@/components/icons";
import { Textarea } from "@/components/ui/text-area";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import {
  cn,
  extractImageFiles,
  extractSerialNumber,
  getConcatenatedPrefixAndSerial,
  getHiddenInvoiceNumber,
  getIsHiddenInvoiceNumber,
  findTaxRateOptionValue,
  getTaxRateName,
  getTransactionStatusTransKey,
  parseTaxRateOptionValue,
  transformTaxOptions,
  isGreaterThanGivenDigits,
  updatePrefixInLocalStorage,
} from "@/utils";
import { PaymentSelect as PaymentSelectBase } from "@/components/payment-select";
import { MultiImageUploadWithDeletedImagesId as MultiImageUploadWithDeletedImagesIdBase } from "@/components/multi-image-upload";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent as SelectContentBase,
  SelectItemWithItemText,
  SelectItemWithTruncatedText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Fragment,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { PartiesCombobox as PartiesComboboxBase } from "@/components/parties-combobox";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { addDays, differenceInDays, formatISO } from "date-fns";
import {
  useCreateOrUpdatePurchase,
  useCreateOrUpdateQuotation,
  useCreateOrUpdateSales,
  useDeletePurchase,
  useDeleteQuotation,
  useDeleteSales,
} from "@/query-mutations/sales";
import {
  useCreateOrUpdateDeliveryNote,
  useDeleteDeliveryNote,
} from "@/features/delivery-note/queries-mutations";
import {
  useCreateOrUpdateSalesOrder,
  useDeleteSalesOrder,
} from "@/features/sales-order/queries-mutations";
import {
  useCreateOrUpdatePurchaseOrder,
  useDeletePurchaseOrder,
} from "@/features/purchase-order/queries-mutations";
import { useShallow } from "zustand/react/shallow";
import { useRouter } from "next/router";
import { PrefixAndSerialInput as PrefixAndSerialInputBase } from "@/components/prefix-and-serial-input";
import { InputWithCurrencyPrefix as InputWithCurrencyPrefixBase } from "@/components/input-with-currency-prefix";
import { useBusinessStore } from "@/stores/business";
import { InvoiceTable } from "./invoice-table";
import {
  createEmptyBillingItem,
  getSavedBillingItemTotals,
  NO_ITEM_TAX,
  canBillingRowCarryItemTax,
  getFirstErrorMessage,
  getSavedTaxedItemIdxs,
  readItemTaxation,
  toItemTaxPercent,
  toItemTaxationMeta,
} from "./invoice-form-utils";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic as AlertDialogContentBasicBase,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "../ui/alert-dialog";
import {
  useIsTransactionDateLocked,
  useStaffPermissionCheck,
} from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { useRemoteFeatureEnabled } from "@/hooks/use-remote-feature-flag";
import { ConfirmTransactionDialog } from "./confirm-transaction-diloag";
import { useUpdateInventorySettings } from "@/query-mutations/inventory-settings";
import AddShippingDetailsDialog from "./add-shipping-details-dialog";

// These imported components are authored in plain JS or typed with stricter
// prop contracts than their actual runtime behaviour. They are aliased with
// permissive types so this strongly-typed file compiles. Casts only — there is
// no runtime change (the same components are rendered with the same props).
const SelectContent: any = SelectContentBase;
const DatePicker: any = DatePickerBase;
const PositiveDecimalInput: any = PositiveDecimalInputBase;
const IconButton: any = IconButtonBase;
const PaymentSelect: any = PaymentSelectBase;
const MultiImageUploadWithDeletedImagesId: any =
  MultiImageUploadWithDeletedImagesIdBase;
const PrefixAndSerialInput: any = PrefixAndSerialInputBase;
const InputWithCurrencyPrefix: any = InputWithCurrencyPrefixBase;
const AlertDialogContentBasic: any = AlertDialogContentBasicBase;

interface CreateEditInvoiceFormProps {
  type: string;
  editMode?: boolean;
  prevSerialNumber?: any;
  serialNumbers?: any;
  transactionDetail?: any;
  paymentMethods?: any[];
  showDiscountSection?: boolean;
  showTaxSection?: boolean;
  showRoundoffSection?: boolean;
  isConvertToSale?: boolean;
  isConvertToPurchase?: boolean;
  isConvertToSalesOrder?: boolean;
  convertFromType?: string;
}

function CreateEditInvoiceForm({
  type,
  editMode = false,
  prevSerialNumber,
  serialNumbers,
  transactionDetail,
  paymentMethods = [],
  showDiscountSection = false,
  showTaxSection = false,
  showRoundoffSection = false,
  isConvertToSale = false,
  isConvertToPurchase = false,
  isConvertToSalesOrder = false,
  convertFromType,
}: CreateEditInvoiceFormProps) {
  const router = useRouter();
  const hasTransactionIdxInParam = Boolean(router.query.transaction);
  const { toast } = useToast();
  const { t } = useTranslation();
  // Every conversion (order/quotation → invoice, quotation → sales order)
  // shares the same prefill resets and "new document" cosmetics.
  const isConvertMode =
    isConvertToSale || isConvertToPurchase || isConvertToSalesOrder;
  // Aliased at render time (not module scope) to avoid a circular-import TDZ:
  // parties-combobox imports INVOICE_TYPE_TITLE_CASH from this module.
  const PartiesCombobox: any = PartiesComboboxBase;
  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);
  const [generateInvoice, setGenerateInvoice] = useState(false);
  const [showDiscount, setShowDiscount] = useState(showDiscountSection);
  const [showTax, setShowTax] = useState(showTaxSection);
  const [showRoundoff, setShowRoundoff] = useState(showRoundoffSection);
  const [isAddRoundOff, setIsAddRoundOff] = useState(
    Number(transactionDetail?.details?.round_off) < 0 ? false : true,
  );
  const [receiveChecked, setReceiveChecked] = useState(
    Number(transactionDetail?.total_amount) ==
      Number(transactionDetail?.used_amount),
  );
  const [isDiscountAmountFocused, setIsDiscountAmountFocused] = useState(
    editMode || hasTransactionIdxInParam ? true : false,
  );
  const [dueDays, setDueDays] = useState("none");
  const [chargeTitleFocus, setChargeTitleFocus] = useState(false);
  const [deletedItems, setDeletedItems] = useState<any[]>([]);
  const [isManualInvoiceNumber, setIsManualInvoiceNumber] = useState(
    transactionDetail?.manual_number && !isConvertMode ? true : false,
  );
  const [openConfirmSaleDialog, setOpenConfirmSaleDialog] = useState(false);
  const discountPercentRef = useRef<any>(null);
  const taxSelectRef = useRef<any>(null);
  const roundOffRef = useRef<any>(null);
  const partiesComboboxRef = useRef<any>(null);
  const currencyFormatter = useCurrencyPositionFormatter();
  const { mutate } = useUpdateInventorySettings();

  const submitBtnRef = useRef<any>(null);
  const formRef = useRef<any>(null);
  const invoiceMessageTitle = t(INVOICE_TYPE_MESSAGE_TITLE[type]);
  const isQuotation = type === "estimate";
  const isSalesOrder = type === "sales-order";
  const isPurchaseOrder = type === "purchase-order";
  // a delivery note only records what was handed over, nothing is paid on it
  const isDeliveryNote = type === "delivery-note";
  // the documents that say where goods go, so they collect shipping details
  // (a purchase order is shipped by the supplier, so it collects none)
  const canAddShippingDetails = isDeliveryNote || isSalesOrder;
  // documents that cannot be saved without at least one billing item
  const requiresBillingItems =
    isDeliveryNote || isSalesOrder || isPurchaseOrder;
  // documents whose due date is shown by default, independent of the
  // amount, cash sale or received-amount state
  const isDueDateAlwaysShown =
    isDeliveryNote || isSalesOrder || isPurchaseOrder;

  const dueDates = useDueDates();

  // the types with their own prefix settings (see the prefix links in
  // transaction settings)
  const showPerfixSelect =
    type === "sale" ||
    type === "sale-return" ||
    type === "estimate" ||
    type === "delivery-note" ||
    isSalesOrder ||
    isPurchaseOrder;

  // item-wise tax switched off remotely behaves as if the setting were off;
  // `inventorySettings` below is handed to the invoice table, so it carries
  // the effective value to the rows too
  const isItemWiseTaxRemoteEnabled = useRemoteFeatureEnabled("item_wise_tax");
  // while a transaction is edited, the rows it was saved with item tax keep
  // their tax flow (tax select, taxed amount, tax in the payload) even with
  // item-wise tax off; every other row bills as the setting says
  const savedTaxedItemIdxs = useMemo(
    () => (editMode ? getSavedTaxedItemIdxs(transactionDetail) : []),
    [editMode, transactionDetail],
  );

  const {
    inventorySettings,
    taxRate,
    transactionSettings,
    updateInventorySettings,
  } = useBusinessStore(
    useShallow((state) => {
      const settings = state.settings;
      const inventorySettings = settings.inventorySettings;
      const transactionSettings = settings.transactionSettings;

      return {
        taxRate: settings.taxRate,
        inventorySettings: {
          itemWiseDiscount: inventorySettings.itemWiseDiscount,
          itemWiseTax:
            isItemWiseTaxRemoteEnabled && !!inventorySettings.itemWiseTax,
          lowStockWarning: inventorySettings.lowStockWarning ?? false,
          directBarcodeScan: inventorySettings.directBarcodeScan ?? false,
          enableBarcodeScan: inventorySettings.enableBarcodeScan ?? false,
          preventOutOfStockSale:
            inventorySettings.preventOutOfStockSale ?? false,
        },
        updateInventorySettings: state.updateInventorySettings,

        transactionSettings: {
          enableAdditionalCharges: transactionSettings.enableAdditionalCharges,
          enableRoundOff: transactionSettings.enableRoundOff,
          setCashSaleByDefault: transactionSettings.setCashSaleByDefault,
          enableDueDateReminder: transactionSettings.enableDueDateReminder,
        },
      };
    }),
  );

  const userCountry = useUserCountry();

  const additionalCharges = transactionDetail?.details?.meta.additional_charges;

  const savedShippingDetails =
    transactionDetail?.details?.meta?.shipping_details ??
    transactionDetail?.shipping_details;

  const hasSavedShippingDetails = Object.values(
    savedShippingDetails ?? {},
  ).some((value) => String(value ?? "").trim());

  const defaultShippingDetails = hasSavedShippingDetails
    ? {
        shippingAddress: savedShippingDetails.shipping_address ?? "",
        vehicleNumber: savedShippingDetails.vehicle_number ?? "",
        driverName: savedShippingDetails.driver_name ?? "",
        contactNumber: savedShippingDetails.contact_number ?? "",
      }
    : null;

  const invoiceItemsDetail = transactionDetail?.items?.map((item) => {
    // the row opens with the discount, tax and amount it was billed at
    const savedTotals = getSavedBillingItemTotals(item);
    const savedTaxation = readItemTaxation(item);
    const obj = {
      idx: item.idx,
      name: {
        idx: item.item,
        name: item.item_name,
        sales_price: item.sales_price,
        purchase_price: item.purchase_price,
        primary_unit_title: item.primary_unit_title,
        secondary_unit_title: item.secondary_unit_title,
        conversion_rate: item.conversion_rate,
        net_quantity: item.net_quantity,
        item_type: item.item_type,
        // how the item saved its prices, so switching the unit (or into
        // wholesale) while editing bills the new price in the mode the item
        // saved it with, like a new row does; the api sends no tax rate for
        // the item, the rate the row is billed at stands in for it
        ...(item.sales_price_with_tax !== undefined && {
          tax_rate: savedTaxation.taxPercent,
          sales_price_with_tax: item.sales_price_with_tax,
          purchase_price_with_tax: item.purchase_price_with_tax,
          wholesale_price_with_tax: item.wholesale_price_with_tax,
          secondary_sales_price_with_tax: item.secondary_sales_price_with_tax,
        }),
      },
      secondaryUnit: item.secondary_unit || false,
      quantity: Number(item.quantity),
      rate: Number(item.rate),
      rateType: savedTaxation.rateType,
      discountPercent: savedTotals.discountAmount
        ? Number(savedTotals.discountPercent.toFixed(2))
        : "",
      discountAmount: savedTotals.discountAmount || "",
      taxPercent: savedTaxation.taxPercent,
      // the saved tax name, sent again when the business's tax rates no
      // longer list the row's percent
      taxCode: savedTaxation.taxName,
      taxAmount: Number(savedTotals.taxAmount.toFixed(2)) || "",
      amount: Number(savedTotals.amount.toFixed(2)),
    };
    return obj;
  });

  const daysInDueDate = transactionDetail?.due_date
    ? differenceInDays(
        new Date(transactionDetail?.due_date),
        new Date(transactionDetail?.date),
      ).toString()
    : "";

  const requiredDueDay = dueDates.find((day) => day.value == daysInDueDate);

  const taxDropdownValue =
    editMode || hasTransactionIdxInParam
      ? transactionDetail?.details?.tax_percent
      : "None";

  const isPermissionViewParty = useStaffPermissionCheck(
    `view_${transactionDetail?.party_details?.party_type}`,
  );

  const isTransactionDateLocked = useIsTransactionDateLocked();

  const defaultParty = transactionDetail?.party
    ? {
        idx: transactionDetail?.party,
        name: transactionDetail?.party_details.name,
        balance: isPermissionViewParty
          ? transactionDetail?.party_details.balance
          : null,
      }
    : editMode ||
        transactionSettings.setCashSaleByDefault ||
        hasTransactionIdxInParam
      ? { idx: "cash", name: t(INVOICE_TYPE_TITLE_CASH[type]) }
      : "";

  const discountPercentFromTransactionDetail =
    (Number(transactionDetail?.details?.discount_amount) /
      Number(transactionDetail?.billing_total)) *
    100;

  const updatedPartyDetails = transactionDetail?.party_details;

  const invoiceSchema = useInvoiceSchema({ isManualInvoiceNumber });

  const isInitalManualNumber = editMode
    ? getIsHiddenInvoiceNumber(transactionDetail?.number)
    : false;

  const defaultInvoiceNumber =
    editMode && !isConvertMode && !isInitalManualNumber
      ? (extractSerialNumber as any)(transactionDetail?.number, type, false)
      : prevSerialNumber;

  const defaultValues = {
    party:
      isQuotation && !editMode && !hasTransactionIdxInParam ? "" : defaultParty,
    invoiceNumber: defaultInvoiceNumber,
    manualInvoiceNumber:
      editMode && !isConvertMode
        ? (transactionDetail?.manual_number ?? "")
        : "",
    date:
      transactionDetail?.date && !isConvertMode
        ? new Date(transactionDetail?.date)
        : new Date(),
    invoiceItems: invoiceItemsDetail || [
      { ...createEmptyBillingItem(), secondaryUnit: false },
    ],
    remarks: transactionDetail?.note || "",
    tax: {
      taxPercent: taxDropdownValue === null ? "None" : taxDropdownValue,
      // the name the bill-level tax was saved with picks its rate among rates
      // at the same percent; one saved without it shows as the first rate
      taxName:
        editMode || hasTransactionIdxInParam
          ? (transactionDetail?.details?.meta?.taxation?.name ?? "")
          : "",
      taxAmount: "",
    },
    totalAmount: Number(transactionDetail?.total_amount) || "",
    discount: {
      discountPercent: Number(transactionDetail?.details?.discount_amount)
        ? Number(discountPercentFromTransactionDetail.toFixed(2))
        : "",
      discountAmount: Number(transactionDetail?.details?.discount_amount) || "",
    },
    charges: additionalCharges || [],
    subtotal: "",
    roundOff: Math.abs(Number(transactionDetail?.details?.round_off)) || "",
    receivedAmount: Number(transactionDetail?.used_amount) || "",
    paymentMode: transactionDetail?.from_account || paymentMethods[0]?.idx,
    dueDate: "",
    imageData: {
      images: transactionDetail?.images ?? [],
      deletedImagesId: [],
    },
    lowStockWarningSetting: false,
    shippingDetails: defaultShippingDetails,
  };

  const form = useForm<any>({
    resolver: zodResolver(invoiceSchema),
    defaultValues: defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    name: "charges",
    control: form.control,
  });

  const isOnCash = form.watch("party")?.idx === "cash";

  const invoiceItems = form.watch("invoiceItems");

  const hasAnyBillingItemQuantityOrRate = invoiceItems.some(
    (billingItem) => billingItem.quantity || billingItem.rate,
  );

  const isTotalAmountDisabled =
    invoiceItems.length > 0 && hasAnyBillingItemQuantityOrRate ? true : false;

  // Delivery notes and sales/purchase orders need at least one billing item
  // with a selected item and quantity before they can be saved.
  const hasFilledBillingItem = invoiceItems.some(
    (billingItem) => billingItem.name?.idx && Number(billingItem.quantity),
  );

  const isSaveDisabledWithoutBillingItems =
    requiresBillingItems && !hasFilledBillingItem;

  const showGenerateInvoiceMenu =
    !editMode && !isSaveDisabledWithoutBillingItems;

  const watchTotalAmount = form.watch("totalAmount");

  const watchreceivedAmount = form.watch("receivedAmount");

  // An order with no advance is non-financial (like a quotation): no payment
  // account is collected. Entering an advance ( > 0 ) makes it financial.
  const isNonFinancialOrder =
    (isSalesOrder || isPurchaseOrder) && !(Number(watchreceivedAmount) > 0);

  const totalAmountSum =
    Number(form.watch("totalAmount")) - Number(form.watch("receivedAmount"));

  const subtotal = form
    .watch("invoiceItems")
    ?.reduce((total, curr) => total + Number(curr.amount), 0);

  const discountPercent = form.watch("discount").discountPercent || 0;

  const getDiscountAmount = Number(form.watch("discount").discountAmount) || 0;

  const taxPercent = form.watch("tax").taxPercent;

  // taxing the items and the whole transaction at once double counts the tax,
  // but it is only ever a warning, the invoice still saves
  const showBothTaxLevelsWarning =
    taxPercent !== NO_ITEM_TAX &&
    !!invoiceItems?.some(
      (item) =>
        canBillingRowCarryItemTax(
          item,
          inventorySettings?.itemWiseTax,
          savedTaxedItemIdxs,
        ) &&
        item?.taxPercent &&
        item.taxPercent !== NO_ITEM_TAX,
    );

  const roundOffValue = form.watch("roundOff");

  const charges = form
    .watch("charges")
    ?.reduce((total, curr) => total + Number(curr.charge), 0);

  const { setValue, clearErrors, getValues } = form;

  // Clears the discount/tax/charges/round-off sections back to their empty state.
  const resetAdditionalDetails = useCallback(() => {
    setShowDiscount(false);
    setValue("discount", {
      discountPercent: "",
      discountAmount: "",
    });
    setShowTax(false);
    setValue("tax", {
      taxPercent: "None",
      taxAmount: "",
    });
    setValue("charges", []);
    setShowRoundoff(false);
    setIsAddRoundOff(true);
    setValue("roundOff", "");
    setValue("totalAmount", "");
  }, [setValue]);

  useEffect(() => {
    if (subtotal) {
      const discountAmount = isDiscountAmountFocused
        ? getDiscountAmount
        : subtotal * (Number(discountPercent) / 100);

      if (!isDiscountAmountFocused) {
        const discountAmountFromPercent =
          subtotal * (Number(discountPercent) / 100);

        setValue("discount", {
          discountPercent: discountPercent || "",
          discountAmount: Number(discountAmountFromPercent.toFixed(2) || ""),
        });
      }
      const discountedAmount = subtotal - discountAmount;
      const taxAmount =
        taxPercent === "None"
          ? 0
          : discountedAmount * (Number(taxPercent) / 100);

      setValue("tax", {
        taxPercent: taxPercent,
        // which of the rates at that percent was picked
        taxName: getValues("tax")?.taxName,
        taxAmount: taxPercent === "None" ? "" : Number(taxAmount.toFixed(2)),
      });

      const updatedRoundOffValue = !isAddRoundOff
        ? -Number(roundOffValue)
        : Number(roundOffValue);

      const total =
        subtotal - discountAmount + taxAmount + charges + updatedRoundOffValue;
      setValue("totalAmount", Number(Number(total).toFixed(2)));
      clearErrors("totalAmount");
    } else if (charges || roundOffValue) {
      const updatedRoundOffValue = !isAddRoundOff
        ? -Number(roundOffValue)
        : Number(roundOffValue);
      const total = charges + updatedRoundOffValue;
      setValue("totalAmount", Number(Number(total).toFixed(2)));
    }
    if (daysInDueDate) {
      if (requiredDueDay) {
        setDueDays(requiredDueDay.value);
        const dueDate = addDays(
          new Date(transactionDetail?.date),
          Number(requiredDueDay.value),
        );
        setValue("dueDate", dueDate);
      } else {
        setDueDays("custom");
        setValue("dueDate", new Date(transactionDetail?.due_date));
      }
    }
    // Clearing the due date once nothing is outstanding is payment logic, so it
    // does not apply to delivery notes and orders — their date stands on its own.
    if (!totalAmountSum && !isDueDateAlwaysShown) {
      setDueDays("none");
      setValue("dueDate", "");
    }
    if (receiveChecked || isOnCash) {
      setValue("receivedAmount", watchTotalAmount);
    }
  }, [
    charges,
    subtotal,
    discountPercent,
    getDiscountAmount,
    taxPercent,
    roundOffValue,
    isDiscountAmountFocused,
    setValue,
    clearErrors,
    getValues,
    isAddRoundOff,
    daysInDueDate,
    requiredDueDay,
    transactionDetail?.due_date,
    transactionDetail?.date,
    receiveChecked,
    watchTotalAmount,
    watchreceivedAmount,
    isOnCash,
    totalAmountSum,
    isDueDateAlwaysShown,
  ]);

  const showAdditionalDetails = invoiceItems?.some(
    (item) => Number(item.quantity) > 0 || Number(item.rate) > 0,
  );

  useEffect(() => {
    if (!showAdditionalDetails && invoiceItems.length) {
      resetAdditionalDetails();
    }
  }, [showAdditionalDetails, invoiceItems.length, resetAdditionalDetails]);

  const updatedPartyIdx = updatedPartyDetails?.idx;
  const updatedPartyName = updatedPartyDetails?.name;
  const updatedPartyBalance = updatedPartyDetails?.balance;

  useEffect(() => {
    if (updatedPartyIdx) {
      setValue("party", updatedPartyDetails);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [updatedPartyIdx, updatedPartyName, updatedPartyBalance, setValue]);

  useEffect(() => {
    if (prevSerialNumber && (!editMode || isConvertMode)) {
      setValue("invoiceNumber", prevSerialNumber);
    }
  }, [prevSerialNumber, setValue, editMode, isConvertMode]);

  // None of a quotation, delivery note or sales/purchase order is a cash sale
  // (the party select doesn't even offer cash on them), so the setting must not
  // steal the initial focus from the party select on those types.
  const isCashSaleByDefault =
    transactionSettings.setCashSaleByDefault &&
    !isQuotation &&
    !isDeliveryNote &&
    !isSalesOrder &&
    !isPurchaseOrder;

  const enableAutoFocusOnParty =
    !editMode &&
    !isCashSaleByDefault &&
    !transactionDetail?.party &&
    !inventorySettings.directBarcodeScan &&
    !hasTransactionIdxInParam;

  const createOrUpdateSalesMutation = useCreateOrUpdateSales({
    editMode,
    onSuccess: (data) => {
      const invoiceNumber = form.getValues()?.invoiceNumber;
      updatePrefixInLocalStorage({ [type]: invoiceNumber.prefix });
      if (!editMode) {
        mixpanel.trackCreateTransaction({
          type: data.type,
          note: data.note,
          party: data.party,
          partyType: data.party_details?.party_type,
          status: getTransactionStatusTransKey(
            data.total_amount,
            data.used_amount,
          ),
          mode: data.from_account_name,
          items: data.items?.length > 0,
          itemsCount: data.items?.length,
          category: data.category,
          images: data.images?.length > 0,
          dueDate: data.due_date,
          tax: data.details?.tax_percent,
          additionalCosts: data.details?.meta?.additional_charges?.length > 0,
          roundOff: data.details.round_off,
          discount: data.details?.discount_amount,
          amount: Number(data.total_amount),
          saveAndAddNew: saveAndAddNewMode,
        });
      }
      if (saveAndAddNewMode) {
        setSaveAndAddNewMode(false);
        if (router.query.transaction) {
          const { transaction, ...restQuery } = router.query;
          router.replace(
            { pathname: router.pathname, query: restQuery },
            undefined,
            { shallow: true },
          );
        }
      } else {
        if (generateInvoice) {
          router.push(`/preview-invoice/${type}?invoiceId=${data.idx}`);
        } else {
          if (router.query.partyId && data.party) {
            router.push(`/parties/${data.party}`);
          } else {
            router.push(INVOICE_TYPE_LINK[type]);
          }
        }
      }
      if (!editMode) {
        form.reset(defaultValues);
        if (enableAutoFocusOnParty) {
          partiesComboboxRef.current?.focus();
        }
      }

      toast({
        intent: "successOutline",
        title: t(`${editMode ? "updated" : "added"}Successfully`, {
          text: invoiceMessageTitle,
        }),
      });
    },
    onError: ({ response }) => {
      let errorMessage = "";
      if (response?.data?.detail?.meta) {
        // billing item errors, item tax ones included, nest inside meta
        errorMessage = getFirstErrorMessage(response?.data?.detail?.meta);
      } else {
        errorMessage = response?.data?.detail?.number?.[0]
          ? t("invoiceWithNumberAlreadyExist")
          : (response?.data?.detail?.total_amount?.[0] ??
            response?.data?.detail?.note?.[0] ??
            response?.data?.detail);
      }
      return toast({
        intent: "destructiveOutline",
        title:
          errorMessage || response?.data?.detail || t("somethingWentWrong"),
      });
    },
  });

  const createOrUpdateQuotationMutation = useCreateOrUpdateQuotation({
    editMode,
    isConvertToSale,
    onSuccess: (data) => {
      if (!editMode) {
        mixpanel.trackCreateTransaction({
          type: "quotation",
          note: data.note,
          party: data.party,
          partyType: data.party_details?.party_type,
          status: getTransactionStatusTransKey(
            data.total_amount,
            data.used_amount,
          ),
          mode: data.from_account_name,
          items: data.items?.length > 0,
          itemsCount: data.items?.length,
          category: data.category,
          images: data.images?.length > 0,
          dueDate: data.due_date,
          tax: data.details?.tax_percent,
          additionalCosts: data.details?.meta?.additional_charges?.length > 0,
          roundOff: data.details.round_off,
          discount: data.details?.discount_amount,
          amount: Number(data.total_amount),
          saveAndAddNew: saveAndAddNewMode,
        });

        const invoiceNumber = form.getValues()?.invoiceNumber;
        updatePrefixInLocalStorage({ [type]: invoiceNumber.prefix });
      }
      if (saveAndAddNewMode) {
        setSaveAndAddNewMode(false);
        if (router.query.transaction) {
          const { transaction, ...restQuery } = router.query;
          router.replace(
            { pathname: router.pathname, query: restQuery },
            undefined,
            { shallow: true },
          );
        }
      } else {
        if (generateInvoice) {
          router.push(`/preview-invoice/${type}?invoiceId=${data.idx}`);
        } else {
          if (router.query.partyId && data.party) {
            router.push(`/parties/${data.party}`);
          } else {
            router.push(INVOICE_TYPE_LINK[type]);
          }
        }
      }
      if (!editMode) {
        form.reset(defaultValues);
        if (enableAutoFocusOnParty) {
          partiesComboboxRef.current?.focus();
        }
      }

      toast({
        intent: "successOutline",
        title: t(`${editMode ? "updated" : "added"}Successfully`, {
          text: invoiceMessageTitle,
        }),
      });
    },
    onError: ({ response }) => {
      let errorMessage = "";
      if (response?.data?.detail?.meta) {
        // billing item errors, item tax ones included, nest inside meta
        errorMessage = getFirstErrorMessage(response?.data?.detail?.meta);
      } else {
        errorMessage = response?.data?.detail?.number?.[0]
          ? t("invoiceWithNumberAlreadyExist")
          : (response?.data?.detail?.total_amount?.[0] ??
            response?.data?.detail?.note?.[0]);
      }

      return toast({
        intent: "destructiveOutline",
        title:
          errorMessage || response?.data?.detail || t("somethingWentWrong"),
      });
    },
  });

  const createOrUpdatePurchaseMutation = useCreateOrUpdatePurchase({
    editMode,
    onSuccess: (data) => {
      if (!editMode) {
        mixpanel.trackCreateTransaction({
          type: data.type,
          note: data.note,
          party: data.party,
          partyType: data.party_details?.party_type,
          status: getTransactionStatusTransKey(
            data.total_amount,
            data.used_amount,
          ),
          mode: data.from_account_name,
          items: data.items?.length > 0,
          itemsCount: data.items?.length,
          category: data.category,
          images: data.images?.length > 0,
          dueDate: data.due_date,
          tax: data.details?.tax_percent,
          additionalCosts: data.details?.meta?.additional_charges?.length > 0,
          roundOff: data.details.round_off,
          discount: data.details?.discount_amount,
          amount: Number(data.total_amount),
          saveAndAddNew: saveAndAddNewMode,
        });

        const invoiceNumber = form.getValues()?.invoiceNumber;
        updatePrefixInLocalStorage({ [type]: invoiceNumber.prefix });
      }
      if (saveAndAddNewMode) {
        setSaveAndAddNewMode(false);
        if (router.query.transaction) {
          const { transaction, ...restQuery } = router.query;
          router.replace(
            { pathname: router.pathname, query: restQuery },
            undefined,
            { shallow: true },
          );
        }
      } else {
        if (generateInvoice) {
          router.push(`/preview-invoice/${type}?invoiceId=${data.idx}`);
        } else {
          if (router.query.partyId && data.party) {
            router.push(`/parties/${data.party}`);
          } else {
            router.push(INVOICE_TYPE_LINK[type]);
          }
        }
      }
      if (!editMode) {
        form.reset(defaultValues);
        if (enableAutoFocusOnParty) {
          partiesComboboxRef.current?.focus();
        }
      }

      toast({
        intent: "successOutline",

        title: t(`${editMode ? "updated" : "added"}Successfully`, {
          text: invoiceMessageTitle,
        }),
      });
    },
    onError: ({ response }) => {
      let errorMessage = "";
      if (response?.data?.detail?.meta) {
        // billing item errors, item tax ones included, nest inside meta
        errorMessage = getFirstErrorMessage(response?.data?.detail?.meta);
      } else {
        errorMessage = response?.data?.detail?.number?.[0]
          ? t("invoiceWithNumberAlreadyExist")
          : (response?.data?.detail?.total_amount?.[0] ??
            response?.data?.detail?.note?.[0]);
      }
      return toast({
        intent: "destructiveOutline",
        title:
          errorMessage || response?.data?.detail || t("somethingWentWrong"),
      });
    },
  });

  // A delivery note is non-financial: no payment account, no amount received.
  const createOrUpdateDeliveryNoteMutation = useCreateOrUpdateDeliveryNote({
    editMode,
    onSuccess: (data) => {
      const invoiceNumber = form.getValues()?.invoiceNumber;
      updatePrefixInLocalStorage({ [type]: invoiceNumber?.prefix });

      if (!editMode) {
        mixpanel.trackCreateTransaction({
          type: data.type,
          note: data.note,
          party: data.party,
          partyType: data.party_details?.party_type,
          status: getTransactionStatusTransKey(
            data.total_amount,
            data.used_amount,
          ),
          mode: data.from_account_name,
          items: data.items?.length > 0,
          itemsCount: data.items?.length,
          category: data.category,
          images: data.images?.length > 0,
          dueDate: data.due_date,
          tax: data.details?.tax_percent,
          additionalCosts: data.details?.meta?.additional_charges?.length > 0,
          roundOff: data.details?.round_off,
          discount: data.details?.discount_amount,
          amount: Number(data.total_amount),
          saveAndAddNew: saveAndAddNewMode,
        });
      }

      if (saveAndAddNewMode) {
        setSaveAndAddNewMode(false);
        if (router.query.transaction) {
          const { transaction, ...restQuery } = router.query;
          router.replace(
            { pathname: router.pathname, query: restQuery },
            undefined,
            { shallow: true },
          );
        }
      } else {
        if (generateInvoice) {
          router.push(`/preview-invoice/${type}?invoiceId=${data.idx}`);
        } else {
          if (router.query.partyId) {
            router.push(`/parties/${transactionDetail?.party}`);
          } else {
            router.push(INVOICE_TYPE_LINK[type]);
          }
        }
      }

      if (!editMode) {
        form.reset(defaultValues);
        if (enableAutoFocusOnParty) {
          partiesComboboxRef.current?.focus();
        }
      }

      toast({
        intent: "successOutline",
        title: t(`${editMode ? "updated" : "added"}Successfully`, {
          text: invoiceMessageTitle,
        }),
      });
    },
    onError: ({ response }) => {
      const errorMessage = response?.data?.detail?.number?.[0]
        ? t("invoiceWithNumberAlreadyExist")
        : (response?.data?.detail?.total_amount?.[0] ??
          response?.data?.detail?.note?.[0] ??
          response?.data?.detail);

      return toast({
        intent: "destructiveOutline",
        title:
          errorMessage || response?.data?.detail || t("somethingWentWrong"),
      });
    },
  });

  // Sales and purchase orders share one success/error flow. It also serves the
  // order → sale / order → purchase conversions, which patch the order itself,
  // so `type` here is the type being saved ("sale"/"purchase" when converting).
  const onOrderMutationSuccess = (data) => {
    const invoiceNumber = form.getValues()?.invoiceNumber;
    updatePrefixInLocalStorage({ [type]: invoiceNumber?.prefix });

    if (!editMode) {
      mixpanel.trackCreateTransaction({
        type: data.type,
        note: data.note,
        party: data.party,
        partyType: data.party_details?.party_type,
        status: getTransactionStatusTransKey(
          data.total_amount,
          data.used_amount,
        ),
        mode: data.from_account_name,
        items: data.items?.length > 0,
        itemsCount: data.items?.length,
        category: data.category,
        images: data.images?.length > 0,
        dueDate: data.due_date,
        tax: data.details?.tax_percent,
        additionalCosts: data.details?.meta?.additional_charges?.length > 0,
        roundOff: data.details?.round_off,
        discount: data.details?.discount_amount,
        amount: Number(data.total_amount),
        saveAndAddNew: saveAndAddNewMode,
      });
    }

    if (saveAndAddNewMode) {
      setSaveAndAddNewMode(false);
      if (router.query.transaction) {
        const { transaction, ...restQuery } = router.query;
        router.replace(
          { pathname: router.pathname, query: restQuery },
          undefined,
          { shallow: true },
        );
      }
    } else {
      if (generateInvoice) {
        router.push(`/preview-invoice/${type}?invoiceId=${data.idx}`);
      } else {
        if (router.query.partyId && data.party) {
          router.push(`/parties/${data.party}`);
        } else {
          router.push(INVOICE_TYPE_LINK[type]);
        }
      }
    }

    if (!editMode) {
      form.reset(defaultValues);
      if (enableAutoFocusOnParty) {
        partiesComboboxRef.current?.focus();
      }
    }

    toast({
      intent: "successOutline",
      title: t(`${editMode ? "updated" : "added"}Successfully`, {
        text: invoiceMessageTitle,
      }),
    });
  };

  const onOrderMutationError = ({ response }) => {
    let errorMessage = "";
    if (response?.data?.detail?.meta) {
      // billing item errors, item tax ones included, nest inside meta
      errorMessage = getFirstErrorMessage(response?.data?.detail?.meta);
    } else {
      errorMessage = response?.data?.detail?.number?.[0]
        ? t("invoiceWithNumberAlreadyExist")
        : (response?.data?.detail?.total_amount?.[0] ??
          response?.data?.detail?.note?.[0]);
    }
    return toast({
      intent: "destructiveOutline",
      title: errorMessage || response?.data?.detail || t("somethingWentWrong"),
    });
  };

  const createOrUpdateSalesOrderMutation = useCreateOrUpdateSalesOrder({
    editMode,
    onSuccess: onOrderMutationSuccess,
    onError: onOrderMutationError,
  });

  const createOrUpdatePurchaseOrderMutation = useCreateOrUpdatePurchaseOrder({
    editMode,
    onSuccess: onOrderMutationSuccess,
    onError: onOrderMutationError,
  });

  const invoicePending =
    createOrUpdateSalesMutation.isPending ||
    createOrUpdateQuotationMutation.isPending ||
    createOrUpdatePurchaseMutation.isPending ||
    createOrUpdateDeliveryNoteMutation.isPending ||
    createOrUpdateSalesOrderMutation.isPending ||
    createOrUpdatePurchaseOrderMutation.isPending;

  function onSubmit(data) {
    let billingItemsError = false;
    const isBillingItems = data.invoiceItems.filter(
      (billingItem) =>
        billingItem.rate ||
        billingItem.quantity ||
        billingItem.name ||
        billingItem.amount,
    );

    isBillingItems.forEach((billingItem) => {
      if (!Number(billingItem.quantity) || !billingItem.name) {
        billingItemsError = true;
      }
    });

    if (billingItemsError || (requiresBillingItems && !isBillingItems.length)) {
      toast({
        intent: "destructiveOutline",
        title: t("plzFillAllBillingItemDetails"),
      });
      return;
    }

    let isItemError = false;
    isBillingItems.forEach((billingItem) => {
      if (!billingItem.name.idx) {
        isItemError = true;
      }
    });

    if (isItemError) {
      toast({
        intent: "destructiveOutline",
        title: t("pleaseEnterValidItem"),
      });
      return;
    }

    // Block sales when "Prevent out of stock sale" is on and any product line's
    // quantity exceeds its available stock (would take the item below zero).
    if (
      type === "sale" &&
      inventorySettings?.preventOutOfStockSale &&
      billingItemsOutOfStock.length > 0
    ) {
      toast({
        intent: "destructiveOutline",
        title: t("cannotCreateSalesInvoiceOutOfStock"),
      });
      return;
    }

    // const duplicateItem = () => {
    //   for (let i = 0; i < isBillingItems.length; i++) {
    //     for (let j = i + 1; j < isBillingItems.length; j++) {
    //       if (isBillingItems[i].name.idx === isBillingItems[j].name.idx) {
    //         return isBillingItems[i].name;
    //       }
    //     }
    //   }
    //   return null;
    // };
    // if (duplicateItem()) {
    //   toast({
    //     intent: "destructiveOutline",
    //     title: `${
    //       duplicateItem().name
    //     } is repeated multiple times. Please fix the entry to record the transaction.`,
    //   });
    //   return;
    // }
    let isChargeError = false;
    const additionalCharges = data.charges.filter((charge) => {
      if (charge.title.trim() || charge.charge) {
        if (!charge.title.trim() || !Number(charge.charge)) {
          isChargeError = true;
        }
        return charge;
      }
    });

    if (isChargeError) {
      toast({
        intent: "destructiveOutline",
        title: t("plzEnterAdditionalChargeDetail"),
      });
      return;
    }

    // only a due date that is shown (and so sent) is checked; an order paid in
    // full by its advance keeps its date in the form while the field is hidden
    const isOverdue =
      isShowDueDate &&
      new Date(data.dueDate).getTime() < new Date(data.date).getTime();

    if (isOverdue) {
      toast({
        intent: "destructiveOutline",
        title: t("dueDateNotOlderThanInvoiceDate"),
      });
      return;
    }

    const billingItems = isBillingItems?.map((billingItem) => {
      const {
        name,
        rate,
        rateType,
        idx,
        quantity,
        taxPercent,
        taxCode,
        taxAmount,
        discountAmount,
        secondaryUnit,
      } = billingItem;
      // with item-wise tax off only a row saved with item tax sends tax fields.
      // Any rate picked is sent, a 0% one too (the form schema hands it over
      // as the number 0), so the item is saved as taxed at 0%; only "None" is
      // untaxed
      const hasItemTax =
        canBillingRowCarryItemTax(
          billingItem,
          inventorySettings?.itemWiseTax,
          savedTaxedItemIdxs,
        ) && toItemTaxPercent(taxPercent) !== NO_ITEM_TAX;
      // the name of the tax rate picked on the row: rates can repeat while
      // names are unique, so the row's name picks the rate at its percent; a
      // row with no name (billed before names were kept) takes the first rate
      // at its percent, and a rate no longer listed keeps its saved name
      const taxName = getTaxRateName(taxRate, taxPercent, taxCode) || taxCode;
      return {
        item: name?.idx,
        ...(editMode &&
          idx && {
            idx: idx,
          }),
        rate: rate,
        quantity: quantity,
        // an untaxed row is sent without meta.taxation, which also clears the
        // tax an edited row was saved with
        ...(hasItemTax && {
          meta: toItemTaxationMeta({
            // the name of the tax rate picked on the row
            taxName,
            taxPercent,
            // the tax the row carries, as the table worked it out from the
            // rate, its pricing mode and its discount
            taxAmount,
            rateType,
          }),
        }),
        discount_amount: Number(discountAmount).toFixed(2) || 0,
        secondary_unit: secondaryUnit,
      };
    });

    const enteredShippingDetails = data.shippingDetails;
    const hasShippingDetails = Object.values(enteredShippingDetails ?? {}).some(
      (value) => String(value ?? "").trim(),
    );

    // A purchase order never sends shipping details, even ones carried over by
    // a duplicate or saved before the section was removed from it.
    const shippingDetails =
      hasShippingDetails && !isPurchaseOrder
        ? {
            shipping_address: enteredShippingDetails.shippingAddress ?? "",
            vehicle_number: enteredShippingDetails.vehicleNumber ?? "",
            driver_name: enteredShippingDetails.driverName ?? "",
            contact_number: enteredShippingDetails.contactNumber ?? "",
          }
        : null;

    const concatenatedSerialNumber = isManualInvoiceNumber
      ? getHiddenInvoiceNumber()
      : getConcatenatedPrefixAndSerial(data.invoiceNumber);
    let formData = new FormData();
    if (!isQuotation) {
      formData.append("type", type);
      if (isDeliveryNote) {
        // Nothing is paid on a delivery note, so no payment account is collected
        // and the whole total stays outstanding.
        formData.append("used_amount", "0");
      } else {
        formData.append("from_account", data.paymentMode);
        formData.append("used_amount", data.receivedAmount);
      }
    }

    formData.append("number", concatenatedSerialNumber);
    formData.append("manual_number", data.manualInvoiceNumber);
    formData.append("date", formatISO(new Date(data.date)));
    formData.append("party", data.party.idx === "cash" ? "" : data.party.idx);
    formData.append("note", data.remarks);
    formData.append("billing_total", subtotal.toFixed(2));
    formData.append("total_amount", data.totalAmount);

    if (deletedItems.length > 0 && billingItems.length > 0) {
      deletedItems.forEach((deletedItem) => {
        formData.append("deleted_items", deletedItem?.itemTransaction);
      });
    }

    formData.append(
      "meta",
      JSON.stringify({
        details: {
          ...(data.tax.taxPercent !== "None" && {
            tax_percent: data.tax.taxPercent,
          }),
          discount_amount: data.discount.discountAmount,
          round_off: isAddRoundOff ? data.roundOff : -data.roundOff,
          additional_charges: additionalCharges,
          ...(isShowDueDate &&
            data.dueDate && {
              due_date: formatISO(new Date(data.dueDate)),
            }),
        },
        // the bill-level tax rate picked; one with no name picked takes the
        // first rate at its percent
        taxation:
          data.tax.taxPercent === "None"
            ? null
            : {
                name:
                  data.tax.taxName ||
                  getTaxRateName(taxRate, data.tax.taxPercent),
                rate: Number(data.tax.taxPercent),
              },
        ...(shippingDetails && { shipping_details: shippingDetails }),
        billing_items: isBillingItems.length ? billingItems : [],
      }),
    );

    const {
      imageData: { images, deletedImagesId },
    } = data;

    const onlyImageFiles = extractImageFiles(images);

    for (const image of onlyImageFiles) {
      formData.append("images", image);
    }

    if (deletedImagesId.length > 0) {
      deletedImagesId.forEach((deletedImageId) => {
        formData.append("deleted_images", deletedImageId);
      });
    }

    if (data.receivedAmount > data.totalAmount) {
      toast({ intent: "destructiveOutline", title: t("pleaseEnterValidAmt") });
    } else if (isGreaterThanGivenDigits(data.totalAmount)) {
      toast({
        intent: "destructiveOutline",
        title: t("totalAmountMustBeLessThanDigitsFill", {
          digits: userCountry.amountLength,
        }),
      });
    } else {
      switch (type) {
        case "sale":
          if (isConvertToSale) {
            if (convertFromType === "delivery-note") {
              createOrUpdateDeliveryNoteMutation.mutate(formData);
            } else if (convertFromType === "sales-order") {
              createOrUpdateSalesOrderMutation.mutate(formData);
            } else {
              createOrUpdateQuotationMutation.mutate(formData);
            }
          } else {
            createOrUpdateSalesMutation.mutate(formData);
            if (inventorySettings.lowStockWarning && !editMode) {
              setOpenConfirmSaleDialog(false);
              mixpanel.trackInventorySettings({
                ["lowStockWarning"]: !data?.lowStockWarningSetting,
              } as any);
              updateInventorySettings({
                ["lowStockWarning"]: !data?.lowStockWarningSetting,
              } as any);
              mutate({
                meta: { ["low_stock_warning"]: !data?.lowStockWarningSetting },
              });
            }
          }
          break;
        case "sale-return":
          createOrUpdateSalesMutation.mutate(formData);
          break;
        case "estimate":
          createOrUpdateQuotationMutation.mutate(formData);
          break;
        case "purchase":
          // Converting a purchase order patches the order itself into a
          // purchase, so it goes to the purchase order endpoint.
          if (isConvertToPurchase) {
            createOrUpdatePurchaseOrderMutation.mutate(formData);
          } else {
            createOrUpdatePurchaseMutation.mutate(formData);
          }
          break;
        case "purchase-return":
          createOrUpdatePurchaseMutation.mutate(formData);
          break;
        case "delivery-note":
          createOrUpdateDeliveryNoteMutation.mutate(formData);
          break;
        case "sales-order":
          // Converting a quotation patches the quotation itself into a sales
          // order, so it goes to the quotation endpoint.
          if (isConvertToSalesOrder) {
            createOrUpdateQuotationMutation.mutate(formData);
          } else {
            createOrUpdateSalesOrderMutation.mutate(formData);
          }
          break;
        case "purchase-order":
          createOrUpdatePurchaseOrderMutation.mutate(formData);
          break;
      }
    }
  }

  function onSubmitWithConfirmation(data) {
    // Out-of-stock takes precedence over the low-stock warning dialog: block the
    // sale outright instead of asking the user to confirm.
    if (
      type === "sale" &&
      inventorySettings?.preventOutOfStockSale &&
      billingItemsOutOfStock.length > 0
    ) {
      toast({
        intent: "destructiveOutline",
        title: t("cannotCreateSalesInvoiceOutOfStock"),
      });
      return;
    }

    if (
      inventorySettings?.lowStockWarning &&
      billingItemsWithLowStock?.length > 0 &&
      type === "sale" &&
      !editMode
    ) {
      setOpenConfirmSaleDialog(true);
      return;
    }
    onSubmit(data);
  }

  // an order whose advance covers its whole total has nothing left to fall
  // due, so (like a fully received sale) it drops the due date; a zero total
  // is left alone so the date still shows before any rate is entered
  const isOrderFullyPaidInAdvance =
    (isSalesOrder || isPurchaseOrder) &&
    Number(watchTotalAmount) > 0 &&
    totalAmountSum <= 0;

  const isShowDueDate =
    !isOrderFullyPaidInAdvance &&
    (isDueDateAlwaysShown ||
      (editMode && !isConvertMode && transactionDetail?.due_date
        ? true
        : totalAmountSum > 0 &&
          !isOnCash &&
          !receiveChecked &&
          transactionSettings.enableDueDateReminder));

  const translatedInvoiceTypeNumber = t(INVOICE_TYPE_NUMBER[type]);

  const modifiedBillingItems = invoiceItems
    ?.filter((item) => item?.name && item?.quantity)
    .map((item) => ({
      idx: item?.name?.idx,
      title: item?.name?.name,
      quantity: item?.quantity,
      isSecondaryUnit: item?.secondaryUnit,
      conversionRate: item?.name?.conversion_rate,
      primaryUnit: item?.name?.primary_unit_title,
      secondaryUnit: item?.name?.secondary_unit_title,
      netQuantity: item?.name?.net_quantity,
      lowStock: item?.name?.low_stock,
      itemType: item?.name?.item_type,
    }));

  const adjustedBillingItems =
    adjustNetQuantitiesItemsWithSecondaryUnit(modifiedBillingItems);

  const billingItemsCombined = combineBillingItems(adjustedBillingItems);

  const billingItemsWithLowStock = billingItemsCombined.filter(
    (item) =>
      Number(
        (Number(item?.currentStock) - Number(item?.quantity)).toFixed(2),
      ) <= Number(Number(item?.lowStock).toFixed(2)) &&
      item?.itemType === "product",
  );

  const stockAddBackByItem: Record<string, number> = {};
  if (editMode && type === "sale" && !isConvertToSale) {
    (transactionDetail?.items ?? []).forEach((item: any) => {
      const conversionRate = Number(item?.conversion_rate);
      const effectiveQuantity =
        item?.secondary_unit && conversionRate
          ? Number(item?.quantity) / conversionRate
          : Number(item?.quantity);
      if (Number.isFinite(effectiveQuantity)) {
        stockAddBackByItem[item?.item] =
          (stockAddBackByItem[item?.item] ?? 0) + effectiveQuantity;
      }
    });
  }

  // Product lines whose (cumulative) quantity exceeds available stock
  const billingItemsOutOfStock = billingItemsCombined.filter((item) => {
    if (item?.itemType !== "product") return false;
    const availableStock =
      Number(item?.currentStock) + Number(stockAddBackByItem[item?.idx] ?? 0);
    return Number(item?.quantity) > availableStock;
  });

  return (
    <Form {...form}>
      <form
        ref={formRef}
        onSubmit={form.handleSubmit(onSubmitWithConfirmation)}
      >
        <section className="bg-background rounded-5 p-8">
          <div className="flex items-center justify-between flex-wrap gap-6">
            <FormField
              control={form.control}
              name="party"
              render={({
                field: { value, onChange, ref: fieldRef, ...rest },
              }) => (
                <FormItem className="w-full sm:w-auto">
                  <div className="flex items-center justify-between">
                    <FormLabel>{t("selectParty")}</FormLabel>
                    {typeof value?.balance === "number" &&
                      !isNaN(value?.balance) && (
                        <AmountIndicator value={value?.balance} />
                      )}
                  </div>
                  <PartiesCombobox
                    ref={(node) => {
                      partiesComboboxRef.current = node;
                      if (typeof fieldRef === "function") fieldRef(node);
                      else if (fieldRef) (fieldRef as any).current = node;
                    }}
                    autoFocus={enableAutoFocusOnParty}
                    type={type}
                    viewOnCashItem={
                      !isQuotation &&
                      !isSalesOrder &&
                      !isPurchaseOrder &&
                      !isDeliveryNote
                    }
                    value={value}
                    onChange={(partyValue) => {
                      if (partyValue?.idx !== "cash") {
                        setValue("receivedAmount", "");
                      }
                      onChange(partyValue);
                    }}
                    className="min-w-[300px]"
                    contentClassname="min-w-[400px]"
                    placeholder="searchForParty"
                    {...rest}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full sm:w-[460px]">
              <FormField
                control={form.control}
                name="manualInvoiceNumber"
                render={({ field }) => (
                  <FormItem className={!isManualInvoiceNumber ? "hidden" : ""}>
                    <div className="flex items-center justify-between">
                      <FormLabel>{translatedInvoiceTypeNumber}</FormLabel>
                      <Button
                        onClick={() => {
                          setIsManualInvoiceNumber(false);
                          setValue("manualInvoiceNumber", "");
                          setValue("invoiceNumber", defaultInvoiceNumber);
                          form.clearErrors("invoiceNumber");
                        }}
                        intent="plain"
                        size="2"
                        className="p-0 h-auto"
                      >
                        {t("autoGenerate")}
                      </Button>
                    </div>
                    <FormControl>
                      <Input maxLength={25} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="invoiceNumber"
                render={({ field }) => (
                  <FormItem className={isManualInvoiceNumber ? "hidden" : ""}>
                    <div className="flex items-center justify-between">
                      <FormLabel>{translatedInvoiceTypeNumber}</FormLabel>
                      <Button
                        onClick={() => {
                          setIsManualInvoiceNumber(true);
                        }}
                        intent="plain"
                        size="2"
                        className="p-0 h-auto"
                      >
                        {t("manual")}
                      </Button>
                    </div>
                    <FormControl>
                      <PrefixAndSerialInput
                        type={type}
                        serialNumbers={serialNumbers}
                        showSelect={showPerfixSelect}
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("invoiceDate")}</FormLabel>
                    <DatePicker
                      date={field.value}
                      setDate={(value) => {
                        field.onChange(value);
                        if (!Number.isNaN(Number(dueDays))) {
                          const dueDate = addDays(
                            new Date(value),
                            Number(dueDays),
                          );
                          setValue("dueDate", dueDate);
                        }
                      }}
                      notPermittedToUse={isTransactionDateLocked}
                    />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <hr className="my-8 text-surface" />
          <div className="mb-8">
            <InvoiceTable
              form={form}
              type={type}
              editMode={editMode || hasTransactionIdxInParam}
              inventorySettings={inventorySettings}
              savedTaxedItemIdxs={savedTaxedItemIdxs}
              transactionSettings={transactionSettings}
              taxRate={taxRate}
              transactionDetail={transactionDetail}
              stockAddBackByItem={stockAddBackByItem}
              deletedItems={deletedItems}
              setDeletedItems={setDeletedItems}
              clearAdditionalDetails={resetAdditionalDetails}
              setIsDiscountAmountFocused={setIsDiscountAmountFocused}
              charges={charges}
            />
          </div>
          <div className="flex justify-between flex-wrap gap-6 items-start">
            <div className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("notesOrRemarks")}</FormLabel>
                    <FormControl>
                      <Textarea
                        className="w-full sm:w-[400px]"
                        rows={3}
                        placeholder={`${t("enterNoteOrDescription")}...`}
                        maxLength={500}
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              {/* Shipping details are only added/edited on a delivery note or an
                  order. Other forms never show them, but still submit whatever
                  the source transaction carried (e.g. a delivery note or order
                  converted to a sale), so "generate delivery note pdf" keeps
                  them. */}
              {canAddShippingDetails && form.watch("shippingDetails") && (
                <div className="border border-border p-3 rounded-4">
                  <div className="flex justify-between items-center mb-1.5">
                    <BodySm className="font-semibold text-default">
                      {t("shippingDetails")}
                    </BodySm>
                    <div className="flex items-center gap-2">
                      <AddShippingDetailsDialog
                        onSuccess={(values) =>
                          setValue("shippingDetails", values)
                        }
                        defaultValues={form.watch("shippingDetails")}
                      >
                        <IconButton size="1" intent="ghost">
                          <EditIcon />
                        </IconButton>
                      </AddShippingDetailsDialog>
                      <IconButton
                        size="1"
                        intent="ghost"
                        onClick={() => setValue("shippingDetails", null)}
                      >
                        <TrashFillIcon />
                      </IconButton>
                    </div>
                  </div>
                  <div>
                    {form.watch("shippingDetails")?.shippingAddress && (
                      <BodySm>
                        {form.watch("shippingDetails").shippingAddress}
                      </BodySm>
                    )}
                    {(form.watch("shippingDetails")?.vehicleNumber ||
                      form.watch("shippingDetails")?.driverName) && (
                      <BodySm>
                        {[
                          form.watch("shippingDetails").vehicleNumber,
                          form.watch("shippingDetails").driverName,
                        ]
                          .filter(Boolean)
                          .join(", ")}
                      </BodySm>
                    )}
                    {form.watch("shippingDetails")?.contactNumber && (
                      <BodySm>
                        {form.watch("shippingDetails").contactNumber}
                      </BodySm>
                    )}
                  </div>
                </div>
              )}
              <FormField
                control={form.control}
                name="imageData"
                render={({ field: { value, onChange } }) => (
                  <FormItem className="w-fit">
                    <FormLabel>{t("attachImages")}</FormLabel>
                    <MultiImageUploadWithDeletedImagesId
                      imageCount={3}
                      value={value}
                      onChange={onChange}
                    />
                  </FormItem>
                )}
              />
              {/* <FormField
                control={form.control}
                name="imageData"
                render={({ field: { value, onChange } }) => (
                  <FormItem className="w-fit">
                    <FormLabel>{t("attachImages")}</FormLabel>
                    <MultiImageUploadWithDeletedImagesId
                      imageCount={3}
                      value={value}
                      onChange={onChange}
                    />
                  </FormItem>
                )}
              /> */}
              {canAddShippingDetails && !form.watch("shippingDetails") && (
                <AddShippingDetailsDialog
                  onSuccess={(values) => setValue("shippingDetails", values)}
                >
                  <Button
                    intent="ghost"
                    iconStart={PlusIcon}
                    className="w-fit py-0 px-1"
                  >
                    Add Shipping Details
                  </Button>
                </AddShippingDetailsDialog>
              )}
            </div>
            <ul className="w-[450px] flex flex-col gap-4">
              {showAdditionalDetails && (
                <Fragment>
                  {showDiscount && (
                    <li>
                      <FormField
                        control={form.control}
                        name="discount"
                        render={({ field: { value, onChange } }) => (
                          <FormItem className="flex-row gap-x-4 justify-between items-center">
                            <FormLabel className="font-normal text-16 flex-shrink-0">
                              {t("discount")}
                            </FormLabel>

                            <div className="flex items-center gap-2">
                              <FormControl>
                                <PositiveDecimalInput
                                  className="w-[100px] pr-7"
                                  endIcon="%"
                                  ref={discountPercentRef}
                                  value={value.discountPercent}
                                  onChange={(value) => {
                                    setIsDiscountAmountFocused(true);
                                    const discountValue =
                                      Number(value) <= 100 ? value : 100;

                                    onChange({
                                      discountAmount:
                                        Number(
                                          (
                                            subtotal *
                                            (discountValue / 100)
                                          ).toFixed(2),
                                        ) || "",
                                      discountPercent: discountValue,
                                    });
                                  }}
                                />
                              </FormControl>

                              <span className="material-symbols-outlined text-icon-primary !text-18">
                                link
                              </span>
                              <FormControl>
                                <InputWithCurrencyPrefix
                                  className="w-[130px]"
                                  value={value.discountAmount}
                                  onChange={(value) => {
                                    setIsDiscountAmountFocused(true);

                                    // if (!subtotal) return;

                                    // let discountPercent = 0;

                                    // if (value) {
                                    //   discountPercent = (
                                    //     (value / subtotal) *
                                    //     100
                                    //   ).toFixed(2);
                                    // }

                                    // onChange({
                                    //   discountPercent: Math.min(
                                    //     100,
                                    //     discountPercent,
                                    //   ),
                                    //   discountAmount: Math.min(
                                    //     +value,
                                    //     subtotal,
                                    //   ),
                                    // });

                                    if (subtotal) {
                                      let discountPercentValue: any = value
                                        ? Number(
                                            ((value / subtotal) * 100).toFixed(
                                              2,
                                            ),
                                          )
                                        : "";
                                      if (discountPercentValue >= 100) {
                                        discountPercentValue = 100;
                                        value = subtotal;
                                      }
                                      onChange({
                                        discountPercent: discountPercentValue,
                                        discountAmount: value,
                                      });
                                    }
                                  }}
                                />
                              </FormControl>

                              <IconButton
                                onClick={() => {
                                  setShowDiscount(false);
                                  setValue("discount", {
                                    discountPercent: "",
                                    discountAmount: "",
                                  });
                                }}
                                intent="ghost"
                              >
                                <TrashFillIcon />
                              </IconButton>
                            </div>
                          </FormItem>
                        )}
                      />
                    </li>
                  )}
                  {showTax && (
                    <li>
                      <FormField
                        control={form.control}
                        name="tax"
                        render={({ field: { value, onChange } }) => (
                          <FormItem className="flex-row gap-x-4 justify-between items-center">
                            <FormLabel className="font-normal text-16 flex-shrink-0">
                              {t("tax")}
                            </FormLabel>

                            <div className="flex items-center gap-2">
                              <FormControl>
                                <Select
                                  // rates can repeat while names are unique,
                                  // so the option is picked by both; the tax
                                  // is saved as a bare percent, so an edited
                                  // one shows as the first rate at its percent
                                  value={
                                    value.taxPercent === "None"
                                      ? value.taxPercent
                                      : (findTaxRateOptionValue(
                                          taxRate,
                                          value.taxPercent,
                                          value.taxName,
                                        ) ?? value.taxPercent)
                                  }
                                  onValueChange={(selectedValue) => {
                                    const {
                                      taxPercent: textPercentValue,
                                      taxName,
                                    } = parseTaxRateOptionValue(selectedValue);
                                    if (
                                      form.getValues("discount").discountAmount
                                    ) {
                                      const discountedTotal =
                                        subtotal -
                                        Number(
                                          form.getValues("discount")
                                            .discountAmount,
                                        );
                                      onChange({
                                        taxAmount:
                                          textPercentValue != "None"
                                            ? Number(
                                                (
                                                  discountedTotal *
                                                  (Number(textPercentValue) /
                                                    100)
                                                ).toFixed(2),
                                              )
                                            : "",
                                        taxPercent: textPercentValue,
                                        taxName,
                                      });
                                    } else {
                                      onChange({
                                        ...value,
                                        taxPercent: textPercentValue,
                                        taxName,
                                      });
                                    }
                                  }}
                                >
                                  <FormControl>
                                    <SelectTrigger
                                      size="2"
                                      ref={taxSelectRef}
                                      intent="transparent"
                                      // capped so a long rate name truncates
                                      className="flex-shrink-0 max-w-48"
                                      title={
                                        getTaxRateName(
                                          taxRate,
                                          value.taxPercent,
                                          value.taxName,
                                        ) || undefined
                                      }
                                    >
                                      <SelectValue
                                        placeholder={t("selectTax")}
                                      />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent className="max-w-64">
                                    {transformTaxOptions(taxRate).map(
                                      ({ label, value: optionValue }) => (
                                        <SelectItemWithTruncatedText
                                          key={optionValue}
                                          value={optionValue}
                                        >
                                          {label}
                                        </SelectItemWithTruncatedText>
                                      ),
                                    )}
                                  </SelectContent>
                                </Select>
                              </FormControl>
                              <FormControl>
                                <InputWithCurrencyPrefix
                                  className="w-[130px]"
                                  disabled={true}
                                  value={value.taxAmount}
                                />
                              </FormControl>

                              <IconButton
                                onClick={() => {
                                  setShowTax(false);
                                  setValue("tax", {
                                    taxPercent: "None",
                                    taxAmount: "",
                                  });
                                }}
                                intent="ghost"
                              >
                                <TrashFillIcon />
                              </IconButton>
                            </div>
                          </FormItem>
                        )}
                      />
                    </li>
                  )}
                  {showBothTaxLevelsWarning && (
                    <li>
                      <div
                        role="alert"
                        className="flex items-start gap-2 p-3 rounded-4 bg-surface-orange text-14 text-orange-hover"
                      >
                        <span aria-hidden className="flex-shrink-0">
                          <WarningIcon />
                        </span>
                        <span>{t("bothTaxLevelsAppliedWarning")}</span>
                      </div>
                    </li>
                  )}
                  {fields.length > 0 && (
                    <ul className="flex flex-col gap-4">
                      {fields.map((field, index) => (
                        <li key={field.id}>
                          <FormField
                            control={form.control}
                            name={`charges.${index}`}
                            render={({ field: { value, onChange } }) => (
                              <FormItem>
                                <FormControl>
                                  <div className="flex items-center gap-2">
                                    <Input
                                      className="flex-grow"
                                      value={value.title}
                                      autoFocus={chargeTitleFocus}
                                      maxLength={100}
                                      onChange={(event) =>
                                        onChange({
                                          ...value,
                                          title: event.target.value,
                                        })
                                      }
                                      placeholder="enterChargeName"
                                    />
                                    <div className="w-[130px] flex-shrink-0">
                                      <InputWithCurrencyPrefix
                                        value={value.charge}
                                        onChange={(amountValue) => {
                                          onChange({
                                            ...value,
                                            charge: amountValue,
                                          });
                                        }}
                                      />
                                    </div>
                                    <IconButton
                                      onClick={() => {
                                        remove(index);
                                      }}
                                      intent="ghost"
                                    >
                                      <TrashFillIcon />
                                    </IconButton>
                                  </div>
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                  {showRoundoff && (
                    <li>
                      <FormField
                        control={form.control}
                        name="roundOff"
                        render={({ field }) => {
                          function calculatedTotal() {
                            const discountAmount =
                              Number(discountPercent) >= 100
                                ? 0
                                : subtotal * (Number(discountPercent) / 100);
                            const discountedAmount = subtotal - discountAmount;
                            const taxAmount =
                              taxPercent === "None"
                                ? 0
                                : discountedAmount * (Number(taxPercent) / 100);

                            const total =
                              subtotal - discountAmount + taxAmount + charges;
                            return total;
                          }
                          return (
                            <FormItem className="flex-row gap-x-4 justify-between items-center">
                              <FormLabel className="font-normal text-16 flex-shrink-0">
                                {t("roundOff")}
                              </FormLabel>

                              <div className="flex items-center gap-2">
                                <IconButton
                                  intent={
                                    !isAddRoundOff
                                      ? "neutralOutline"
                                      : "primary"
                                  }
                                  onClick={() => {
                                    setIsAddRoundOff(true);
                                  }}
                                >
                                  <PlusIcon />
                                </IconButton>
                                <IconButton
                                  onClick={() => {
                                    setIsAddRoundOff(false);
                                    if (
                                      Number(field.value) > calculatedTotal()
                                    ) {
                                      field.onChange(calculatedTotal());
                                    }
                                  }}
                                  intent={
                                    isAddRoundOff ? "neutralOutline" : "primary"
                                  }
                                >
                                  <MinusIcon />
                                </IconButton>
                                <FormControl>
                                  <InputWithCurrencyPrefix
                                    className="w-[130px]"
                                    value={field.value}
                                    ref={roundOffRef}
                                    onChange={(value) => {
                                      if (
                                        !isAddRoundOff &&
                                        Number(value) > calculatedTotal()
                                      ) {
                                        field.onChange(calculatedTotal());
                                      } else {
                                        field.onChange(value);
                                      }
                                    }}
                                  />
                                </FormControl>

                                <IconButton
                                  onClick={() => {
                                    setShowRoundoff(false);
                                    form.setValue("roundOff", "");
                                  }}
                                  intent="ghost"
                                >
                                  <TrashFillIcon />
                                </IconButton>
                              </div>
                            </FormItem>
                          );
                        }}
                      />
                    </li>
                  )}
                  <li className="flex flex-wrap gap-y-6 gap-x-8">
                    {!showDiscount && (
                      <Button
                        iconStart={PlusIcon}
                        onClick={() => {
                          setShowDiscount(true);
                          setTimeout(() => {
                            if (discountPercentRef.current) {
                              discountPercentRef.current.focus();
                            }
                          }, 0);
                        }}
                        className="flex-shrink-0 p-0"
                        intent="plain"
                      >
                        {t("addDiscount")}
                      </Button>
                    )}

                    {!showTax && (
                      <Button
                        onClick={() => {
                          setShowTax(true);
                          setValue(
                            "tax.taxPercent",
                            userCountry.defaultTaxRate,
                          );
                          setTimeout(() => {
                            if (taxSelectRef.current) {
                              taxSelectRef.current.focus();
                            }
                          }, 0);
                        }}
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent="plain"
                      >
                        {t("addTax")}
                      </Button>
                    )}
                    {!fields.length &&
                      transactionSettings.enableAdditionalCharges && (
                        <Button
                          onClick={() => {
                            append({ title: "", charge: "" });
                            setChargeTitleFocus(true);
                          }}
                          iconStart={PlusIcon}
                          className="flex-shrink-0 p-0"
                          intent="plain"
                        >
                          {t("addCharges")}
                        </Button>
                      )}
                    {fields.length > 0 &&
                      transactionSettings.enableAdditionalCharges && (
                        <Button
                          onClick={() => {
                            append({ title: "", charge: "" });
                            setChargeTitleFocus(true);
                          }}
                          className="flex-shrink-0 p-0"
                          iconStart={PlusIcon}
                          intent="plain"
                        >
                          {t("addMoreCharges")}
                        </Button>
                      )}
                    {!showRoundoff && transactionSettings.enableRoundOff && (
                      <Button
                        onClick={() => {
                          setShowRoundoff(true);
                          setTimeout(() => {
                            if (roundOffRef.current) {
                              roundOffRef.current.focus();
                            }
                          }, "" as any);
                        }}
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent="plain"
                      >
                        {t("roundOff")}
                      </Button>
                    )}
                  </li>

                  <hr className="border-soft my-3"></hr>
                </Fragment>
              )}

              <li>
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem className="flex-row gap-x-4 justify-between items-center">
                      <FormLabel className="text-16 flex-shrink-0">
                        {t("totalAmount")}
                      </FormLabel>
                      <div className="max-w-[250px] w-full relative flex flex-col gap-1">
                        <FormControl>
                          <InputWithCurrencyPrefix
                            disabled={isTotalAmountDisabled}
                            autoComplete="off"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
              </li>
              <>
                {!isQuotation && !isDeliveryNote && watchTotalAmount > 0 && (
                  <>
                    {watchTotalAmount > 0 && !isOnCash && (
                      <li>
                        <FormField
                          control={form.control}
                          name="receivedAmount"
                          render={({ field }) => (
                            <FormItem className="flex-row gap-x-4 justify-between items-center">
                              <Label className="font-normal text-16 flex-shrink-0 flex items-center gap-x-2">
                                <Checkbox
                                  className="!border-[var(--neutral-alpha-8)]"
                                  checked={receiveChecked}
                                  onCheckedChange={(checked) => {
                                    setReceiveChecked(checked as boolean);
                                    if (!checked) {
                                      field.onChange("");
                                    }
                                  }}
                                />
                                {t(`${INVOICE_TYPE_AMOUNT[type]}Amount`)}
                              </Label>
                              <FormControl>
                                <FormItem className="max-w-[250px] w-full">
                                  <InputWithCurrencyPrefix
                                    disabled={receiveChecked}
                                    autoComplete="off"
                                    {...field}
                                  />
                                </FormItem>
                              </FormControl>
                            </FormItem>
                          )}
                        />
                      </li>
                    )}
                    {watchreceivedAmount > 0 &&
                      !isOnCash &&
                      !receiveChecked && (
                        <>
                          {totalAmountSum > 0 && (
                            <li className="bg-surface-secondary p-3 rounded-4 flex justify-between">
                              <BodyMd className="text-secondary-hover">
                                {t("balanceDue")}:
                              </BodyMd>
                              <BodyMd className="font-medium text-secondary-hover">
                                {currencyFormatter(
                                  Math.abs(
                                    Number(watchTotalAmount) -
                                      Number(watchreceivedAmount),
                                  ),
                                )}
                              </BodyMd>
                            </li>
                          )}
                          {totalAmountSum < 0 && (
                            <div className="flex flex-col gap-4">
                              <BodyMd className="flex items-center gap-2 text-error">
                                <span className="text-icon-error">
                                  <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="20"
                                    height="20"
                                    fill="none"
                                    viewBox="0 0 20 20"
                                  >
                                    <path
                                      fill="#E5484D"
                                      d="M10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zM11 13a1 1 0 11-2 0 1 1 0 012 0z"
                                    ></path>
                                    <path
                                      fill="currentcolor"
                                      fillRule="evenodd"
                                      d="M17 10a7 7 0 11-14 0 7 7 0 0114 0zm-1.5 0a5.5 5.5 0 11-11 0 5.5 5.5 0 0111 0z"
                                      clipRule="evenodd"
                                    ></path>
                                  </svg>
                                </span>
                                <span className="text-error">
                                  {t(
                                    "amountTypeCannotBeGreaterThanTotalAmount",
                                    {
                                      amountType: t(INVOICE_TYPE_AMOUNT[type]),
                                    },
                                  )}
                                </span>
                              </BodyMd>
                              <li className="bg-surface-primary p-3 rounded-4 flex justify-between">
                                <BodyMd className="text-primary-hover">
                                  {t("changeAmount")}:
                                </BodyMd>
                                <BodyMd className="font-medium text-primary-hover">
                                  {currencyFormatter(
                                    Math.abs(
                                      Number(watchTotalAmount) -
                                        Number(watchreceivedAmount),
                                    ),
                                  )}
                                </BodyMd>
                              </li>
                            </div>
                          )}
                        </>
                      )}
                  </>
                )}
              </>

              {!isQuotation && !isNonFinancialOrder && !isDeliveryNote && (
                <li>
                  <FormField
                    control={form.control}
                    name="paymentMode"
                    render={({ field }) => (
                      <FormItem className="flex-row gap-x-4 justify-between items-center">
                        <FormLabel className="font-normal text-16 flex-shrink-0">
                          {t("paymentMode")}
                        </FormLabel>
                        <div className="max-w-[250px] w-full relative flex flex-col gap-1">
                          <FormControl>
                            <PaymentSelect
                              value={field.value}
                              onChange={(value) => field.onChange(value)}
                              options={paymentMethods}
                            />
                          </FormControl>
                          <FormMessage />
                        </div>
                      </FormItem>
                    )}
                  />
                </li>
              )}
              {isShowDueDate && (
                <li className="flex justify-between gap-3">
                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field: { value, onChange } }) => (
                      <FormItem className="flex-row gap-x-4 justify-between items-center w-full">
                        <FormLabel className="font-normal text-16 flex-shrink-0">
                          {t(isQuotation ? "validUpto" : "dueDate")}
                        </FormLabel>
                        <div
                          className={
                            dueDays === "custom"
                              ? "w-full flex flex-row gap-3"
                              : "max-w-[250px] w-full relative flex flex-col gap-1"
                          }
                        >
                          <FormControl>
                            <Select
                              value={dueDays}
                              onValueChange={(value) => {
                                setDueDays(value);
                                const dueDate =
                                  value === "none" || value === "custom"
                                    ? ""
                                    : addDays(
                                        new Date(form.getValues("date")),
                                        Number(value),
                                      );
                                setValue("dueDate", dueDate);
                              }}
                            >
                              <FormControl>
                                <SelectTrigger
                                  className="flex-shrink-0"
                                  size="2"
                                  intent="transparent"
                                >
                                  <SelectValue placeholder="Set Date" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {dueDates.map(({ label, value }) => (
                                  <SelectItemWithItemText
                                    key={value}
                                    value={value}
                                  >
                                    {label}
                                  </SelectItemWithItemText>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormControl>
                          {dueDays === "custom" && (
                            <FormControl>
                              <DatePicker
                                className="flex-grow"
                                date={value}
                                setDate={onChange}
                              />
                            </FormControl>
                          )}
                        </div>
                      </FormItem>
                    )}
                  />
                </li>
              )}
            </ul>
          </div>
        </section>
        <div
          className={cn(
            "flex justify-end gap-3 mt-8",
            editMode && !isConvertMode && "justify-between",
          )}
        >
          {editMode && !isConvertMode && (
            <AlertDialogDeleteInvoice
              type={type}
              idx={transactionDetail?.idx}
            />
          )}

          <div className="flex">
            {isQuotation && !editMode ? (
              <Fragment>
                <ButtonWithLoader
                  disabledAndLoading={!saveAndAddNewMode && invoicePending}
                  onClick={() => {
                    setSaveAndAddNewMode(false);
                    setGenerateInvoice(true);
                  }}
                  className="rounded-tr-none rounded-br-none"
                  intent="primary"
                  type="submit"
                >
                  {`${t("generate")} ${t(INVOICE_TYPE_TITLE[type])}`}
                </ButtonWithLoader>
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <IconButton
                      label="Save Quotation"
                      className="rounded-tl-none rounded-bl-none bg-fill-primary-hover h-11.5"
                    >
                      <ChevronDown />
                    </IconButton>
                  </DropdownMenuTrigger>

                  <DropdownMenuContent align="end">
                    <DropdownMenuItem
                      onSelect={() => {
                        setSaveAndAddNewMode(false);
                        formRef.current.requestSubmit();
                      }}
                    >
                      <DropdownMenuIcon>
                        <CheckIcon />
                      </DropdownMenuIcon>
                      {`${t("save")} ${t(INVOICE_TYPE_TITLE[type])}`}
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </Fragment>
            ) : (
              <Fragment>
                <ButtonWithLoader
                  disabledAndLoading={!saveAndAddNewMode && invoicePending}
                  disabled={isSaveDisabledWithoutBillingItems}
                  ref={submitBtnRef}
                  onClick={() => {
                    setSaveAndAddNewMode(false);
                  }}
                  className={cn(
                    showGenerateInvoiceMenu &&
                      "rounded-tr-none rounded-br-none",
                  )}
                  intent="primary"
                  type="submit"
                >
                  {t(
                    isConvertToSale
                      ? "convertToSale"
                      : isConvertToPurchase
                        ? "convertToPurchase"
                        : isConvertToSalesOrder
                          ? "convertToSalesOrder"
                          : editMode
                            ? "update"
                            : "save",
                  )}{" "}
                  {!isConvertMode && t(INVOICE_TYPE_TITLE[type])}
                </ButtonWithLoader>
                {showGenerateInvoiceMenu && (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <IconButton
                        label="Generate Invoice"
                        className="rounded-tl-none rounded-bl-none bg-fill-primary-hover h-11.5"
                      >
                        <ChevronDown />
                      </IconButton>
                    </DropdownMenuTrigger>

                    <DropdownMenuContent align="end">
                      <DropdownMenuItem
                        onSelect={() => {
                          setSaveAndAddNewMode(false);
                          setGenerateInvoice(true);
                          submitBtnRef.current.click();
                        }}
                      >
                        <DropdownMenuIcon>
                          <PdfIcon />
                        </DropdownMenuIcon>
                        {t("generateInvoice")}
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                )}
              </Fragment>
            )}
          </div>

          {!editMode && (
            <ButtonWithLoader
              disabledAndLoading={saveAndAddNewMode && invoicePending}
              disabled={isSaveDisabledWithoutBillingItems}
              className="-order-1"
              intent="outline"
              onClick={() => {
                setSaveAndAddNewMode(true);
              }}
              type="submit"
            >
              {t("saveAndNew")}
            </ButtonWithLoader>
          )}
        </div>
        <ConfirmTransactionDialog
          openConfirmSaleDialog={openConfirmSaleDialog}
          setOpenConfirmSaleDialog={setOpenConfirmSaleDialog}
          billingItemsWithLowStock={billingItemsWithLowStock}
          onSubmit={(accepted) => {
            form.setValue("lowStockWarningSetting", accepted);
            form.handleSubmit(onSubmit)();
          }}
        />
      </form>
    </Form>
  );
}

const AmountIndicator = ({ value }: { value?: any }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  if (value === "") return;
  return (
    <BodySm
      className={cn(
        "text-primary font-medium",
        value === 0 && "text-default",
        value < 0 && "text-error",
      )}
    >
      {currencyFormatter(Math.abs(value ?? 0))}
    </BodySm>
  );
};

const AlertDialogDeleteInvoice = ({
  type,
  idx,
}: {
  type: string;
  idx?: any;
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();

  // onSuccess and onError are shared across delete mutations
  const onSuccess = () => {
    const invoiceMessageTitle = t(INVOICE_TYPE_MESSAGE_TITLE[type]);
    const toastTitle = t("deletedSuccessfully", { text: invoiceMessageTitle });
    toast({ intent: "successOutline", title: toastTitle });
    router.push(INVOICE_TYPE_LINK[type]);
  };

  const onError = (error: any) => {
    return toast({
      intent: "destructiveOutline",
      title: error.response.data.detail || t("somethingWentWrong"),
    });
  };

  const deleteSalesMutation = useDeleteSales({ onSuccess, onError });
  const deleteQuotationMutation = useDeleteQuotation({ onSuccess, onError });
  const deletePurchaseMutation = useDeletePurchase({ onSuccess, onError });
  const deleteDeliveryNoteMutation = useDeleteDeliveryNote({
    onSuccess,
    onError,
  });
  const deleteSalesOrderMutation = useDeleteSalesOrder({ onSuccess, onError });
  const deletePurchaseOrderMutation = useDeletePurchaseOrder({
    onSuccess,
    onError,
  });

  const isPending =
    deleteSalesMutation.isPending ||
    deleteQuotationMutation.isPending ||
    deletePurchaseMutation.isPending ||
    deleteDeliveryNoteMutation.isPending ||
    deleteSalesOrderMutation.isPending ||
    deletePurchaseOrderMutation.isPending;

  function deleteInvoice() {
    switch (type) {
      case "sale":
        deleteSalesMutation.mutate(idx);
        break;
      case "sale-return":
        deleteSalesMutation.mutate(idx);
        break;
      case "estimate":
        deleteQuotationMutation.mutate(idx);
        break;
      case "purchase":
        deletePurchaseMutation.mutate(idx);
        break;
      case "purchase-return":
        deletePurchaseMutation.mutate(idx);
        break;
      case "delivery-note":
        deleteDeliveryNoteMutation.mutate(idx);
        break;
      case "sales-order":
        deleteSalesOrderMutation.mutate(idx);
        break;
      case "purchase-order":
        deletePurchaseOrderMutation.mutate(idx);
        break;
    }
  }
  const deletePermissionKey =
    type === "sale" ||
    type === "sale-return" ||
    type === "estimate" ||
    type === "sales-order" ||
    type === "delivery-note"
      ? "delete_sale"
      : "delete_purchase";

  const isPermissionDeleteSaleOrPurchase =
    useStaffPermissionCheck(deletePermissionKey);
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        {isPermissionDeleteSaleOrPurchase ? (
          <ButtonWithLoader
            intent="dangerOutline"
            className="border-error-solid hover:bg-fill-error hover:text-white"
          >
            {t("delete")}
          </ButtonWithLoader>
        ) : (
          <div></div>
        )}
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        className="max-w-[432px]"
        title={`${t("delete")} ${t(INVOICE_TYPE_TITLE[type])}?`}
        desription={`${t("deleteTransactionConfirm")}.`}
      >
        <AlertDialogFooter>
          <ButtonWithLoader
            disabledAndLoading={isPending}
            onClick={deleteInvoice}
            size="2"
            intent="outline"
          >
            {t("yesDelete")}
          </ButtonWithLoader>
          <AlertDialogCancel asChild>
            <Button size="2" intent="danger">
              {t("cancel")}
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

function useInvoiceSchema({
  isManualInvoiceNumber,
}: {
  isManualInvoiceNumber?: boolean;
}) {
  const { t } = useTranslation();
  return z
    .object({
      party: z.any().optional(),
      invoiceNumber: z
        .object({
          prefix: z.string().optional(),
          serialNumber: z.coerce.number().optional(),
        })
        .optional(),
      manualInvoiceNumber: z.string().optional(),
      date: z.coerce.date(),
      invoiceItems: z.array(
        z.object({
          idx: z.any().optional(),
          name: z.any().optional(),
          quantity: z.coerce.number().optional(),
          rate: z.coerce.number().optional(),
          rateType: z.string().optional(),
          discountPercent: z.any().optional(),
          discountAmount: z.coerce.number().optional(),
          // an untaxed row carries the select sentinel instead of a rate
          taxPercent: z
            .union([z.literal(NO_ITEM_TAX), z.coerce.number()])
            .optional(),
          taxCode: z.string().nullish(),
          secondaryUnit: z.boolean().optional(),
          taxAmount: z.coerce.number().optional(),
          amount: z.coerce.number().optional(),
        }),
      ),
      tax: z.object({
        taxPercent: z.string().optional(),
        // the name of the tax rate picked, as rates can repeat; only the
        // percent is sent
        taxName: z.string().optional(),
        taxAmount: z.coerce.number().optional(),
      }),
      totalAmount: z.coerce
        .number()
        .gt(0, { message: t("totalAmountIsRequired") }),
      receivedAmount: z.coerce.number().optional(),
      remarks: z.string().optional(),
      discount: z.object({
        discountPercent: z.coerce.number().optional(),
        discountAmount: z.coerce.number().optional(),
      }),
      roundOff: z.coerce.number().optional(),
      charges: z.array(
        z.object({
          title: z.string().optional(),
          charge: z.coerce.number().optional(),
        }),
      ),
      paymentMode: z.string().min(1, { message: t("paymentModeIsRequired") }),
      dueDate: z.any().optional(),
      imageData: z.object({
        images: z.array(z.any()).optional(),
        deletedImagesId: z.array(z.any()).optional(),
      }),
      lowStockWarningSetting: z.boolean().optional(),
      shippingDetails: z
        .object({
          shippingAddress: z.string().optional(),
          vehicleNumber: z.string().optional(),
          driverName: z.string().optional(),
          contactNumber: z.string().optional(),
        })
        .nullable()
        .optional(),
    })
    .superRefine((val: any, ctx) => {
      if (!val.party) {
        ctx.addIssue({
          path: ["party"],
          code: z.ZodIssueCode.custom,
          message: t("partyNameIsRequired"),
        });
      }
      if (!val.invoiceNumber.serialNumber && !isManualInvoiceNumber) {
        ctx.addIssue({
          path: ["invoiceNumber"],
          code: z.ZodIssueCode.custom,
          message: t("invoiceNoIsRequired"),
        });
      }
      if (!val.manualInvoiceNumber && isManualInvoiceNumber) {
        ctx.addIssue({
          path: ["manualInvoiceNumber"],
          code: z.ZodIssueCode.custom,
          message: t("invoiceNoIsRequired"),
        });
      }
    });
}

function useDueDates() {
  const { t } = useTranslation();
  return useMemo(
    () =>
      [
        { label: "none", value: "none" },
        { label: "7Days", value: "7" },
        { label: "15Days", value: "15" },
        { label: "30Days", value: "30" },
        { label: "45Days", value: "45" },
        { label: "60Days", value: "60" },
        { label: "custom", value: "custom" },
      ].map((option) => ({ ...option, label: t(option.label) })),
    [t],
  );
}

const INVOICE_TYPE_TITLE: Record<string, string> = {
  sale: "salesInvoice",
  "sale-return": "salesReturn",
  estimate: "quotation",
  purchase: "purchaseBill",
  "purchase-return": "purchaseReturn",
  "sales-order": "salesOrder",
  "purchase-order": "purchaseOrder",
  "delivery-note": "deliveryNote",
};

const INVOICE_TYPE_TITLE_CASH: Record<string, string> = {
  sale: "cashSale",
  "sale-return": "cashSaleReturn",
  purchase: "cashPurchase",
  "purchase-return": "cashPurchaseReturn",
};

const INVOICE_TYPE_MESSAGE_TITLE: Record<string, string> = {
  sale: "salesInvoice",
  "sale-return": "salesReturn",
  estimate: "quotation",
  purchase: "purchaseBill",
  "purchase-return": "purchaseReturn",
  "sales-order": "salesOrder",
  "purchase-order": "purchaseOrder",
  "delivery-note": "deliveryNote",
};

const INVOICE_TYPE_LINK: Record<string, string> = {
  sale: "/sales-invoices",
  "sale-return": "/sales-return",
  estimate: "/quotations",
  purchase: "/purchase",
  "purchase-return": "/purchase-return",
  "sales-order": "/sales-order",
  "purchase-order": "/purchase-order",
  "delivery-note": "/delivery-note",
};

const INVOICE_TYPE_NUMBER: Record<string, string> = {
  sale: "invoiceNo",
  "sale-return": "returnNo",
  estimate: "quotationNo",
  purchase: "billNo",
  "purchase-return": "returnNo",
  "payment-in": "voucherNo",
  "payment-out": "voucherNo",
  "sales-order": "orderNo",
  "purchase-order": "orderNo",
  "delivery-note": "noteNo",
};

// const INVOICE_TYPE_DATE = {
//   sale: "Invoice Date:",
//   "sale-return": "Return Date",
//   estimate: "Voucher Date:",
//   purchase: "Bill Date:",
//   "purchase-return": "Return Date:",
//   "payment-in": "Voucher Date:",
//   "payment-out": "Voucher Date:",
// };

const INVOICE_TYPE_DATE: Record<string, string> = {
  sale: "invoiceDate",
  "sale-return": "returnDate",
  estimate: "date",
  purchase: "billDate",
  "purchase-return": "returnDate",
  "payment-in": "voucherDate",
  "payment-out": "voucherDate",
  "sales-order": "date",
  "purchase-order": "date",
  "delivery-note": "date",
};

// A delivery note collects no payment, so it has no entry here: the amount
// field and the amount row on its detail view are hidden for that type.
const INVOICE_TYPE_AMOUNT: Record<string, string> = {
  sale: "received",
  "sale-return": "paid",
  purchase: "paid",
  "purchase-return": "received",
  "sales-order": "advance",
  "purchase-order": "advance",
};

const CONVERT_INVOICE_TYPE_TITLE: Record<string, string> = {
  sale: "salesReturn",
  purchase: "purchaseReturn",
  estimate: "salesOrder",
};

const CONVERT_INVOICE_TYPE_LINK: Record<string, string> = {
  sale: "/sales-return",
  purchase: "/purchase-return",
  estimate: "/sales-order",
};

function adjustNetQuantitiesItemsWithSecondaryUnit(data: any) {
  const updated: any[] = [];
  const usedQuantities: Record<string, number> = {}; // track per item idx

  for (const item of data) {
    const key = item.idx;
    if (!usedQuantities[key]) usedQuantities[key] = 0;

    const newItem = JSON.parse(JSON.stringify(item));
    let effectiveQty = Number(newItem.quantity);

    // ✅ handle secondary unit conversion
    if (newItem.isSecondaryUnit && newItem.conversionRate) {
      newItem.secondaryUnitQuantity = Number(newItem.quantity); // original
      effectiveQty = Number(newItem.quantity) / Number(newItem.conversionRate);
      newItem.quantity = effectiveQty; // converted replaces original
    }

    if (usedQuantities[key] === 0) {
      // first occurrence: unchanged
      newItem.netQuantity = item.netQuantity;
    } else {
      // later: subtract cumulative
      newItem.netQuantity = item.netQuantity - usedQuantities[key];
    }

    usedQuantities[key] += effectiveQty;
    updated.push(newItem);
  }

  return updated;
}
function combineBillingItems(items: any) {
  const grouped: Record<string, any> = {};

  for (const item of items) {
    const key = item.idx;

    if (!grouped[key]) {
      // first time seeing this idx
      grouped[key] = {
        ...item,
        quantity: Number(item.quantity) || 0,
        currentStock: item.netQuantity, // store first netQuantity as currentStock
      };
    } else {
      // merge into existing group
      grouped[key].quantity += Number(item.quantity) || 0;
      grouped[key].netQuantity = item.netQuantity; // overwrite with latest
    }
  }

  return Object.values(grouped);
}

export {
  CreateEditInvoiceForm,
  AmountIndicator,
  INVOICE_TYPE_TITLE,
  INVOICE_TYPE_MESSAGE_TITLE,
  INVOICE_TYPE_LINK,
  INVOICE_TYPE_NUMBER,
  INVOICE_TYPE_AMOUNT,
  INVOICE_TYPE_TITLE_CASH,
  INVOICE_TYPE_DATE,
  adjustNetQuantitiesItemsWithSecondaryUnit,
  combineBillingItems,
  CONVERT_INVOICE_TYPE_TITLE,
  CONVERT_INVOICE_TYPE_LINK,
};
