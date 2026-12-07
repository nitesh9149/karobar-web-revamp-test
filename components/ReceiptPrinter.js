import { useCallback, useEffect, useState } from "react";
import ReceiptPrinterEncoder from "@point-of-sale/receipt-printer-encoder";
import { PrintIcon } from "./icons";
import {
  capitalize,
  cn,
  getShippingDetailLines,
  PRINTED_TAX_NAME_MAX_LENGTH,
  truncateText,
  getTransactionTaxLabel,
} from "@/utils";
import { buttonVariants, ButtonWithLoader } from "./ui/button";
import mixpanel from "@/lib/mixpanel";
import { useToast } from "@/hooks/use-toast";
import {
  BALANCE_LABEL_MAPPINGS_THERMAL,
  INVOICE_PDF_TYPE_TITLE,
  INVOICE_TYPE_NUMBER_PRINT,
  PARTY_NAME_LABEL_MAPPINGS,
  TOTAL_AMOUNT_LABEL_MAPPINGS,
  isOrderWithoutAdvance,
  hasShippingDetailsSection,
} from "./sales/preview-invoice-sales-purchase-pdf";
import {
  INVOICE_TYPE_AMOUNT,
  INVOICE_TYPE_DATE,
  INVOICE_TYPE_TITLE_CASH,
} from "./sales/create-edit-invoice-form";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { getPartyStatus } from "@/features/parties/utils";
import { useNumberToWordFormatter } from "@/hooks/use-number-to-words-formatter";
import {
  ClientPrintJob,
  InstalledPrinter,
  JSPrintManager as JSPM,
  WSStatus,
} from "jsprintmanager";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { useThermalPrint } from "@/context/thermal-print-context";
import { useTranslation } from "@/lib/next-i18next";
import { useLanguage } from "@/hooks/use-language";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import { useDecimalPlaceFormatter } from "@/hooks/use-decimal-place-formatter";
import { useUserCountry } from "@/hooks/use-user-country";
import { CalendarTypeEnum } from "@/config/region";
import { getSavedBillingItemTotals } from "./sales/invoice-form-utils";

export default function ThermalPrinterButton({
  isLoading,
  business,
  invoiceSettings,
  invoiceDetails,
  isConfirmSale = false,
  setIsSaveAndPrint,
  disabledAndLoading,
  printerAction,
}) {
  const { device, setDevice, services, setServices } = useThermalPrint();
  const [isConnecting, setIsConnecting] = useState(false);

  const { toast } = useToast();

  const { t } = useTranslation();

  const [language] = useLanguage();

  const country = useUserCountry();

  const fontFamily = {
    ne: "Noto Sans Devanagari",
    bn: "Noto Sans Bengali",
  };

  const currentFontFamily = fontFamily[language.languageCode] || "Noto Sans";

  const thermalPrinterServices = ["000018f0-0000-1000-8000-00805f9b34fb"];
  const printPageSize = invoiceSettings?.printPageSize || "inch2";

  const connectToDevice = async () => {
    // Check if Web Serial API is available
    if (!("serial" in navigator)) {
      toast({
        intent: "destructiveOutline",
        title: t("webBluetoothNotSupported"),
      });
      return;
    }

    if (device) {
      try {
        await device.close();
      } catch (err) {
        console.warn("Port was already closed or unavailable:", err);
      }
      setDevice(null);
    }

    try {
      setIsConnecting(true);

      // Ask user to select the paired COM port for the printer
      const port = await navigator.serial.requestPort();

      // Open the serial port
      await port.open({ baudRate: 9600 }); // most thermal printers use 9600, sometimes 19200 or 115200

      toast({
        title: t("connectedToFill"),
      });

      const info = port.getInfo();

      if (info.bluetoothServiceClassId) {
        localStorage.setItem(
          "lastPrinterServiceId",
          info.bluetoothServiceClassId,
        );
      }

      // Save the port so you can write to it later
      setDevice(port);
    } catch (err) {
      if (isConfirmSale) {
        printerAction?.();
      } else {
        toast({
          intent: "destructiveOutline",
          title: t("failedToConnectToThePrinter"),
          description: t("ensurePrinterAndBluetoothIsTurnedOn"),
        });
      }
    } finally {
      setIsConnecting(false);
    }
  };

  const disconnectDevice = async () => {
    if (device?.readable || device?.writable) {
      try {
        await device?.close();
        localStorage.removeItem("lastPrinterServiceId");
      } catch (err) {
        console.error("Error closing serial port:", err);
      }
      setDevice(null);
    }
  };

  const dateFormatter = useDateFormatter();
  const nepaliDateFormatter = useDateFormatter(CalendarTypeEnum.bs);
  const adDateFormatter = useDateFormatter(CalendarTypeEnum.ad);
  const currencyPositionFormatter = useCurrencyPositionFormatter({
    options: { showCurrencySymbol: country?.code === "ph" ? false : true },
  });
  const quantityFormatter = useQuantityFormatter();
  const numberFormatter = useNumberFormatter();
  const decimalFormatter = useDecimalPlaceFormatter();
  const numberToWordFormatter = useNumberToWordFormatter();
  const isQuotation = invoiceDetails?.type === "estimate";
  const isPaymentCredit = !isQuotation
    ? Number(invoiceDetails?.used_amount) === 0
    : false;

  const isPermissionViewParty = useStaffPermissionCheck(
    `view_${invoiceDetails?.party_details?.party_type}`,
  );

  const showPartyBalanceOnInvoice =
    invoiceSettings?.showPartyBalanceOnInvoice && isPermissionViewParty;

  const [sigcanvas, setSigcanvas] = useState(null);

  useEffect(() => {
    if (business?.signature && printPageSize) {
      imageUrlToCanvas(business.signature, printPageSize)
        .then((canvas) => {
          setSigcanvas(canvas);
        })
        .catch((err) => {
          console.error("Failed to load signature image:", err);
          setSigcanvas(null);
        });
    }
  }, [business?.signature, printPageSize]);

  const generateInvoice = useCallback(() => {
    const encoder = new ReceiptPrinterEncoder({
      printerModel: printPageSize === "inch2" ? "pos-5890" : "pos-8360",
      language: "esc-pos",
    });

    // const defaultRegex = /[\u0900-\u097F\u0980-\u09FF]/;

    // This regex checks for bangla, nepali and emoji characters
    const defaultRegex = /[\u0900-\u097F\u0980-\u09FF\u{1F000}-\u{1FAFF}]/u;

    // const devanagariRegex = /[\u0900-\u097F]/;

    // const bengaliRegex = /[\u0980-\u09FF]/;

    // const currentRgex = {
    //   en: defaultRegex,
    //   ne: devanagariRegex,
    //   bn: bengaliRegex,
    // };

    const dottedLineValue = printPageSize === "inch2" ? 32 : 48;

    const showBothEnglishAndNepaliDateOnInvoice =
      invoiceSettings?.showBothEnglishAndNepaliDateOnInvoice ?? false;

    encoder.initialize();

    const title = capitalize(business?.name);
    const businessNameCanvas = renderTextToCanvas(title, printPageSize, "bold");
    defaultRegex?.test(title)
      ? encoder
          .align("center")
          .image(
            businessNameCanvas,
            businessNameCanvas.width,
            businessNameCanvas.height,
          )
      : encoder.bold(true).newline().align("center").line(title).bold(false);

    if (invoiceSettings?.showAddressOnInvoice && business?.address) {
      const address = business.address;
      const addressCanvas = renderTextToCanvas(address, printPageSize);
      defaultRegex?.test(address)
        ? encoder
            .align("center")
            .image(addressCanvas, addressCanvas.width, addressCanvas.height)
        : encoder.line(address).newline();
    }

    const phoneNumber = invoiceSettings?.showPhoneNumberOnInvoice
      ? business?.phoneNumber
      : "";
    const email = invoiceSettings?.showEmailOnInvoice ? business?.email : "";

    const phoneNumberOrEmail =
      phoneNumber && email ? `${phoneNumber}|${email}` : phoneNumber || email;

    if (phoneNumberOrEmail) {
      const phoneNumberOrEmailCanvas = renderTextToCanvas(
        phoneNumberOrEmail,
        printPageSize,
      );

      defaultRegex?.test(phoneNumberOrEmail)
        ? encoder
            .align("center")
            .image(
              phoneNumberOrEmailCanvas,
              phoneNumberOrEmailCanvas.width,
              phoneNumberOrEmailCanvas.height,
            )
        : encoder.line(phoneNumberOrEmail).newline();
    }

    const regNo =
      invoiceSettings?.showPanNumberOnInvoice &&
      business?.meta?.registrationDetail.number
        ? `${t("regNo")}: ${business?.meta?.registrationDetail.number}`
        : "";

    if (regNo) {
      const regNoCanvas = renderTextToCanvas(regNo, printPageSize);
      defaultRegex?.test(regNo)
        ? encoder
            .align("center")
            .image(regNoCanvas, regNoCanvas.width, regNoCanvas.height)
        : encoder.line(regNo).newline();
    }

    const invoiceNameCanvas = renderTextToCanvas(
      t(INVOICE_PDF_TYPE_TITLE[invoiceDetails?.type]),
      printPageSize,
      "bold",
    );

    defaultRegex?.test(t(INVOICE_PDF_TYPE_TITLE[invoiceDetails?.type]))
      ? encoder
          .image(
            invoiceNameCanvas,
            invoiceNameCanvas.width,
            invoiceNameCanvas.height,
          )
          .text("-".repeat(dottedLineValue))
      : encoder
          .bold(true)
          .text(t(INVOICE_PDF_TYPE_TITLE[invoiceDetails?.type]))
          .bold(false)
          .newline()
          .text("-".repeat(dottedLineValue));

    const tableHeaderTwoColumn =
      printPageSize === "inch2"
        ? [
            { width: 15, align: "left" },
            { width: 17, align: "right" },
          ]
        : [
            { width: 18, align: "left" },
            { width: 30, align: "right" },
          ];

    const invoiceNumber = `#${
      invoiceDetails?.manual_number
        ? invoiceDetails?.manual_number
        : invoiceDetails?.number
    }`;
    const invoiceNumberCanvas = renderTwoColumnSeparateCanvasRightWrap(
      t(INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type]),
      invoiceNumber,
      printPageSize,
    );

    defaultRegex?.test(
      invoiceNumber + t(INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type]),
    )
      ? encoder.image(
          invoiceNumberCanvas,
          invoiceNumberCanvas.width,
          invoiceNumberCanvas.height,
          "atkinson",
        )
      : encoder.table(
          tableHeaderTwoColumn,
          renderTwoColumnWrappedTable(
            t(INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type]),
            invoiceNumber,
            printPageSize,
          ),
        );

    const invoiceDateCanvas = renderTwoColumnSeparateCanvasRightWrap(
      t(INVOICE_TYPE_DATE[invoiceDetails?.type]),
      showBothEnglishAndNepaliDateOnInvoice
        ? adDateFormatter(new Date(invoiceDetails.date)).trim()
        : dateFormatter(new Date(invoiceDetails.date)).trim(),
      printPageSize,
    );

    defaultRegex?.test(
      t(INVOICE_TYPE_DATE[invoiceDetails?.type]) +
        `${showBothEnglishAndNepaliDateOnInvoice ? adDateFormatter(new Date(invoiceDetails.date)).trim() : dateFormatter(new Date(invoiceDetails.date)).trim()}`,
    )
      ? encoder.image(
          invoiceDateCanvas,
          invoiceDateCanvas.width,
          invoiceDateCanvas.height,
          "atkinson",
        )
      : encoder.line(
          formatTwoColumn(
            t(INVOICE_TYPE_DATE[invoiceDetails?.type]),
            showBothEnglishAndNepaliDateOnInvoice
              ? adDateFormatter(new Date(invoiceDetails.date)).trim()
              : dateFormatter(new Date(invoiceDetails.date)).trim(),
            printPageSize,
          ),
        );

    if (showBothEnglishAndNepaliDateOnInvoice) {
      const nepaliDateCanvas = renderTwoColumnSeparateCanvasRightWrap(
        t("miti"),
        nepaliDateFormatter(new Date(invoiceDetails.date)).trim(),
        printPageSize,
      );
      defaultRegex?.test(
        t("miti") + nepaliDateFormatter(new Date(invoiceDetails.date)).trim(),
      )
        ? encoder.image(
            nepaliDateCanvas,
            nepaliDateCanvas.width,
            nepaliDateCanvas.height,
            "atkinson",
          )
        : encoder.line(
            formatTwoColumn(
              t("miti"),
              nepaliDateFormatter(new Date(invoiceDetails.date)).trim(),
              printPageSize,
            ),
          );
    }

    const dueDateText = isQuotation ? `${t("validUpto")}:` : `${t("dueDate")}:`;

    const dueDateCanvas = renderTwoColumnSeparateCanvasRightWrap(
      dueDateText,
      dateFormatter(new Date(invoiceDetails.due_date)).trim(),
      printPageSize,
    );

    if (
      invoiceDetails?.type !== "payment-in" &&
      invoiceDetails?.type !== "payment-out" &&
      invoiceDetails.due_date
    ) {
      defaultRegex?.test(
        dueDateText + dateFormatter(new Date(invoiceDetails.due_date)).trim(),
      )
        ? encoder.image(
            dueDateCanvas,
            dueDateCanvas.width,
            dueDateCanvas.height,
          )
        : encoder.line(
            formatTwoColumn(
              isQuotation ? "Valid Upto:" : "Due Date:",
              dateFormatter(new Date(invoiceDetails.due_date)).trim(),
              printPageSize,
            ),
          );
    }

    // an order with no advance collected nothing, so it has no payment mode
    if (!isOrderWithoutAdvance(invoiceDetails)) {
      const paymentModeCanvas = renderTwoColumnSeparateCanvasRightWrap(
        `${t("paymentMode")}:`,
        invoiceDetails?.from_account_name,
        printPageSize,
      );
      defaultRegex?.test(t("paymentMode") + invoiceDetails?.from_account_name)
        ? encoder.image(
            paymentModeCanvas,
            paymentModeCanvas.width,
            paymentModeCanvas.height,
            "atkinson",
          )
        : encoder.table(
            tableHeaderTwoColumn,
            renderTwoColumnWrappedTable(
              "Payment Mode:",
              isPaymentCredit ? "Credit" : invoiceDetails?.from_account_name,
              printPageSize,
            ),
          );
    }
    encoder.text("-".repeat(dottedLineValue));

    const partyname =
      capitalize(invoiceDetails?.party_details.name) ||
      t(INVOICE_TYPE_TITLE_CASH[invoiceDetails?.type]);
    const partynameCanvas = renderTwoColumnSeparateCanvasRightWrap(
      t(PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type]),
      partyname,
      printPageSize,
    );
    defaultRegex?.test(
      t(PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type]) + partyname,
    )
      ? encoder.image(
          partynameCanvas,
          partynameCanvas.width,
          partynameCanvas.height,
          "atkinson",
        )
      : encoder.table(
          tableHeaderTwoColumn,
          renderTwoColumnWrappedTable(
            t(PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type]),
            partyname,
            printPageSize,
          ),
        );

    const partyAddress = invoiceDetails?.party_details?.address || "";
    if (partyAddress) {
      const partyAddressCanvas = renderTwoColumnSeparateCanvasRightWrap(
        `${t("address")}:`,
        partyAddress,
        printPageSize,
      );
      defaultRegex?.test(`${t("address")}:${partyAddress}`)
        ? encoder.image(
            partyAddressCanvas,
            partyAddressCanvas.width,
            partyAddressCanvas.height,
            "atkinson",
          )
        : encoder.table(
            tableHeaderTwoColumn,
            renderTwoColumnWrappedTable(
              "Address:",
              partyAddress,
              printPageSize,
            ),
          );
    }

    const partyPhoneNumber = `${invoiceDetails?.party_details?.phone_number || ""}`;
    if (partyPhoneNumber) {
      const partyPhoneNumberCanvas = renderTwoColumnSeparateCanvasRightWrap(
        `${t("phoneNo")}:`,
        partyPhoneNumber,
        printPageSize,
      );
      defaultRegex?.test(`${t("phoneNo")}:${partyPhoneNumber}`)
        ? encoder.image(
            partyPhoneNumberCanvas,
            partyPhoneNumberCanvas.width,
            partyPhoneNumberCanvas.height,
            "atkinson",
          )
        : encoder.line(
            formatTwoColumn("Phone No:", partyPhoneNumber, printPageSize),
          );
    }

    const panNumber = `${invoiceDetails?.party_details?.pan_number || ""}`;
    if (panNumber) {
      const panNumberCanvas = renderTwoColumnSeparateCanvasRightWrap(
        `${t("reportPanNumberTerm")}:`,
        panNumber,
        printPageSize,
      );
      defaultRegex?.test(`${t("reportPanNumberTerm")}:${panNumber}`)
        ? encoder.image(
            panNumberCanvas,
            panNumberCanvas.width,
            panNumberCanvas.height,
            "atkinson",
          )
        : encoder.line(formatTwoColumn("PAN No:", panNumber, printPageSize));
    }
    const partyStatus = getPartyStatus(invoiceDetails?.party_details.balance);
    const balanceLabel = t(BALANCE_LABEL_MAPPINGS_THERMAL[partyStatus]) + ":";
    const partyBalance = showPartyBalanceOnInvoice
      ? currencyPositionFormatter(
          Math.abs(invoiceDetails?.party_details?.balance),
        )
      : "";

    if (partyBalance) {
      const partyBalanceCanvas = renderTwoColumnSeparateCanvasRightWrap(
        balanceLabel,
        partyBalance,
        printPageSize,
      );
      defaultRegex?.test(balanceLabel + partyBalance)
        ? encoder.image(
            partyBalanceCanvas,
            partyBalanceCanvas.width,
            partyBalanceCanvas.height,
            "atkinson",
          )
        : encoder.line(
            formatTwoColumn(balanceLabel, partyBalance, printPageSize),
          );
    }
    if (
      invoiceDetails?.type === "payment-in" ||
      invoiceDetails?.type === "payment-out"
    ) {
      encoder.text("-".repeat(dottedLineValue));
    }

    const tableHeader =
      printPageSize === "inch2"
        ? [
            { width: 11, align: "left" },
            { width: 7, align: "center" },
            { width: 7, align: "center" },
            { width: 7, align: "right" },
          ]
        : [
            { width: 20, align: "left" },
            { width: 8, align: "center" },
            { width: 10, align: "center" },
            { width: 10, align: "right" },
          ];

    if (
      invoiceDetails?.items.length > 0 &&
      invoiceDetails?.type !== "payment-in" &&
      invoiceDetails?.type !== "payment-out"
    ) {
      const headerItem = {
        name: t("items"),
        qty: t("qty"),
        rate: t("rate"),
        amount: t("amount"),
      };

      const receiptHeaderCanvas = createSingleRowWithWrappingCanvas(
        headerItem,
        printPageSize,
        t,
      );
      if (
        defaultRegex?.test(t("items")) ||
        defaultRegex?.test(t("qty")) ||
        defaultRegex?.test(t("rate")) ||
        defaultRegex?.test(t("amount"))
      ) {
        encoder
          .image(
            receiptHeaderCanvas,
            receiptHeaderCanvas.width,
            receiptHeaderCanvas.height,
            "atkinson",
          )
          .text("-".repeat(dottedLineValue));
      } else {
        encoder
          .text("-".repeat(dottedLineValue))
          .bold(true)
          .table(tableHeader, [[t("items"), t("qty"), t("rate"), t("amount")]])
          .bold(false)
          .text("-".repeat(dottedLineValue));
      }

      const billingItems = invoiceDetails?.items;
      const tableHeaderFourColumn =
        printPageSize === "inch2"
          ? [
              { width: 11, align: "left" },
              { width: 7, align: "center" },
              { width: 7, align: "right" },
              { width: 7, align: "right" },
            ]
          : [
              { width: 18, align: "left" },
              { width: 10, align: "center" },
              { width: 10, align: "right" },
              { width: 10, align: "right" },
            ];

      billingItems.map((item) => {
        const {
          discountAmount,
          discountPercent,
          hasTax,
          taxAmount,
          taxLabel,
          amount: itemTotal,
        } = getSavedBillingItemTotals(item);

        const quantity = `${quantityFormatter(item.quantity)} ${invoiceSettings?.showItemUnitOnInvoice && item?.secondary_unit ? item?.secondary_unit_title : invoiceSettings?.showItemUnitOnInvoice ? item.primary_unit_title : ""}`;
        // the percent and the tax name go in the label, the amount after it:
        // "Discount(10%): 50", "Tax(VAT 13%): 57.52"
        const discountLabel = `(${numberFormatter(decimalFormatter(Number(discountPercent.toFixed(2))))}%)`;
        const discountValue =
          discountAmount > 0
            ? numberFormatter(decimalFormatter(discountAmount))
            : "";
        // an item taxed at 0% still prints its tax line, as 0
        const taxValue = hasTax
          ? numberFormatter(decimalFormatter(Number(taxAmount.toFixed(2))))
          : "";

        const modifiedItem = {
          name: item.item_name,
          qty: quantity,
          rate: `${numberFormatter(decimalFormatter(Number(item.rate)))}`,
          amount: `${numberFormatter(decimalFormatter(Number(itemTotal.toFixed(2))))}`,
          hsCode: invoiceSettings?.hideHsCodeOnInvoice ? "" : item.hs_code,
          discountLabel,
          discount: discountValue,
          // long tax rate names are cut, so
          // the tax line fits the receipt width
          taxLabel: `(${truncateText(taxLabel, PRINTED_TAX_NAME_MAX_LENGTH)})`,
          tax: taxValue,
        };

        const receiptCanvas = createSingleRowWithWrappingCanvas(
          modifiedItem,
          printPageSize,
          t,
        );

        if (
          defaultRegex?.test(item.item_name) ||
          defaultRegex?.test(item.quantity) ||
          defaultRegex?.test(item.hs_code)
        ) {
          encoder
            .image(
              receiptCanvas,
              receiptCanvas.width,
              receiptCanvas.height,
              "atkinson",
            )
            .text("-".repeat(dottedLineValue));
        } else {
          const columns = [
            modifiedItem?.name,
            " " + modifiedItem?.qty,
            " " + modifiedItem?.rate,
            " " + modifiedItem?.amount,
          ];

          const rows = renderFourColumnWrappedTable(columns, printPageSize);
          encoder.table(tableHeaderFourColumn, rows);
          encoder.font("9x17");

          const printTypePadding = printPageSize === "inch2" ? 42 : 63;

          discountAmount > 0 &&
            encoder.line(
              pad(
                `Discount${modifiedItem.discountLabel}: ${modifiedItem.discount}`,
                printTypePadding,
                "left",
              ),
            );

          hasTax &&
            encoder.line(
              pad(
                `Tax${modifiedItem.taxLabel}: ${modifiedItem.tax}`,
                printTypePadding,
                "left",
              ),
            );

          item.hs_code &&
            !invoiceSettings?.hideHsCodeOnInvoice &&
            encoder.line(
              pad(`HS Code: ${item.hs_code}`, printTypePadding, "left"),
            );

          encoder.font("12x24").text("-".repeat(dottedLineValue));
        }
      });
    }

    const printTypeWidthLeft = printPageSize === "inch2" ? 17 : 25;
    const printTypeWidthRight = printPageSize === "inch2" ? 13 : 21;

    if (
      invoiceDetails?.type === "payment-in" ||
      invoiceDetails?.type === "payment-out"
    ) {
      encoder.table(
        [
          { width: printTypeWidthLeft, marginRight: 2, align: "left" },
          { width: printTypeWidthRight, align: "right" },
        ],
        [
          [
            (encoder) =>
              encoder
                .bold()
                .text(TOTAL_AMOUNT_LABEL_MAPPINGS[invoiceDetails?.type]),
            (encoder) =>
              encoder
                .bold()
                .text(
                  currencyPositionFormatter(invoiceDetails?.total_amount ?? 0),
                ),
          ],
        ],
      );
    } else {
      const isQuotation = invoiceDetails?.type === "estimate";
      const additionalCharges =
        invoiceDetails?.details.meta.additional_charges || [];

      const roundOff = Number(invoiceDetails?.details.round_off);
      const receivedAmount = Number(invoiceDetails?.used_amount);
      const subtotal = Number(invoiceDetails?.billing_total);
      const discountAmount = Number(invoiceDetails?.details.discount_amount);
      const discountedAmount = subtotal - discountAmount;
      const discountPercent = discountAmount
        ? (discountAmount / subtotal) * 100
        : 0;
      const taxAmount =
        discountedAmount * (Number(invoiceDetails?.details.tax_percent) / 100);
      const totalAmount = Number(invoiceDetails?.total_amount);
      const amountDue = totalAmount - receivedAmount;
      const chargesList = additionalCharges?.map((charge, i) => [
        `${charge.title}:`,
        currencyPositionFormatter(charge.charge),
      ]);

      const subtotalCanvas = renderTwoColumnSeparateCanvasRightWrap(
        t("subTotal"),
        currencyPositionFormatter(subtotal),
        printPageSize,
      );
      defaultRegex?.test(t("subTotal") + currencyPositionFormatter(subtotal)) &&
        encoder.image(
          subtotalCanvas,
          subtotalCanvas.width,
          subtotalCanvas.height,
          "atkinson",
        );

      const discountCanvas = renderTwoColumnSeparateCanvasRightWrap(
        `${t("discount")}(${numberFormatter(
          decimalFormatter(Number(discountPercent.toFixed(2))),
        )}%):`,
        currencyPositionFormatter(discountAmount),
        printPageSize,
      );
      discountAmount > 0 &&
        defaultRegex?.test(
          t("discount") + currencyPositionFormatter(discountAmount),
        ) &&
        encoder.image(
          discountCanvas,
          discountCanvas.width,
          discountCanvas.height,
          "atkinson",
        );

      // the bill-level tax shows the name of the rate it was saved with, and
      // its percent when the name does not carry one; a transaction saved
      // without a name shows the percent
      const billTaxLabel = getTransactionTaxLabel(
        invoiceDetails?.details,
        `${Number(invoiceDetails?.details.tax_percent)}%`,
        PRINTED_TAX_NAME_MAX_LENGTH,
      );
      const taxCanvas = renderTwoColumnSeparateCanvasRightWrap(
        `${t("tax")}(${billTaxLabel}):`,
        currencyPositionFormatter(taxAmount),
        printPageSize,
      );
      invoiceDetails?.details.tax_percent !== null &&
        defaultRegex?.test(t("tax") + currencyPositionFormatter(taxAmount)) &&
        encoder.image(taxCanvas, taxCanvas.width, taxCanvas.height, "atkinson");

      encoder.table(
        [
          { width: printTypeWidthLeft, marginRight: 2, align: "left" },
          { width: printTypeWidthRight, align: "right" },
        ],
        [
          invoiceDetails?.billing_total > 0 &&
          !defaultRegex?.test(
            t("subTotal") + currencyPositionFormatter(subtotal),
          )
            ? ["Sub Total:", currencyPositionFormatter(subtotal)]
            : [],
          Number(invoiceDetails?.details.discount_amount) > 0 &&
          !defaultRegex?.test(
            t("discount") + currencyPositionFormatter(discountAmount),
          )
            ? [
                `Discount(${numberFormatter(
                  decimalFormatter(Number(discountPercent.toFixed(2))),
                )}%):`,
                currencyPositionFormatter(
                  invoiceDetails?.details.discount_amount,
                ),
              ]
            : [],
          invoiceDetails?.details.tax_percent !== null &&
          !defaultRegex?.test(t("tax") + currencyPositionFormatter(taxAmount))
            ? [`Tax(${billTaxLabel}):`, currencyPositionFormatter(taxAmount)]
            : [],
        ],
      );
      const tableHeaderTwoColumn =
        printPageSize === "inch2"
          ? [
              { width: 18, align: "left" },
              { width: 14, align: "right" },
            ]
          : [
              { width: 28, align: "left" },
              { width: 20, align: "right" },
            ];
      chargesList.forEach((charge) => {
        if (defaultRegex?.test(charge[0])) {
          const chargeCanvas = renderTwoColumnSeparateCanvasRightWrap(
            charge[0],
            charge[1],
            printPageSize,
          );
          encoder.image(
            chargeCanvas,
            chargeCanvas.width,
            chargeCanvas.height,
            "atkinson",
          );
        } else {
          const columns = [charge[0], " " + charge[1]];

          const rows = renderTwoColumnWrappedTableUsingTable(
            columns,
            printPageSize,
          );
          encoder.table(tableHeaderTwoColumn, rows);
        }
      });

      const roundOffCanvas = renderTwoColumnSeparateCanvasRightWrap(
        `${t("roundOff")} ${Number(roundOff) > 0 ? "(+)" : "(-)"}:`,
        currencyPositionFormatter(Math.abs(roundOff)),
        printPageSize,
      );
      const twoColumnTable = [
        { width: printTypeWidthLeft, marginRight: 2, align: "left" },
        { width: printTypeWidthRight, align: "right" },
      ];

      if (Math.abs(roundOff) > 0) {
        defaultRegex?.test(
          t("roundOff") + currencyPositionFormatter(Math.abs(roundOff)),
        )
          ? encoder.image(
              roundOffCanvas,
              roundOffCanvas.width,
              roundOffCanvas.height,
              "atkinson",
            )
          : encoder.table(twoColumnTable, [
              [
                `Round Off ${Number(roundOff) > 0 ? "(+)" : "(-)"}:`,
                currencyPositionFormatter(Math.abs(roundOff)),
              ],
            ]);
      }

      // the total is set apart from the charges above it and printed bold
      encoder.text("-".repeat(dottedLineValue));

      const displayTotalAmount =
        totalAmount > 0 ? totalAmount : Number(invoiceDetails?.total_amount);
      const totalAmountCanvas = renderTwoColumnSeparateCanvasRightWrap(
        `${t("totalAmount")}:`,
        currencyPositionFormatter(displayTotalAmount),
        printPageSize,
        "bold",
      );
      defaultRegex?.test(
        t("totalAmount") + currencyPositionFormatter(totalAmount),
      )
        ? encoder.image(
            totalAmountCanvas,
            totalAmountCanvas.width,
            totalAmountCanvas.height,
            "atkinson",
          )
        : encoder.table(twoColumnTable, [
            [
              (encoder) => encoder.bold().text("TOTAL AMOUNT:"),
              (encoder) =>
                encoder
                  .bold()
                  .text(currencyPositionFormatter(displayTotalAmount)),
            ],
          ]);

      if (!isQuotation) {
        const receivedCanvas = renderTwoColumnSeparateCanvasRightWrap(
          `${t(INVOICE_TYPE_AMOUNT[invoiceDetails?.type])} ${t("amount")}:`,
          currencyPositionFormatter(receivedAmount),
          printPageSize,
        );
        defaultRegex?.test(
          t(INVOICE_TYPE_AMOUNT[invoiceDetails?.type]) +
            currencyPositionFormatter(receivedAmount),
        )
          ? encoder.image(
              receivedCanvas,
              receivedCanvas.width,
              receivedCanvas.height,
              "atkinson",
            )
          : encoder.table(twoColumnTable, [
              [
                `${t(INVOICE_TYPE_AMOUNT[invoiceDetails?.type])} Amount:`,
                currencyPositionFormatter(receivedAmount),
              ],
            ]);
      }

      if (amountDue > 0 && !isQuotation) {
        const amountDueCanvas = renderTwoColumnSeparateCanvasRightWrap(
          `${t("amountDue")}:`,
          currencyPositionFormatter(amountDue),
          printPageSize,
        );
        defaultRegex?.test(
          t("amountDue") + currencyPositionFormatter(amountDue),
        )
          ? encoder.image(
              amountDueCanvas,
              amountDueCanvas.width,
              amountDueCanvas.height,
              "atkinson",
            )
          : encoder.table(twoColumnTable, [
              ["Amount Due:", currencyPositionFormatter(amountDue)],
            ]);
      }
    }

    const amountInWordsCanvas = renderTextToCanvas(
      `${t("amountInWords")}:`,
      printPageSize,
      "bold",
      "left",
    );

    const numberToWordCanvas = renderTextToCanvas(
      numberToWordFormatter(invoiceDetails?.total_amount ?? 0),
      printPageSize,
      "",
      "left",
    );

    defaultRegex?.test(numberToWordFormatter(invoiceDetails?.total_amount ?? 0))
      ? encoder
          .text("-".repeat(dottedLineValue))
          .image(
            amountInWordsCanvas,
            amountInWordsCanvas.width,
            amountInWordsCanvas.height,
          )
          .image(
            numberToWordCanvas,
            numberToWordCanvas.width,
            numberToWordCanvas.height,
          )
          .text("-".repeat(dottedLineValue))
      : encoder
          .text("-".repeat(dottedLineValue))
          .newline()
          .bold(true)
          .align("left")
          .text("Amount in Words:")
          .bold(false)
          .newline()
          .text(numberToWordFormatter(invoiceDetails?.total_amount ?? 0))
          .text("-".repeat(dottedLineValue));

    if (invoiceDetails?.note && invoiceSettings?.showRemarksOnInvoice) {
      const remarksTitleCanvas = renderTextToCanvas(
        `${t("remarks")}:`,
        printPageSize,
        "bold",
        "left",
      );

      const remarksCanvas = renderTextToCanvas(
        invoiceDetails?.note,
        printPageSize,
        "",
        "left",
      );

      defaultRegex?.test(invoiceDetails?.note)
        ? encoder
            .image(
              remarksTitleCanvas,
              remarksTitleCanvas.width,
              remarksTitleCanvas.height,
            )
            .image(remarksCanvas, remarksCanvas.width, remarksCanvas.height)
            .text("-".repeat(dottedLineValue))
        : encoder
            .newline()
            .bold(true)
            .align("left")
            .text("Remarks:")
            .bold(false)
            .newline()
            .text(invoiceDetails?.note)
            .text("-".repeat(dottedLineValue));
    }

    const shippingDetailLines = hasShippingDetailsSection(invoiceDetails)
      ? getShippingDetailLines(invoiceDetails)
      : null;

    if (shippingDetailLines) {
      // Same as remarks: text the printer font can't draw (e.g. Devanagari)
      // goes out as an image, anything else as plain text.
      if (defaultRegex?.test(shippingDetailLines.join(" "))) {
        const shippingTitleCanvas = renderTextToCanvas(
          `${t("shippingDetails")}:`,
          printPageSize,
          "bold",
          "left",
        );
        encoder.image(
          shippingTitleCanvas,
          shippingTitleCanvas.width,
          shippingTitleCanvas.height,
        );
        shippingDetailLines.forEach((line) => {
          const lineCanvas = renderTextToCanvas(
            line,
            printPageSize,
            "",
            "left",
          );
          encoder.image(lineCanvas, lineCanvas.width, lineCanvas.height);
        });
      } else {
        encoder
          .newline()
          .bold(true)
          .align("left")
          .text("Shipping Details:")
          .bold(false);
        shippingDetailLines.forEach((line) => {
          encoder.newline().text(line);
        });
      }
      encoder.text("-".repeat(dottedLineValue));
    }

    if (
      invoiceSettings?.termsAndConditions &&
      invoiceSettings?.showTermsAndConditionOnInvoice
    ) {
      const termsAndConditionsCanvas = renderTextToCanvas(
        invoiceSettings.termsAndConditions,
        printPageSize,
        "",
        "left",
      );
      defaultRegex.test(invoiceSettings.termsAndConditions)
        ? encoder
            .image(
              termsAndConditionsCanvas,
              termsAndConditionsCanvas.width,
              termsAndConditionsCanvas.height,
            )
            .text("-".repeat(dottedLineValue))
        : encoder
            .text(invoiceSettings.termsAndConditions)
            .text("-".repeat(dottedLineValue));
    }

    if (
      invoiceSettings?.showSignatureOnInvoice &&
      business.signature &&
      sigcanvas
    ) {
      const sigTextcanvas = renderTextToCanvas(
        t("authorizedSignature"),
        printPageSize,
        "bold",
        "right",
      );

      encoder
        .newline()
        .newline()
        .align("right")
        .image(sigcanvas, sigcanvas.width, sigcanvas.height, "atkinson");

      defaultRegex?.test(t("authorizedSignature"))
        ? encoder.image(
            sigTextcanvas,
            sigTextcanvas.width,
            sigTextcanvas.height,
          )
        : encoder
            .text(t("authorizedSignature"))
            .text("-".repeat(dottedLineValue));
    }

    encoder.newline().newline().newline().cut("full");

    // Kick the cash drawer open after the cut, but only when money actually
    // changed hands - quotations and fully unpaid (credit) invoices should not
    // pop the drawer.
    // ESC p (0x1B 0x70) = generate pulse on drawer pin 2, ~102ms on / ~96ms off
    if (!isQuotation && !isPaymentCredit) {
      encoder.raw([0x1b, 0x70, 0x30, 0x33, 0x30]);
    }

    return encoder.encode();
  }, [invoiceDetails, business, invoiceSettings, language, t, sigcanvas]);

  const printReceiptBluetooth = async () => {
    const data = generateInvoice(); // Should return Uint8Array or ArrayBuffer

    try {
      // Check if Web Serial API is supported
      if (!("serial" in navigator)) {
        toast({
          intent: "destructiveOutline",
          title: t("webSerialNotSupported"),
        });
        return;
      }

      // If no serial port is stored, prompt user to select one
      if (!device) {
        const port = await navigator.serial.requestPort();
        await port.open({ baudRate: 9600 }); // Most thermal printers use 9600
        setDevice(port);
      }

      // Get writable stream
      const writer = device.writable.getWriter();

      // Chunked write
      const chunkSize = 512;
      for (let i = 0; i < data.length; i += chunkSize) {
        const chunk = data.slice(i, i + chunkSize);
        await writer.write(chunk);
      }

      writer.releaseLock();
    } catch (err) {
      disconnectDevice();
      toast({
        intent: "destructiveOutline",
        title: t("unableToPrint"),
        description: t("checkPrinterStatusEnsurePaperIsLoaded"),
      });
    }
  };

  const printReceiptUsb = async () => {
    if (JSPM.websocket_status === WSStatus.Open) {
      const data = generateInvoice();
      if (!device) {
        toast({
          intent: "destructiveOutline",
          title: t("pleaseSelectPrinterBeforePrinting"),
        });
        return;
      }
      const cpj = new ClientPrintJob();
      cpj.clientPrinter = new InstalledPrinter(device);
      cpj.binaryPrinterCommands = data;

      try {
        await cpj.sendToClient();
      } catch (err) {
        toast({
          intent: "destructiveOutline",
          title: `Print failed: ${err}`,
        });
      }
    } else {
      toast({
        intent: "destructiveOutline",
        title: t("jSPrintManagerClientAppIsNotRunning"),
      });
    }
  };
  useEffect(() => {
    // Wait for JSPrintManager to be ready
    if (!device && invoiceSettings?.printMode === "usb") {
      JSPM.auto_reconnect = true;
      JSPM.start();

      JSPM.WS.onStatusChanged = () => {
        if (JSPM.websocket_status === WSStatus.Open) {
          toast({
            title: "Connected to JSPrintManager.",
          });
          JSPM.getPrinters().then((printers) => {
            setServices(printers);
          });
        }
      };
    }
  }, [device, setServices, invoiceSettings?.printMode]);

  useEffect(() => {
    if (isConfirmSale && invoiceDetails) {
      if (invoiceSettings?.printMode === "usb") {
        printReceiptUsb();
        if (device) {
          printerAction?.();
        }
      } else if (device) {
        printReceiptBluetooth();
        printerAction?.();
      } else {
        connectToDevice();
      }
      mixpanel.trackViewInvoiceAction({ print: true });
    }
  }, [isConfirmSale, invoiceDetails, device]);

  const isUsbPrinter = invoiceSettings?.printMode === "usb";

  return (
    <>
      {isUsbPrinter && isConfirmSale && !device && services?.length > 0 ? (
        <div>
          <Select value={device} onValueChange={setDevice}>
            <SelectTrigger
              intent="outline"
              className={cn("flex-shrink-0 h-full text-medium text-16")}
            >
              <SelectValue placeholder="Select Printer">
                {services.find((option) => option === device) ||
                  "Select a Printer"}
              </SelectValue>
            </SelectTrigger>
            <SelectContent>
              {services.map((printer) => (
                <SelectItem key={printer} value={printer}>
                  {printer}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : (
        <div className="flex gap-2">
          {isConfirmSale ? (
            <ButtonWithLoader
              onClick={() => {
                if (JSPM.websocket_status !== WSStatus.Open && isUsbPrinter) {
                  printReceiptUsb();
                  return;
                }
                setIsSaveAndPrint(true);
              }}
              disabledAndLoading={disabledAndLoading}
              type={
                JSPM.websocket_status !== WSStatus.Open && isUsbPrinter
                  ? "button"
                  : "submit"
              }
              iconStart={PrintIcon}
            >
              {t("saveAndPrint")}
            </ButtonWithLoader>
          ) : (
            <button
              className={cn(
                buttonVariants({
                  size: 2,
                  intent: "outline",
                  className: "cursor-pointer",
                }),
              )}
              disabled={isConnecting}
              onClick={() => {
                if (invoiceSettings?.printMode === "usb") {
                  printReceiptUsb();
                } else if (device) {
                  printReceiptBluetooth();
                } else {
                  connectToDevice();
                }
                mixpanel.trackViewInvoiceAction({ print: true });
              }}
            >
              <span>
                <PrintIcon />
              </span>
              {invoiceSettings?.printMode === "usb"
                ? t("printReceipt")
                : device
                  ? t("printReceipt")
                  : isConnecting || isLoading
                    ? t("connecting") + "..."
                    : t("connectToPrinter")}
            </button>
          )}

          {services?.length > 0 &&
            invoiceSettings?.printMode === "usb" &&
            !isConfirmSale && (
              <Select value={device} onValueChange={setDevice}>
                <SelectTrigger intent="outline" className={cn("flex-shrink-0")}>
                  <SelectValue placeholder={t("selectPrinter")}>
                    {services.find((option) => option === device) ||
                      t("selectAPrinter")}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {services.map((printer) => (
                    <SelectItem key={printer} value={printer}>
                      {printer}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}

          {device && invoiceSettings?.printMode !== "usb" && !isConfirmSale && (
            <button
              className={cn(
                buttonVariants({
                  size: 2,
                  intent: "dangerOutline",
                  className: "cursor-pointer",
                }),
              )}
              onClick={disconnectDevice}
            >
              {t("disconnect")}
            </button>
          )}
        </div>
      )}
    </>
  );

  function imageUrlToCanvas(url, printPageSize) {
    const maxWidth = printPageSize === "inch2" ? 150 : 200;
    const maxHeight = printPageSize === "inch2" ? 150 : 200;
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";

      img.onload = () => {
        // Calculate scaled dimensions
        let scale = Math.min(maxWidth / img.width, maxHeight / img.height, 1);
        const targetWidth = Math.floor(img.width * scale);
        const targetHeight = Math.floor(img.height * scale);

        // Pad to 8px boundaries (required for ESC/POS image command)
        const paddedWidth = padTo8(targetWidth);
        const paddedHeight = padTo8(targetHeight);

        const canvas = document.createElement("canvas");
        canvas.width = paddedWidth;
        canvas.height = paddedHeight;

        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF"; // Optional white background
        ctx.fillRect(0, 0, paddedWidth, paddedHeight);
        ctx.drawImage(img, 0, 0, targetWidth, targetHeight);

        resolve(canvas);
      };

      img.onerror = reject;
      img.src = url;
    });
  }

  function renderTwoColumnSeparateCanvasRightWrap(
    leftText,
    rightText,
    printPageSize,
    fontWeight = "normal",
  ) {
    let totalWidth = printPageSize === "inch2" ? 384 : 576;
    let font = `${fontWeight} 23px "${currentFontFamily}", sans-serif`;
    let lineHeight = 29;
    let padding = 6;
    let leftRatio = printPageSize === "inch2" ? 0.5 : 0.4;

    let leftWidth = Math.floor(totalWidth * leftRatio);
    let rightWidth = totalWidth - leftWidth;

    // Prepare common canvas context for measurement
    const measureCanvas = document.createElement("canvas");
    const measureCtx = measureCanvas.getContext("2d");
    measureCtx.font = font;

    let maxLeftWidth = leftWidth - padding * 2;
    let maxRightWidth = rightWidth - padding * 2;

    // --- Wrap left text ---
    let leftWords = leftText.split(" ");
    let leftLines = [];
    let currentLeftLine = "";

    leftWords.forEach((word) => {
      let testLine = currentLeftLine ? currentLeftLine + " " + word : word;
      if (measureCtx.measureText(testLine).width <= maxLeftWidth) {
        currentLeftLine = testLine;
      } else {
        if (currentLeftLine) leftLines.push(currentLeftLine);
        currentLeftLine = word;
      }
    });
    if (currentLeftLine) leftLines.push(currentLeftLine);

    // --- Wrap right text ---
    let rightWords = rightText.split(" ");
    let rightLines = [];
    let currentRightLine = "";

    rightWords.forEach((word) => {
      let testWordWidth = measureCtx.measureText(word).width;

      if (testWordWidth > maxRightWidth) {
        // Word too long: manually break it with hyphens
        let subWord = "";
        for (let i = 0; i < word.length; i++) {
          let testSub = subWord + word[i];
          if (measureCtx.measureText(testSub + "-").width <= maxRightWidth) {
            subWord = testSub;
          } else {
            if (subWord.length > 1) {
              rightLines.push(subWord + "-");
            } else {
              rightLines.push(subWord);
            }
            subWord = word[i];
          }
        }
        if (subWord) rightLines.push(subWord);
        currentRightLine = "";
      } else {
        let testLine = currentRightLine ? currentRightLine + " " + word : word;
        if (measureCtx.measureText(testLine).width <= maxRightWidth) {
          currentRightLine = testLine;
        } else {
          if (currentRightLine) rightLines.push(currentRightLine);
          currentRightLine = word;
        }
      }
    });
    if (currentRightLine) rightLines.push(currentRightLine);

    // Determine canvas height based on the taller column
    let numLines = Math.max(leftLines.length, rightLines.length);
    let naturalHeight = numLines * lineHeight + padding * 2;
    let adjustedHeight = Math.ceil(naturalHeight / 8) * 8;

    // --- Draw left canvas ---
    let leftCanvas = document.createElement("canvas");
    leftCanvas.width = leftWidth;
    leftCanvas.height = adjustedHeight;
    let leftCtx = leftCanvas.getContext("2d");
    leftCtx.font = font;
    leftCtx.fillStyle = "black";
    leftCtx.textAlign = "left";
    leftCtx.textBaseline = "top";

    leftLines.forEach((line, i) => {
      leftCtx.fillText(line, padding, padding + i * lineHeight);
    });

    // --- Draw right canvas ---
    let rightCanvas = document.createElement("canvas");
    rightCanvas.width = rightWidth;
    rightCanvas.height = adjustedHeight;
    let rightCtx = rightCanvas.getContext("2d");
    rightCtx.font = font;
    rightCtx.fillStyle = "black";
    rightCtx.textAlign = "right";
    rightCtx.textBaseline = "top";

    rightLines.forEach((line, i) => {
      rightCtx.fillText(line, rightWidth - padding, padding + i * lineHeight);
    });

    // --- Merge into final canvas ---
    let finalCanvas = document.createElement("canvas");
    finalCanvas.width = Math.ceil(totalWidth / 8) * 8;
    finalCanvas.height = adjustedHeight;
    let finalCtx = finalCanvas.getContext("2d");

    finalCtx.fillStyle = "white";
    finalCtx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);

    finalCtx.drawImage(leftCanvas, 0, 0);
    finalCtx.drawImage(rightCanvas, leftWidth, 0);

    // Return image data for encoder or Web Serial
    const imageData = finalCtx.getImageData(
      0,
      0,
      finalCanvas.width,
      finalCanvas.height,
    );
    return imageData;
  }

  function padTo8(width) {
    return width + ((8 - (width % 8)) % 8);
  }

  // Word wrap function — wraps long text into multiple lines (by characters)
  function wrapText(text, width) {
    const lines = [];
    let current = "";

    for (let char of text) {
      if (current.length + 1 > width) {
        lines.push(current);
        current = "";
      }
      current += char;
    }
    if (current) lines.push(current);
    return lines;
  }

  function pad(text, width, align = "left") {
    if (text.length > width) text = text.slice(0, width);

    if (align === "right") return text.padStart(width);
    if (align === "center") {
      const pad = width - text.length;
      const left = Math.floor(pad / 2);
      const right = pad - left;
      return " ".repeat(left) + text + " ".repeat(right);
    }
    return text.padEnd(width);
  }

  function createSingleRowWithWrappingCanvas(item, printPageSize, t) {
    const canvasWidth = printPageSize === "inch2" ? 384 : 576;
    const normalFontSize = 22;
    const smallFontSize = 18;
    const lineHeight = printPageSize === "inch2" ? 32 : 29;
    const smallLineHeight = 28;

    const columnSettings =
      printPageSize === "inch2"
        ? [
            { width: 140, align: "left" }, // Item name + extra info
            { width: 77, align: "center" }, // Qty
            { width: 77, align: "center" }, // Rate
            { width: 90, align: "right" }, // Amount
          ]
        : [
            { width: 226, align: "left" }, // Item name + extra info
            { width: 110, align: "center" }, // Qty
            { width: 110, align: "center" }, // Rate
            { width: 130, align: "right" }, // Amount
          ];

    const ctxTemp = document.createElement("canvas").getContext("2d");
    ctxTemp.font = `normal ${normalFontSize}px "${currentFontFamily}", sans-serif`;

    function wrapText(text, maxWidth) {
      const lines = [];
      let currentLine = "";

      const words = text.split(" ");
      for (let word of words) {
        // Check if word itself is too long to fit
        if (ctxTemp.measureText(word).width > maxWidth) {
          // Break the word into characters and build lines manually
          let subWord = "";
          for (let char of word) {
            const testLine = subWord + char;
            if (ctxTemp.measureText(testLine).width <= maxWidth) {
              subWord = testLine;
            } else {
              if (subWord) lines.push(subWord);
              subWord = char;
            }
          }
          if (subWord) lines.push(subWord);
        } else {
          const testLine = currentLine ? currentLine + " " + word : word;
          if (ctxTemp.measureText(testLine).width <= maxWidth) {
            currentLine = testLine;
          } else {
            if (currentLine) lines.push(currentLine);
            currentLine = word;
          }
        }
      }

      if (currentLine) lines.push(currentLine);
      return lines;
    }

    const leftLines = wrapText(item.name, columnSettings[0].width);

    // 2️⃣ Add extra info only if present
    const extraLines = [];
    if (item.discount)
      extraLines.push(
        t("discount") + item.discountLabel + ": " + item.discount,
      );
    if (item.tax) extraLines.push(t("tax") + item.taxLabel + ": " + item.tax);
    if (item.hsCode) extraLines.push(t("hsCode") + ": " + item.hsCode);

    // 3️⃣ Prepare other columns
    const columns = [
      leftLines,
      wrapText(String(item.qty), columnSettings[1].width),
      wrapText(String(item.rate), columnSettings[2].width),
      wrapText(String(item.amount), columnSettings[3].width),
    ];

    const totalLines = Math.max(
      leftLines.length + extraLines.length,
      columns[1].length,
      columns[2].length,
      columns[3].length,
    );

    // 4️⃣ Estimate canvas height
    let estimatedHeight =
      lineHeight * leftLines.length + smallLineHeight * extraLines.length;
    estimatedHeight = Math.max(estimatedHeight, lineHeight * totalLines);
    estimatedHeight = Math.ceil(estimatedHeight / 8) * 8; // multiple of 8

    // 5️⃣ Create canvas
    const canvas = document.createElement("canvas");
    canvas.width = canvasWidth;
    canvas.height = estimatedHeight;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "black";
    ctx.textBaseline = "top";

    let y = 8;

    // 6️⃣ Drawing loop
    for (let lineIndex = 0; lineIndex < totalLines; lineIndex++) {
      let currentX = 0;

      for (let i = 0; i < 4; i++) {
        const { width, align } = columnSettings[i];
        let text = "";

        if (i === 0) {
          // Left Column (Item name + extra)
          if (lineIndex < leftLines.length) {
            text = leftLines[lineIndex];
            ctx.font = `normal ${normalFontSize}px "${currentFontFamily}", sans-serif`;
          } else if (lineIndex - leftLines.length < extraLines.length) {
            text = extraLines[lineIndex - leftLines.length];
            ctx.font = `normal ${smallFontSize}px "${currentFontFamily}", sans-serif`;
          } else {
            text = "";
          }
        } else {
          text = columns[i][lineIndex] || "";
          ctx.font = `normal ${normalFontSize}px "${currentFontFamily}", sans-serif`;
        }

        ctx.save();
        ctx.textAlign =
          align === "center" ? "center" : align === "right" ? "right" : "left";
        const offsetX =
          align === "center" ? width / 2 : align === "right" ? width : 0;
        ctx.fillText(text, currentX + offsetX, y);
        ctx.restore();

        currentX += width;
      }

      if (lineIndex < leftLines.length) {
        y += lineHeight;
      } else {
        y += smallLineHeight;
      }
    }

    const imageData = ctx.getImageData(0, 0, canvasWidth, canvas.height - 8);

    return imageData;
  }

  function renderTextToCanvas(
    text,
    printPageSize,
    bold = "",
    align = "center",
  ) {
    const canvasWidth = printPageSize === "inch2" ? 384 : 576;
    const fontSize = 23;
    const lineHeight = fontSize + 7;
    const charWidth = printPageSize === "inch2" ? 32 : 48;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context not available");

    const fontStyle =
      bold === "bold"
        ? `bold ${fontSize}px "${currentFontFamily}", sans-serif`
        : `${fontSize}px "${currentFontFamily}", sans-serif`;

    ctx.font = fontStyle;

    // Wrap the text using wrapText function
    const lines = wrapText(text, charWidth);

    // Set canvas size
    canvas.width = padTo8(canvasWidth);
    canvas.height = padTo8(lines.length * lineHeight);

    const newCtx = canvas.getContext("2d");
    if (!newCtx) throw new Error("Context missing after resize");

    newCtx.font = fontStyle;
    newCtx.fillStyle = "black";

    lines.forEach((line, i) => {
      let x = 0;

      if (align === "center") {
        const textWidth = newCtx.measureText(line).width;
        x = (canvas.width - textWidth) / 2;
      } else if (align === "right") {
        const textWidth = newCtx.measureText(line).width;
        x = canvas.width - textWidth - 10;
      } else {
        x = 10; // left align
      }

      const y = (i + 1) * lineHeight - 6;
      newCtx.fillText(line, x, y);
    });

    const imageData = newCtx.getImageData(0, 0, canvas.width, canvas.height);
    return imageData;
  }

  function formatTwoColumn(left, right, printPageSize) {
    const totalWidth = printPageSize === "inch2" ? 32 : 48;
    const leftWidth = printPageSize === "inch2" ? 15 : 18;
    const rightWidth = totalWidth - leftWidth;

    const leftLines = wrapText(left, leftWidth);
    const rightLines = wrapText(right, rightWidth);
    const lineCount = Math.max(leftLines.length, rightLines.length);

    const result = [];

    for (let i = 0; i < lineCount; i++) {
      const leftPart = (leftLines[i] || "").padEnd(leftWidth, " ");
      const rightPart = (rightLines[i] || "").padStart(rightWidth, " ");
      result.push(leftPart + rightPart);
    }
    return result.join("\n");
  }

  function renderTwoColumnWrappedTable(left, right, printPageSize) {
    const leftWidth = printPageSize === "inch2" ? 15 : 18;
    const rightWidth = printPageSize === "inch2" ? 17 : 30;
    const leftLines = wrapText(String(left ?? ""), leftWidth);
    const rightLines = wrapText(String(right ?? ""), rightWidth);
    const maxLines = Math.max(leftLines.length, rightLines.length);

    const rows = [];

    for (let i = 0; i < maxLines; i++) {
      rows.push([leftLines[i] || "", rightLines[i] || ""]);
    }

    return rows;
  }
  function renderFourColumnWrappedTable(columns, printPageSize) {
    const colWidths =
      printPageSize === "inch2" ? [11, 7, 7, 7] : [20, 8, 10, 10]; // Adjust based on printer width

    const wrappedCols = columns.map((text, i) =>
      wrapText(String(text ?? ""), colWidths[i]),
    );

    const maxLines = Math.max(...wrappedCols.map((col) => col.length));
    const rows = [];

    for (let i = 0; i < maxLines; i++) {
      const row = wrappedCols.map((col, j) => col[i] || "");
      rows.push(row);
    }

    return rows;
  }

  function renderTwoColumnWrappedTableUsingTable(columns, printPageSize) {
    // columns: [leftText, rightText]
    // printPageSize can be "inch2" (small printers) or others

    const colWidths = printPageSize === "inch2" ? [24, 14] : [32, 16]; // Adjusted widths for 2 columns

    const wrappedCols = columns.map((text, i) =>
      wrapText(String(text ?? ""), colWidths[i]),
    );

    const maxLines = Math.max(...wrappedCols.map((col) => col.length));
    const rows = [];

    for (let i = 0; i < maxLines; i++) {
      const row = wrappedCols.map((col) => col[i] || "");
      rows.push(row); // Each row: [leftLine, rightLine]
    }

    return rows;
  }
}
