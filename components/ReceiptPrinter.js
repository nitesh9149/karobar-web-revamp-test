import { useCallback, useEffect, useState } from "react";
import ReceiptPrinterEncoder from "@point-of-sale/receipt-printer-encoder";
import { PrintIcon } from "./icons";
import { capitalize, cn } from "@/utils";
import { buttonVariants } from "./ui/button";
import mixpanel from "@/lib/mixpanel";
import { useToast } from "@/hooks/use-toast";
import {
  BALANCE_LABEL_MAPPINGS_THERMAL,
  INVOICE_PDF_TYPE_TITLE,
  INVOICE_TYPE_NUMBER_PRINT,
  PARTY_NAME_LABEL_MAPPINGS,
  TOTAL_AMOUNT_LABEL_MAPPINGS,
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
import { useBluetooth } from "@/context/bluetooth-context";
import Script from "next/script";
import {
  ClientPrintJob,
  ClientPrintJobGroup,
  FileSourceType,
  InstalledPrinter,
  JSPrintManager as JSPM,
  PrintFile,
  WSStatus,
} from "jsprintmanager";

export default function ThermalPrinterButton({
  isLoading,
  business,
  invoiceSettings,
  invoiceDetails,
}) {
  const { device, setDevice, services, setServices } = useBluetooth();
  const [isConnecting, setIsConnecting] = useState(false);

  const { toast } = useToast();

  const thermalPrinterServices = ["000018f0-0000-1000-8000-00805f9b34fb"];
  const printPageSize = invoiceSettings?.printPageSize || "inch2";

  const connectToDevice = async () => {
    try {
      setIsConnecting(true);

      const btDevice = await navigator.bluetooth.requestDevice({
        optionalServices: ["generic_access", ...thermalPrinterServices],
        filters: [
          { services: thermalPrinterServices }, // Ensure this matches the printer's advertised services
        ],
      });

      const server = await btDevice.gatt?.connect();
      const btServices = await server.getPrimaryServices();

      const serviceData = [];
      for (const service of btServices) {
        try {
          const characteristics = await service.getCharacteristics();
          serviceData.push({
            uuid: service.uuid,
            characteristics: characteristics.map((char) => ({
              uuid: char.uuid,
              writable:
                char.properties.write || char.properties.writeWithoutResponse,
            })),
          });
        } catch (err) {
          toast({
            intent: "destructiveOutline",
            title: "Error reading characteristics",
          });
        }
      }
      toast({
        title: `Connected to ${btDevice.name || "Unknown"}`,
      });

      setDevice(btDevice);
      setServices(serviceData);
    } catch (err) {
      toast({
        intent: "destructiveOutline",
        title: `Failed to connect: ${err.message || err}`,
      });
    } finally {
      setIsConnecting(false);
    }
  };
  const connectToUsbPrinter = async () => {
    try {
      const device = await navigator.usb.requestDevice({ filters: [] });
      await device.open();
      await device.selectConfiguration(1);
      await device.claimInterface(0);
      await device.transferOut(
        1,
        new TextEncoder().encode("\x1B\x40Hello World!"),
      );
    } catch (err) {
      console.error("❌ Serial connection failed:", err.message);
    }
  };

  const disconnectDevice = () => {
    if (device?.gatt?.connected) {
      device.gatt.disconnect();
      setDevice(null);
      setServices([]);
    }
  };

  const dateFormatter = useDateFormatter();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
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
  let sigcanvas = null;
  imageUrlToCanvas(business.signature)
    .then((canvas) => {
      sigcanvas = canvas;
    })
    .catch((err) => {
      console.error("Failed to load image:", err);
    });

  const generateInvoice = useCallback(async () => {
    const encoder = new ReceiptPrinterEncoder({
      printerModel: printPageSize === "inch2" ? "pos-5890" : "pos-8360",
      language: "esc-pos",
    });

    const cpj2 = new ClientPrintJob();
    cpj2.clientPrinter = new InstalledPrinter("WP-80C");

    const devanagariRegex = /[\u0900-\u097F]/;

    const dottedLineValue = printPageSize === "inch2" ? 32 : 48;

    encoder.initialize();

    const title = capitalize(business?.name);
    const businessNameCanvas = renderTextToCanvas(title, printPageSize, "bold");
    const cpj1 = new ClientPrintJob();
    cpj1.clientPrinter = new InstalledPrinter("WP-80C");

    if (devanagariRegex.test(title)) {
      const imageBlob = await canvasToBlob(businessNameCanvas);
      const imageFile = new PrintFile(
        imageBlob,
        FileSourceType.BLOB,
        "businessname.png",
        1,
      );
      imageFile.printAsImage = true;
      cpj1.files.push(imageFile);
    } else {
      cpj1.printerCommands = uint8ArrayToString(
        encoder
          .newline()
          .bold(true)
          .align("center")
          .newline()
          .text(title)
          .newline()
          .bold(false)
          .encode(),
      );
    }
    // devanagariRegex.test(title)
    //   ? async () => {
    //       const imageBlob = await canvasToBlob(businessNameCanvas);
    //       const imageFile = new PrintFile(
    //         imageBlob,
    //         FileSourceType.BLOB,
    //         "businessname.png",
    //         1
    //       );
    //       imageFile.printAsImage = true;
    //       cpj1.files.push(imageFile);
    //     }
    //   : () => {
    //       console.log(
    //         "command",
    //         uint8ArrayToString(
    //           encoder
    //             .newline()
    //             .bold(true)
    //             .align("center")
    //             .newline()
    //             .text(title)
    //             .newline()
    //             .bold(false)
    //             .encode()
    //         )
    //       );
    //       cpj1.printerCommands = uint8ArrayToString(
    //         encoder
    //           .newline()
    //           .bold(true)
    //           .align("center")
    //           .newline()
    //           .text(title)
    //           .newline()
    //           .bold(false)
    //           .encode()
    //       );
    //     };

    if (invoiceSettings?.showAddressOnInvoice && business?.address) {
      const address = business.address;
      const addressCanvas = renderTextToCanvas(address, printPageSize);
      const cpj2 = new ClientPrintJob();
      cpj2.clientPrinter = new InstalledPrinter("WP-80C");
      devanagariRegex.test(address)
        ? async () => {
            const imageBlob = await canvasToBlob(addressCanvas);
            const imageFile = new PrintFile(
              imageBlob,
              FileSourceType.BLOB,
              "address.png",
              1,
            );
            imageFile.printAsImage = true;
            cpj2.files.push(imageFile);
          }
        : () => {
            cpj2.printerCommands = uint8ArrayToString(
              encoder.line(address).newline().encode(),
            );
          };
    }

    const phoneNumber = invoiceSettings?.showPhoneNumberOnInvoice
      ? business?.phoneNumber
      : "";
    const email = invoiceSettings?.showEmailOnInvoice ? business?.email : "";

    const phoneNumberOrEmail =
      phoneNumber && email ? `${phoneNumber}|${email}` : phoneNumber || email;
    const cpj3 = new ClientPrintJob();
    cpj3.clientPrinter = new InstalledPrinter("WP-80C");

    if (phoneNumberOrEmail) {
      const phoneNumberOrEmailCanvas = renderTextToCanvas(
        phoneNumberOrEmail,
        printPageSize,
      );

      devanagariRegex.test(phoneNumberOrEmail)
        ? async () => {
            const imageBlob = await canvasToBlob(phoneNumberOrEmailCanvas);
            const imageFile = new PrintFile(
              imageBlob,
              FileSourceType.BLOB,
              "phonenumber.png",
              1,
            );
            imageFile.printAsImage = true;
            cpj3.files.push(imageFile);
          }
        : () => {
            cpj3.printerCommands = uint8ArrayToString(
              encoder.line(phoneNumberOrEmail).newline().encode(),
            );
          };
    }

    // const regNo = invoiceSettings?.showPanNumberOnInvoice
    //   ? `Reg No: ${business?.meta?.registrationDetail.number}`
    //   : "";

    // if (regNo) {
    //   const regNoCanvas = renderTextToCanvas(regNo, printPageSize);
    //   devanagariRegex.test(regNo)
    //     ? encoder
    //         .align("center")
    //         .image(regNoCanvas, regNoCanvas.width, regNoCanvas.height)
    //     : encoder.line(regNo).newline();
    // }

    const cpj4 = new ClientPrintJob();
    cpj4.clientPrinter = new InstalledPrinter("WP-80C");
    cpj4.printerCommands = uint8ArrayToString(
      encoder
        .bold(true)
        .text(INVOICE_PDF_TYPE_TITLE[invoiceDetails?.type])
        .bold(false)
        .newline()
        .text("-".repeat(dottedLineValue))
        .encode(),
    );

    const invoiceNumber = `#${
      invoiceDetails?.manual_number
        ? invoiceDetails?.manual_number
        : invoiceDetails?.number
    }`;
    const invoiceNumberCanvas = renderTwoColumnSeparateCanvasRightWrap(
      INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type],
      invoiceNumber,
      printPageSize,
    );

    const cpj5 = new ClientPrintJob();
    cpj5.clientPrinter = new InstalledPrinter("WP-80C");

    devanagariRegex.test(invoiceNumber)
      ? async () => {
          const imageBlob = await canvasToBlob(invoiceNumberCanvas);
          const imageFile = new PrintFile(
            imageBlob,
            FileSourceType.BLOB,
            "invoicenumber.png",
            1,
          );
          imageFile.printAsImage = true;
          cpj5.files.push(imageFile);
        }
      : () => {
          cpj5.printerCommands = uint8ArrayToString(
            encoder
              .line(
                formatTwoColumn(
                  INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type],
                  invoiceNumber,
                  printPageSize,
                ),
              )
              .encode(),
          );
        };

    const cpj6 = new ClientPrintJob();
    cpj6.clientPrinter = new InstalledPrinter("WP-80C");
    cpj6.printerCommands = uint8ArrayToString(
      encoder
        .line(
          formatTwoColumn(
            INVOICE_TYPE_DATE[invoiceDetails?.type],
            dateFormatter(new Date(invoiceDetails.date)).trim(),
            printPageSize,
          ),
        )
        .line(
          formatTwoColumn(
            isQuotation ? "Valid Upto:" : "Due Date:",
            dateFormatter(new Date(invoiceDetails.due_date)).trim(),
            printPageSize,
          ),
        )
        .line(
          formatTwoColumn(
            "Payment Mode:",
            isPaymentCredit ? "Credit" : invoiceDetails?.from_account_name,
            printPageSize,
          ),
        )
        .text("-".repeat(dottedLineValue))
        .encode(),
    );
    const partyname =
      capitalize(invoiceDetails?.party_details.name) ||
      INVOICE_TYPE_TITLE_CASH[invoiceDetails?.type];
    const partynameCanvas = renderTwoColumnSeparateCanvasRightWrap(
      PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type],
      partyname,
      printPageSize,
    );
    const cpj7 = new ClientPrintJob();
    cpj7.clientPrinter = new InstalledPrinter("WP-80C");
    devanagariRegex.test(partyname)
      ? async () => {
          const imageBlob = await canvasToBlob(partynameCanvas);
          const imageFile = new PrintFile(
            imageBlob,
            FileSourceType.BLOB,
            "partyname.png",
            1,
          );
          imageFile.printAsImage = true;
          cpj7.files.push(imageFile);
        }
      : () => {
          cpj7.printerCommands = uint8ArrayToString(
            encoder
              .line(
                formatTwoColumn(
                  PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type],
                  partyname,
                  printPageSize,
                ),
              )
              .encode(),
          );
        };
    // const partyAddress = invoiceDetails?.party_details?.address || "";
    // if (partyAddress) {
    //   const partyAddressCanvas = renderTwoColumnSeparateCanvasRightWrap(
    //     "Address:",
    //     partyAddress,
    //     printPageSize
    //   );
    //   devanagariRegex.test(partyAddress)
    //     ? encoder.image(
    //         partyAddressCanvas,
    //         partyAddressCanvas.width,
    //         partyAddressCanvas.height,
    //         "atkinson"
    //       )
    //     : encoder.line(
    //         formatTwoColumn("Address:", partyAddress, printPageSize)
    //       );
    // }

    // const partyPhoneNumber = `${invoiceDetails?.party_details?.phone_number || ""}`;
    // if (partyPhoneNumber) {
    //   const partyPhoneNumberCanvas = renderTwoColumnSeparateCanvasRightWrap(
    //     "Phone No:",
    //     partyPhoneNumber,
    //     printPageSize
    //   );
    //   devanagariRegex.test(partyPhoneNumber)
    //     ? encoder.image(
    //         partyPhoneNumberCanvas,
    //         partyPhoneNumberCanvas.width,
    //         partyPhoneNumberCanvas.height,
    //         "atkinson"
    //       )
    //     : encoder.line(
    //         formatTwoColumn("Phone No:", partyPhoneNumber, printPageSize)
    //       );
    // }

    // const panNumber = `${invoiceDetails?.party_details?.pan_number || ""}`;
    // if (panNumber) {
    //   const panNumberCanvas = renderTwoColumnSeparateCanvasRightWrap(
    //     "PAN No:",
    //     panNumber,
    //     printPageSize
    //   );
    //   devanagariRegex.test(panNumber)
    //     ? encoder.image(
    //         panNumberCanvas,
    //         panNumberCanvas.width,
    //         panNumberCanvas.height,
    //         "atkinson"
    //       )
    //     : encoder.line(formatTwoColumn("PAN No:", panNumber, printPageSize));
    // }
    // const partyStatus = getPartyStatus(invoiceDetails?.party_details.balance);
    // const balanceLabel = BALANCE_LABEL_MAPPINGS_THERMAL[partyStatus] + ":";
    // const partyBalance = showPartyBalanceOnInvoice
    //   ? currencyPositionFormatter(
    //       Math.abs(invoiceDetails?.party_details?.balance)
    //     )
    //   : "";

    // if (partyBalance) {
    //   const partyBalanceCanvas = renderTwoColumnSeparateCanvasRightWrap(
    //     balanceLabel,
    //     panNumber,
    //     printPageSize
    //   );
    //   devanagariRegex.test(partyBalance)
    //     ? encoder.image(
    //         partyBalanceCanvas,
    //         partyBalanceCanvas.width,
    //         partyBalanceCanvas.height,
    //         "atkinson"
    //       )
    //     : encoder.line(
    //         formatTwoColumn(balanceLabel, partyBalance, printPageSize)
    //       );
    // }

    // const tableHeader =
    //   printPageSize === "inch2"
    //     ? [
    //         { width: 14, align: "left" },
    //         { width: 6, align: "center" },
    //         { width: 6, align: "center" },
    //         { width: 6, align: "right" },
    //       ]
    //     : [
    //         { width: 20, align: "left" },
    //         { width: 8, align: "center" },
    //         { width: 10, align: "center" },
    //         { width: 10, align: "right" },
    //       ];

    // if (
    //   invoiceDetails?.items.length > 0 &&
    //   invoiceDetails?.type !== "payment-in" &&
    //   invoiceDetails?.type !== "payment-out"
    // ) {
    //   encoder
    //     .text("-".repeat(dottedLineValue))
    //     .bold(true)
    //     .table(tableHeader, [["Item", "Qty", "Rate", "Amount"]])
    //     .bold(false)
    //     .text("-".repeat(dottedLineValue));

    //   const billingItems = invoiceDetails?.items;

    //   billingItems.map((item) => {
    //     const normalAmount = Number(item.quantity) * Number(item.rate);
    //     const discountAmount = Number(item.discount_amount);
    //     const discountPercent = discountAmount
    //       ? (discountAmount / normalAmount) * 100
    //       : 0;
    //     const discountedAmount = normalAmount - discountAmount;
    //     const taxAmount = (discountedAmount * Number(item.tax_percent)) / 100;
    //     const itemTotal = normalAmount - discountAmount + taxAmount;

    //     const quantity = `${Number(item.quantity)} ${invoiceSettings?.showItemUnitOnInvoice && item?.secondary_unit ? item?.secondary_unit_title : invoiceSettings?.showItemUnitOnInvoice ? item.primary_unit_title : ""}`;
    //     const discountDisplay =
    //       discountAmount > 0 ? `${discountAmount}(${discountPercent}%)` : "";

    //     const modifiedItem = {
    //       name: item.item_name,
    //       qty: quantity,
    //       rate: `${Number(item.rate)}`,
    //       amount: `${Number(itemTotal.toFixed(2))}`,
    //       hsCode: item.hs_code,
    //       discount: discountDisplay,
    //     };

    //     const receiptCanvas = createSingleRowWithWrappingCanvas(
    //       modifiedItem,
    //       printPageSize
    //     );

    //     if (
    //       devanagariRegex.test(item.item_name) ||
    //       devanagariRegex.test(item.quantity) ||
    //       devanagariRegex.test(item.hs_code)
    //     ) {
    //       encoder
    //         .image(
    //           receiptCanvas,
    //           receiptCanvas.width,
    //           receiptCanvas.height,
    //           "threshold"
    //         )
    //         .text("-".repeat(dottedLineValue));
    //     } else {
    //       const lines = renderItemLine(modifiedItem, printPageSize);
    //       for (const line of lines) {
    //         encoder.line(line); // use encoder.line for each
    //       }
    //       encoder.font("9x17");

    //       const printTypePadding = printPageSize === "inch2" ? 42 : 63;

    //       discountedAmount > 0 &&
    //         encoder.line(
    //           pad(`Discount: ${discountDisplay}`, printTypePadding, "left")
    //         );

    //       item.hs_code &&
    //         encoder.line(
    //           pad(`HS Code: ${item.hs_code}`, printTypePadding, "left")
    //         );

    //       encoder.font("12x24").text("-".repeat(dottedLineValue));
    //     }
    //   });
    // }

    // const printTypeWidthLeft = printPageSize === "inch2" ? 17 : 25;
    // const printTypeWidthRight = printPageSize === "inch2" ? 13 : 21;

    // if (
    //   invoiceDetails?.type === "payment-in" ||
    //   invoiceDetails?.type === "payment-out"
    // ) {
    //   encoder.table(
    //     [
    //       { width: printTypeWidthLeft, marginRight: 2, align: "left" },
    //       { width: printTypeWidthRight, align: "right" },
    //     ],
    //     [
    //       [
    //         (encoder) =>
    //           encoder
    //             .bold()
    //             .text(TOTAL_AMOUNT_LABEL_MAPPINGS[invoiceDetails?.type]),
    //         (encoder) =>
    //           encoder
    //             .bold()
    //             .text(
    //               currencyPositionFormatter(invoiceDetails?.total_amount ?? 0)
    //             ),
    //       ],
    //     ]
    //   );
    // } else {
    //   const isQuotation = invoiceDetails?.type === "estimate";
    //   const additionalCharges =
    //     invoiceDetails?.details.meta.additional_charges || [];

    //   const roundOff = Number(invoiceDetails?.details.round_off);
    //   const receivedAmount = Number(invoiceDetails?.used_amount);
    //   const subtotal = Number(invoiceDetails?.billing_total);
    //   const discountAmount = Number(invoiceDetails?.details.discount_amount);
    //   const discountedAmount = subtotal - discountAmount;
    //   const discountPercent = discountAmount
    //     ? (discountAmount / subtotal) * 100
    //     : 0;
    //   const taxAmount =
    //     discountedAmount * (Number(invoiceDetails?.details.tax_percent) / 100);
    //   const totalAmount = Number(invoiceDetails?.total_amount);
    //   const amountDue = totalAmount - receivedAmount;
    //   encoder.table(
    //     [
    //       { width: printTypeWidthLeft, marginRight: 2, align: "left" },
    //       { width: printTypeWidthRight, align: "right" },
    //     ],
    //     [
    //       invoiceDetails?.billing_total > 0
    //         ? ["Subtotal:", currencyPositionFormatter(subtotal)]
    //         : [],
    //       Number(invoiceDetails?.details.discount_amount) > 0
    //         ? [
    //             `Discount (${Number(discountPercent.toFixed(2))}%):`,
    //             currencyPositionFormatter(
    //               invoiceDetails?.details.discount_amount
    //             ),
    //           ]
    //         : [],
    //       invoiceDetails?.details.tax_percent !== null
    //         ? [
    //             `Tax (${Number(invoiceDetails?.details.tax_percent)}%):`,
    //             currencyPositionFormatter(taxAmount),
    //           ]
    //         : [],
    //       additionalCharges?.map((charge, i) => [
    //         `${charge.title}:`,
    //         currencyPositionFormatter(charge.charge),
    //       ]),
    //       Math.abs(roundOff) > 0
    //         ? [
    //             `Round Off ${Number(roundOff) > 0 ? "(+)" : "(-)"}:`,
    //             currencyPositionFormatter(Math.abs(roundOff)),
    //           ]
    //         : [],
    //       [
    //         "Total Amount:",
    //         currencyPositionFormatter(
    //           totalAmount > 0
    //             ? totalAmount
    //             : Number(invoiceDetails?.total_amount)
    //         ),
    //       ],
    //       !isQuotation
    //         ? [
    //             `${INVOICE_TYPE_AMOUNT[invoiceDetails?.type]} Amount:`,
    //             currencyPositionFormatter(receivedAmount),
    //           ]
    //         : [],
    //       amountDue > 0 && !isQuotation
    //         ? [
    //             (encoder) => encoder.bold().text("Amount Due"),
    //             (encoder) =>
    //               encoder.bold().text(currencyPositionFormatter(amountDue)),
    //           ]
    //         : [],
    //     ]
    //   );
    // }

    // encoder
    //   .text("-".repeat(dottedLineValue))
    //   .newline()
    //   .bold(true)
    //   .align("left")
    //   .text("Amount in Words:")
    //   .bold(false)
    //   .newline()
    //   .text(numberToWordFormatter(invoiceDetails?.total_amount ?? 0))
    //   .text("-".repeat(dottedLineValue));

    // if (
    //   invoiceSettings?.termsAndConditions &&
    //   invoiceSettings?.showTermsAndConditionOnInvoice
    // ) {
    //   encoder
    //     .text(invoiceSettings.termsAndConditions)
    //     .text("-".repeat(dottedLineValue));
    // }

    // if (invoiceSettings?.showSignatureOnInvoice && business.signature) {
    //   encoder
    //     .newline()
    //     .newline()
    //     .align("right")
    //     .image(sigcanvas, sigcanvas.width, sigcanvas.height, "atkinson")
    //     .align("right")
    //     .text("Authorized Signature");
    // }

    encoder.newline().newline().newline();
    return [cpj1, cpj2, cpj3, cpj4, cpj5, cpj6, cpj7];
  }, [invoiceDetails, business, invoiceSettings]);

  const generateInvoiceUsb = useCallback(() => {
    const encodedAndCanvasArray = [];
    const encoder = new ReceiptPrinterEncoder({
      printerModel: printPageSize === "inch2" ? "pos-5890" : "pos-8360",
      language: "esc-pos",
    });

    const cpj = new ClientPrintJob();
    const cpj2 = new ClientPrintJob();
    cpj.clientPrinter = new InstalledPrinter("WP-80C");
    cpj2.clientPrinter = new InstalledPrinter("WP-80C");

    const devanagariRegex = /[\u0900-\u097F]/;

    const dottedLineValue = printPageSize === "inch2" ? 32 : 48;

    encoder.initialize();

    const title = capitalize(business?.name);
    const businessNameCanvas = renderTextToCanvas(title, printPageSize, "bold");
    devanagariRegex.test(title)
      ? encodedAndCanvasArray.push(businessNameCanvas)
      : encodedAndCanvasArray.push(
          encoder
            .newline()
            .bold(true)
            .align("center")
            .newline()
            .text(title)
            .newline()
            .bold(false),
        );

    if (invoiceSettings?.showAddressOnInvoice && business?.address) {
      const address = business.address;
      const addressCanvas = renderTextToCanvas(address, printPageSize);
      devanagariRegex.test(address)
        ? encodedAndCanvasArray.push(addressCanvas)
        : encodedAndCanvasArray.push(encoder.line(address).newline());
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

      devanagariRegex.test(phoneNumberOrEmail)
        ? encodedAndCanvasArray.push(phoneNumberOrEmailCanvas)
        : encodedAndCanvasArray.push(
            encoder.line(phoneNumberOrEmail).newline(),
          );
    }

    const regNo = invoiceSettings?.showPanNumberOnInvoice
      ? `Reg No: ${business?.meta?.registrationDetail.number}`
      : "";

    if (regNo) {
      const regNoCanvas = renderTextToCanvas(regNo, printPageSize);
      devanagariRegex.test(regNo)
        ? encodedAndCanvasArray.push(regNoCanvas)
        : encodedAndCanvasArray.push(encoder.line(regNo).newline());
    }

    encoder
      .bold(true)
      .text(INVOICE_PDF_TYPE_TITLE[invoiceDetails?.type])
      .bold(false)
      .newline()
      .text("-".repeat(dottedLineValue));

    const invoiceNumber = `#${
      invoiceDetails?.manual_number
        ? invoiceDetails?.manual_number
        : invoiceDetails?.number
    }`;
    const invoiceNumberCanvas = renderTwoColumnSeparateCanvasRightWrap(
      INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type],
      invoiceNumber,
      printPageSize,
    );

    devanagariRegex.test(invoiceNumber)
      ? encodedAndCanvasArray.push(invoiceNumberCanvas)
      : encodedAndCanvasArray.push(
          encoder.line(
            formatTwoColumn(
              INVOICE_TYPE_NUMBER_PRINT[invoiceDetails?.type],
              invoiceNumber,
              printPageSize,
            ),
          ),
        );
    encoder
      .line(
        formatTwoColumn(
          INVOICE_TYPE_DATE[invoiceDetails?.type],
          dateFormatter(new Date(invoiceDetails.date)).trim(),
          printPageSize,
        ),
      )
      .line(
        formatTwoColumn(
          isQuotation ? "Valid Upto:" : "Due Date:",
          dateFormatter(new Date(invoiceDetails.due_date)).trim(),
          printPageSize,
        ),
      )
      .line(
        formatTwoColumn(
          "Payment Mode:",
          isPaymentCredit ? "Credit" : invoiceDetails?.from_account_name,
          printPageSize,
        ),
      )
      .text("-".repeat(dottedLineValue));

    const partyname =
      capitalize(invoiceDetails?.party_details.name) ||
      INVOICE_TYPE_TITLE_CASH[invoiceDetails?.type];
    const partynameCanvas = renderTwoColumnSeparateCanvasRightWrap(
      PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type],
      partyname,
      printPageSize,
    );
    devanagariRegex.test(partyname)
      ? encodedAndCanvasArray.push(partynameCanvas)
      : encodedAndCanvasArray.push(
          encoder.line(
            formatTwoColumn(
              PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type],
              partyname,
              printPageSize,
            ),
          ),
        );
    // const partyAddress = invoiceDetails?.party_details?.address || "";
    // if (partyAddress) {
    //   const partyAddressCanvas = renderTwoColumnSeparateCanvasRightWrap(
    //     "Address:",
    //     partyAddress,
    //     printPageSize
    //   );
    //   devanagariRegex.test(partyAddress)
    //     ? encoder.image(
    //         partyAddressCanvas,
    //         partyAddressCanvas.width,
    //         partyAddressCanvas.height,
    //         "atkinson"
    //       )
    //     : encoder.line(
    //         formatTwoColumn("Address:", partyAddress, printPageSize)
    //       );
    // }

    // const partyPhoneNumber = `${invoiceDetails?.party_details?.phone_number || ""}`;
    // if (partyPhoneNumber) {
    //   const partyPhoneNumberCanvas = renderTwoColumnSeparateCanvasRightWrap(
    //     "Phone No:",
    //     partyPhoneNumber,
    //     printPageSize
    //   );
    //   devanagariRegex.test(partyPhoneNumber)
    //     ? encoder.image(
    //         partyPhoneNumberCanvas,
    //         partyPhoneNumberCanvas.width,
    //         partyPhoneNumberCanvas.height,
    //         "atkinson"
    //       )
    //     : encoder.line(
    //         formatTwoColumn("Phone No:", partyPhoneNumber, printPageSize)
    //       );
    // }

    // const panNumber = `${invoiceDetails?.party_details?.pan_number || ""}`;
    // if (panNumber) {
    //   const panNumberCanvas = renderTwoColumnSeparateCanvasRightWrap(
    //     "PAN No:",
    //     panNumber,
    //     printPageSize
    //   );
    //   devanagariRegex.test(panNumber)
    //     ? encoder.image(
    //         panNumberCanvas,
    //         panNumberCanvas.width,
    //         panNumberCanvas.height,
    //         "atkinson"
    //       )
    //     : encoder.line(formatTwoColumn("PAN No:", panNumber, printPageSize));
    // }
    // const partyStatus = getPartyStatus(invoiceDetails?.party_details.balance);
    // const balanceLabel = BALANCE_LABEL_MAPPINGS_THERMAL[partyStatus] + ":";
    // const partyBalance = showPartyBalanceOnInvoice
    //   ? currencyPositionFormatter(
    //       Math.abs(invoiceDetails?.party_details?.balance)
    //     )
    //   : "";

    // if (partyBalance) {
    //   const partyBalanceCanvas = renderTwoColumnSeparateCanvasRightWrap(
    //     balanceLabel,
    //     panNumber,
    //     printPageSize
    //   );
    //   devanagariRegex.test(partyBalance)
    //     ? encoder.image(
    //         partyBalanceCanvas,
    //         partyBalanceCanvas.width,
    //         partyBalanceCanvas.height,
    //         "atkinson"
    //       )
    //     : encoder.line(
    //         formatTwoColumn(balanceLabel, partyBalance, printPageSize)
    //       );
    // }

    // const tableHeader =
    //   printPageSize === "inch2"
    //     ? [
    //         { width: 14, align: "left" },
    //         { width: 6, align: "center" },
    //         { width: 6, align: "center" },
    //         { width: 6, align: "right" },
    //       ]
    //     : [
    //         { width: 20, align: "left" },
    //         { width: 8, align: "center" },
    //         { width: 10, align: "center" },
    //         { width: 10, align: "right" },
    //       ];

    // if (
    //   invoiceDetails?.items.length > 0 &&
    //   invoiceDetails?.type !== "payment-in" &&
    //   invoiceDetails?.type !== "payment-out"
    // ) {
    //   encoder
    //     .text("-".repeat(dottedLineValue))
    //     .bold(true)
    //     .table(tableHeader, [["Item", "Qty", "Rate", "Amount"]])
    //     .bold(false)
    //     .text("-".repeat(dottedLineValue));

    //   const billingItems = invoiceDetails?.items;

    //   billingItems.map((item) => {
    //     const normalAmount = Number(item.quantity) * Number(item.rate);
    //     const discountAmount = Number(item.discount_amount);
    //     const discountPercent = discountAmount
    //       ? (discountAmount / normalAmount) * 100
    //       : 0;
    //     const discountedAmount = normalAmount - discountAmount;
    //     const taxAmount = (discountedAmount * Number(item.tax_percent)) / 100;
    //     const itemTotal = normalAmount - discountAmount + taxAmount;

    //     const quantity = `${Number(item.quantity)} ${invoiceSettings?.showItemUnitOnInvoice && item?.secondary_unit ? item?.secondary_unit_title : invoiceSettings?.showItemUnitOnInvoice ? item.primary_unit_title : ""}`;
    //     const discountDisplay =
    //       discountAmount > 0 ? `${discountAmount}(${discountPercent}%)` : "";

    //     const modifiedItem = {
    //       name: item.item_name,
    //       qty: quantity,
    //       rate: `${Number(item.rate)}`,
    //       amount: `${Number(itemTotal.toFixed(2))}`,
    //       hsCode: item.hs_code,
    //       discount: discountDisplay,
    //     };

    //     const receiptCanvas = createSingleRowWithWrappingCanvas(
    //       modifiedItem,
    //       printPageSize
    //     );

    //     if (
    //       devanagariRegex.test(item.item_name) ||
    //       devanagariRegex.test(item.quantity) ||
    //       devanagariRegex.test(item.hs_code)
    //     ) {
    //       encoder
    //         .image(
    //           receiptCanvas,
    //           receiptCanvas.width,
    //           receiptCanvas.height,
    //           "threshold"
    //         )
    //         .text("-".repeat(dottedLineValue));
    //     } else {
    //       const lines = renderItemLine(modifiedItem, printPageSize);
    //       for (const line of lines) {
    //         encoder.line(line); // use encoder.line for each
    //       }
    //       encoder.font("9x17");

    //       const printTypePadding = printPageSize === "inch2" ? 42 : 63;

    //       discountedAmount > 0 &&
    //         encoder.line(
    //           pad(`Discount: ${discountDisplay}`, printTypePadding, "left")
    //         );

    //       item.hs_code &&
    //         encoder.line(
    //           pad(`HS Code: ${item.hs_code}`, printTypePadding, "left")
    //         );

    //       encoder.font("12x24").text("-".repeat(dottedLineValue));
    //     }
    //   });
    // }

    // const printTypeWidthLeft = printPageSize === "inch2" ? 17 : 25;
    // const printTypeWidthRight = printPageSize === "inch2" ? 13 : 21;

    // if (
    //   invoiceDetails?.type === "payment-in" ||
    //   invoiceDetails?.type === "payment-out"
    // ) {
    //   encoder.table(
    //     [
    //       { width: printTypeWidthLeft, marginRight: 2, align: "left" },
    //       { width: printTypeWidthRight, align: "right" },
    //     ],
    //     [
    //       [
    //         (encoder) =>
    //           encoder
    //             .bold()
    //             .text(TOTAL_AMOUNT_LABEL_MAPPINGS[invoiceDetails?.type]),
    //         (encoder) =>
    //           encoder
    //             .bold()
    //             .text(
    //               currencyPositionFormatter(invoiceDetails?.total_amount ?? 0)
    //             ),
    //       ],
    //     ]
    //   );
    // } else {
    //   const isQuotation = invoiceDetails?.type === "estimate";
    //   const additionalCharges =
    //     invoiceDetails?.details.meta.additional_charges || [];

    //   const roundOff = Number(invoiceDetails?.details.round_off);
    //   const receivedAmount = Number(invoiceDetails?.used_amount);
    //   const subtotal = Number(invoiceDetails?.billing_total);
    //   const discountAmount = Number(invoiceDetails?.details.discount_amount);
    //   const discountedAmount = subtotal - discountAmount;
    //   const discountPercent = discountAmount
    //     ? (discountAmount / subtotal) * 100
    //     : 0;
    //   const taxAmount =
    //     discountedAmount * (Number(invoiceDetails?.details.tax_percent) / 100);
    //   const totalAmount = Number(invoiceDetails?.total_amount);
    //   const amountDue = totalAmount - receivedAmount;
    //   encoder.table(
    //     [
    //       { width: printTypeWidthLeft, marginRight: 2, align: "left" },
    //       { width: printTypeWidthRight, align: "right" },
    //     ],
    //     [
    //       invoiceDetails?.billing_total > 0
    //         ? ["Subtotal:", currencyPositionFormatter(subtotal)]
    //         : [],
    //       Number(invoiceDetails?.details.discount_amount) > 0
    //         ? [
    //             `Discount (${Number(discountPercent.toFixed(2))}%):`,
    //             currencyPositionFormatter(
    //               invoiceDetails?.details.discount_amount
    //             ),
    //           ]
    //         : [],
    //       invoiceDetails?.details.tax_percent !== null
    //         ? [
    //             `Tax (${Number(invoiceDetails?.details.tax_percent)}%):`,
    //             currencyPositionFormatter(taxAmount),
    //           ]
    //         : [],
    //       additionalCharges?.map((charge, i) => [
    //         `${charge.title}:`,
    //         currencyPositionFormatter(charge.charge),
    //       ]),
    //       Math.abs(roundOff) > 0
    //         ? [
    //             `Round Off ${Number(roundOff) > 0 ? "(+)" : "(-)"}:`,
    //             currencyPositionFormatter(Math.abs(roundOff)),
    //           ]
    //         : [],
    //       [
    //         "Total Amount:",
    //         currencyPositionFormatter(
    //           totalAmount > 0
    //             ? totalAmount
    //             : Number(invoiceDetails?.total_amount)
    //         ),
    //       ],
    //       !isQuotation
    //         ? [
    //             `${INVOICE_TYPE_AMOUNT[invoiceDetails?.type]} Amount:`,
    //             currencyPositionFormatter(receivedAmount),
    //           ]
    //         : [],
    //       amountDue > 0 && !isQuotation
    //         ? [
    //             (encoder) => encoder.bold().text("Amount Due"),
    //             (encoder) =>
    //               encoder.bold().text(currencyPositionFormatter(amountDue)),
    //           ]
    //         : [],
    //     ]
    //   );
    // }

    // encoder
    //   .text("-".repeat(dottedLineValue))
    //   .newline()
    //   .bold(true)
    //   .align("left")
    //   .text("Amount in Words:")
    //   .bold(false)
    //   .newline()
    //   .text(numberToWordFormatter(invoiceDetails?.total_amount ?? 0))
    //   .text("-".repeat(dottedLineValue));

    // if (
    //   invoiceSettings?.termsAndConditions &&
    //   invoiceSettings?.showTermsAndConditionOnInvoice
    // ) {
    //   encoder
    //     .text(invoiceSettings.termsAndConditions)
    //     .text("-".repeat(dottedLineValue));
    // }

    // if (invoiceSettings?.showSignatureOnInvoice && business.signature) {
    //   encoder
    //     .newline()
    //     .newline()
    //     .align("right")
    //     .image(sigcanvas, sigcanvas.width, sigcanvas.height, "atkinson")
    //     .align("right")
    //     .text("Authorized Signature");
    // }

    // encoder.newline().newline().newline();

    return [encoder.encode(), encodedAndCanvasArray];
  }, [invoiceDetails, business, invoiceSettings]);

  const printReceipt = async () => {
    const data = generateInvoice();
    console.log("data", data);
    try {
      if (!device?.gatt?.connected || services.length === 0) {
        toast({
          intent: "destructiveOutline",
          title: "No device detected, Please connect to printer and try again!",
        });
        return;
      }

      const serviceUUID = services[0].uuid;
      const charUUID = services[0].characteristics.find(
        (c) => c.writable,
      )?.uuid;

      const server = device.gatt;
      const service = await server.getPrimaryService(serviceUUID);
      const characteristic = await service.getCharacteristic(charUUID);

      // Chunked write
      const chunkSize = 512;
      for (let i = 0; i < data.length; i += chunkSize) {
        const chunk = data.slice(i, i + chunkSize);
        await characteristic.writeValue(chunk);
        await new Promise((r) => setTimeout(r, 50)); // slight delay to ensure processing
      }
    } catch (err) {
      toast({
        intent: "destructiveOutline",
        title: err.message,
      });
    }
  };
  useEffect(() => {
    // Wait for JSPrintManager to be ready
    JSPM.auto_reconnect = true;
    JSPM.start();
  }, []);

  const printUsb = async () => {
    if (JSPM.websocket_status === WSStatus.Open) {
      const [cpj1] = generateInvoice();

      // const cpj = new ClientPrintJob();
      // const cpj2 = new ClientPrintJob();
      // cpj.clientPrinter = new InstalledPrinter("WP-80C");
      // cpj2.clientPrinter = new InstalledPrinter("WP-80C");

      // for (const [index, item] of data.entries()) {
      //   // If it's a canvas
      //   if (item instanceof HTMLCanvasElement) {
      //     const imageBlob = await canvasToBlob(item);
      //     const imageFile = new PrintFile(
      //       imageBlob,
      //       FileSourceType.BLOB,
      //       "partyname.png",
      //       1
      //     );
      //     imageFile.printAsImage = true;
      //     cpj2.files.push(imageFile);
      //     console.log("canvas");
      //   } else {
      //     console.log("encode", item);
      //     // rawCommands = uint8ArrayToString(item.encode());
      //     // console.log("rawCommands", rawCommands);
      //     // console.log("rawCommands", rawCommands);
      //     // cpj.printerCommands = rawCommands;
      //   }
      // }
      // const rawCommands = uint8ArrayToString(data);

      // cpj.printerCommands = uint8ArrayToString(encoder);

      // console.log("rawCommands", rawCommands);

      // const partynameCanvas = renderTwoColumnSeparateCanvasRightWrap(
      //   PARTY_NAME_LABEL_MAPPINGS[invoiceDetails?.type],
      //   "लरजबछ भसरगफ",
      //   printPageSize
      // );

      // const imageBlob = await canvasToBlob(partynameCanvas);

      // const imageFile = new PrintFile(
      //   imageBlob,
      //   FileSourceType.BLOB,
      //   "partyname.png",
      //   1
      // );
      // imageFile.printAsImage = true;
      // cpj2.files.push(imageFile);

      // const cpjg = new ClientPrintJobGroup();
      // data.forEach((item) => {
      //   console.log("item", item);
      //   cpjg.jobs.push(item);
      // });

      // cpjg.jobs.push(cpj);
      // cpjg.jobs.push(cpj2);

      try {
        console.log("print", cpj1);
        await cpj1.sendToClient();
      } catch (err) {
        console.error("Print failed", err);
      }
    }
  };

  return (
    <>
      <div className="flex gap-2">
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
            if (true) {
              printUsb();
            } else {
              connectToDevice();
              // connectToUsbPrinter();
            }

            mixpanel.trackViewInvoiceAction({ print: true });
          }}
        >
          <span>
            <PrintIcon />
          </span>
          {true
            ? "Print Receipt"
            : isConnecting || isLoading
              ? "Connecting..."
              : "Connect to Printer"}
        </button>
        {device && (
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
            Disconnect
          </button>
        )}
      </div>
    </>
  );

  function imageUrlToCanvas(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = "anonymous";

      img.onload = () => {
        const paddedWidth = padTo8(img.width);
        const paddedHeight = padTo8(img.height);

        const canvas = document.createElement("canvas");
        canvas.width = paddedWidth;
        canvas.height = paddedHeight;

        const ctx = canvas.getContext("2d");
        ctx.fillStyle = "#FFFFFF"; // Optional: white background
        ctx.fillRect(0, 0, paddedWidth, paddedHeight);
        ctx.drawImage(img, 0, 0, img.width, img.height);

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
  ) {
    var totalWidth = printPageSize === "inch2" ? 384 : 576;
    var font = 'normal 22px "Noto Sans Devanagari", sans-serif';
    var lineHeight = 25;
    var padding = 0;
    var leftRatio = 0.4; // 🛠️ smaller left column

    var leftWidth = Math.floor(totalWidth * leftRatio);
    var rightWidth = totalWidth - leftWidth;

    // Create left canvas
    var leftCanvas = document.createElement("canvas");
    var leftCtx = leftCanvas.getContext("2d");
    leftCanvas.width = leftWidth;
    leftCanvas.height = lineHeight + padding * 2;
    leftCtx.font = font;
    leftCtx.fillStyle = "black";
    leftCtx.textAlign = "left";
    leftCtx.textBaseline = "top";

    // Truncate leftText if too wide
    var maxLeftWidth = leftWidth - padding * 2;
    var leftDisplayText = leftText;
    while (leftCtx.measureText(leftDisplayText).width > maxLeftWidth) {
      leftDisplayText = leftDisplayText.slice(0, -1);
    }
    if (leftDisplayText !== leftText) {
      leftDisplayText = leftDisplayText.trim() + "…"; // Add ellipsis
    }

    leftCtx.fillText(leftDisplayText, padding, padding);

    // Create right canvas and wrap text
    var rightCanvas = document.createElement("canvas");
    var rightCtx = rightCanvas.getContext("2d");
    rightCtx.font = font;
    rightCtx.fillStyle = "black";
    rightCtx.textAlign = "right";
    rightCtx.textBaseline = "top";

    var words = rightText.split(" ");
    var lines = [];
    var currentLine = "";

    words.forEach(function (word) {
      var testWordWidth = rightCtx.measureText(word).width;

      if (testWordWidth > rightWidth - padding * 2) {
        // 🛠 Word too big, split manually with hyphen
        var subWord = "";
        for (var charIndex = 0; charIndex < word.length; charIndex++) {
          var testSub = subWord + word[charIndex];
          var testSubWidth = rightCtx.measureText(testSub + "-").width; // Check with hyphen

          if (testSubWidth <= rightWidth - padding * 2) {
            subWord = testSub;
          } else {
            if (subWord.length > 1) {
              lines.push(subWord + "-"); // Add hyphen at end
            } else {
              lines.push(subWord); // Very tiny part, no hyphen
            }
            subWord = word[charIndex];
          }
        }
        if (subWord) lines.push(subWord); // Last part no hyphen
        currentLine = "";
      } else {
        var testLine = currentLine ? currentLine + " " + word : word;
        var width = rightCtx.measureText(testLine).width;
        if (width <= rightWidth - padding * 2) {
          currentLine = testLine;
        } else {
          lines.push(currentLine);
          currentLine = word;
        }
      }
    });
    if (currentLine) lines.push(currentLine);

    var naturalHeight = Math.max(
      lines.length * lineHeight + padding * 2,
      leftCanvas.height,
    );
    var adjustedHeight = Math.ceil(naturalHeight / 8) * 8; // 🔥 multiple of 8

    rightCanvas.width = rightWidth;
    rightCanvas.height = adjustedHeight;
    rightCtx.font = font;
    rightCtx.fillStyle = "black";
    rightCtx.textAlign = "right";
    rightCtx.textBaseline = "top";

    lines.forEach(function (line, i) {
      rightCtx.fillText(line, rightWidth - padding, padding + i * lineHeight);
    });

    // Final merged canvas
    var finalCanvas = document.createElement("canvas");
    finalCanvas.width = Math.ceil(totalWidth / 8) * 8;
    finalCanvas.height = adjustedHeight;
    var finalCtx = finalCanvas.getContext("2d");

    finalCtx.fillStyle = "white";
    finalCtx.fillRect(0, 0, finalCanvas.width, finalCanvas.height);

    finalCtx.drawImage(leftCanvas, 0, 0);
    finalCtx.drawImage(rightCanvas, leftWidth, 0);

    return finalCanvas;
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

  // Final line renderer with wrapping
  function renderItemLine(item, printPageSize) {
    const colWidths = printPageSize === "inch2" ? [11, 5, 6, 6] : [18, 8, 9, 9];
    const colAligns = ["left", "center", "center", "right"];

    const columns = [item.name, item.qty, item.rate, item.amount];
    const gap = " "; // Gap between columns

    // Wrap each column independently
    const wrappedCols = columns.map((col, i) => {
      return wrapText(String(col ?? ""), colWidths[i]);
    });

    // Find the max number of lines among all columns
    const maxLines = Math.max(...wrappedCols.map((lines) => lines.length));

    const lines = [];

    for (let i = 0; i < maxLines; i++) {
      let lineParts = [];
      for (let col = 0; col < 4; col++) {
        const text = wrappedCols[col][i] || "";
        lineParts.push(pad(text, colWidths[col], colAligns[col]));
      }
      lines.push(lineParts.join(gap)); // <-- join columns with gap
    }

    return lines; // return array of strings
  }

  function createSingleRowWithWrappingCanvas(item, printPageSize) {
    const canvasWidth = printPageSize === "inch2" ? 384 : 576;
    const normalFontSize = 22;
    const smallFontSize = 18;
    const lineHeight = 26;
    const smallLineHeight = 22;

    const columnSettings =
      printPageSize === "inch2"
        ? [
            { width: 178, align: "left" }, // Item name + extra info
            { width: 62, align: "center" }, // Qty
            { width: 62, align: "center" }, // Rate
            { width: 82, align: "right" }, // Amount
          ]
        : [
            { width: 226, align: "left" }, // Item name + extra info
            { width: 110, align: "center" }, // Qty
            { width: 110, align: "center" }, // Rate
            { width: 130, align: "right" }, // Amount
          ];

    const ctxTemp = document.createElement("canvas").getContext("2d");
    ctxTemp.font = `normal ${normalFontSize}px "Noto Sans Devanagari", sans-serif`;

    function wrapText(text, maxWidth) {
      const words = text.split(" ");
      const lines = [];
      let currentLine = "";

      words.forEach((word) => {
        const testLine = currentLine ? currentLine + " " + word : word;
        const width = ctxTemp.measureText(testLine).width;
        if (width <= maxWidth) {
          currentLine = testLine;
        } else {
          if (currentLine) lines.push(currentLine);
          currentLine = word;
        }
      });

      if (currentLine) lines.push(currentLine);
      return lines;
    }

    // 1️⃣ Prepare left column
    const leftLines = wrapText(item.name, columnSettings[0].width);

    // 2️⃣ Add extra info only if present
    const extraLines = [];
    if (item.discount) extraLines.push("Discount: " + item.discount);
    if (item.hsCode) extraLines.push("HS Code: " + item.hsCode);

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
    ctx.fillStyle = "black";
    ctx.textBaseline = "top";

    let y = 0;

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
            ctx.font = `normal ${normalFontSize}px "Noto Sans Devanagari", sans-serif`;
          } else if (lineIndex - leftLines.length < extraLines.length) {
            text = extraLines[lineIndex - leftLines.length];
            ctx.font = `normal ${smallFontSize}px "Noto Sans Devanagari", sans-serif`;
          } else {
            text = "";
          }
        } else {
          text = columns[i][lineIndex] || "";
          ctx.font = `normal ${normalFontSize}px "Noto Sans Devanagari", sans-serif`;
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

    return canvas;
  }

  function renderTextToCanvas(text, printPageSize, bold = "") {
    const MAX_WIDTH = printPageSize === "inch2" ? 384 : 576;
    const fontSize = 22;
    const lineHeight = fontSize + 6;
    const padding = 10;

    const charWidth = printPageSize === "inch2" ? 32 : 48;

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas context not available");

    const fontStyle =
      bold === "bold"
        ? `bold ${fontSize}px "Noto Sans Devanagari", sans-serif`
        : `${fontSize}px "Noto Sans Devanagari", sans-serif`;

    ctx.font = fontStyle;

    // Wrap the text using wrapText function
    const lines = wrapText(text, charWidth);

    // Set canvas size (width already known)
    canvas.width = padTo8(MAX_WIDTH);
    canvas.height = padTo8(lines.length * lineHeight);

    const newCtx = canvas.getContext("2d");
    if (!newCtx) throw new Error("Context missing after resize");

    newCtx.font = fontStyle;
    newCtx.fillStyle = "black";

    // Center-align each line
    lines.forEach((line, i) => {
      const textWidth = newCtx.measureText(line).width;
      const x = (canvas.width - textWidth) / 2;
      const y = (i + 1) * lineHeight - 6;
      newCtx.fillText(line, x, y);
    });

    return canvas;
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

  function uint8ArrayToString(uint8Array) {
    return Array.from(uint8Array)
      .map((byte) => String.fromCharCode(byte))
      .join("");
  }

  function canvasToBlob(canvas) {
    return new Promise((resolve) => {
      canvas.toBlob((blob) => {
        resolve(blob);
      }, "image/png");
    });
  }

  function renderNepaliTextToCanvas(text, fontSize = 22) {
    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const font = `${fontSize}px 'Noto Sans Devanagari', sans-serif`;
    ctx.font = font;

    const padding = 20;
    const textWidth = ctx.measureText(text).width;
    canvas.width = Math.ceil(textWidth + padding);
    canvas.height = Math.ceil(fontSize + 20);

    ctx.font = font;
    ctx.fillStyle = "black";
    ctx.fillText(text, 10, fontSize);

    return canvas;
  }
}
