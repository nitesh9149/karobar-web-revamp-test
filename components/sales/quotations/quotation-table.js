import React, { useEffect, useRef } from "react";
import { AutoRenewIcon, DownloadIcon, EditIcon, PdfIcon, PrintIcon, TrashIcon, VerticalDotIcon } from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { Button } from "@/components/ui/button";
import { QuotationTableActions } from "./quotation-table-actions";
import { useInView } from "react-intersection-observer";
import { formatDate, formatNumber } from "@/utils";
import { NoInvoiceEmptyView } from "@/components/no-invoice-empty-view";
import { DateTooltip } from "@/components/date-tooltip";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { Dialog, DialogContentBordered, DialogContentBorderedScrollableArea, DialogFooterBordered } from "@/components/ui/dialog";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import { BlobProvider, PDFDownloadLink } from "@react-pdf/renderer";
import { BridgeContextProvider } from "@/context/bridge-context";
import { StandardPreviewInvoicePdf } from "../preview-invoice-sales-purchase-pdf";
import { Skeleton } from "@/components/ui/skeleton";
import { ImageUploadSkeleton } from "../transactions-form-skeletons";
import { ImageGridWithPreviews } from "@/components/image-preview";
import { Badge } from "@/components/ui/badge";
import { ViewDueAmountAndPeriod } from "../sales-invoices/sales-table";
import { SalesTableActions } from "../sales-invoices/sales-table-actions";

function QuotationTable({
  quotationList,
  isLoading,
  hasNextPage,
  fetchNextPage,
}) {
  const containerRef = useRef();

  const { ref, inView } = useInView({
    rootMargin: "0px 0px 200px 0px",
    root: containerRef.current,
  });

  const currencyFormatter = useCurrencyPositionFormatter();

  useEffect(() => {
    if (hasNextPage && inView) {
      fetchNextPage();
    }
  }, [fetchNextPage, hasNextPage, inView]);

  return (
    <>
      {quotationList?.length || isLoading ? (
        <Table ref={containerRef}>
          <TableHeader className="sticky top-0 z-10">
            <TableRow>
              <TableHead>Quotation No.</TableHead>
              <TableHead>Party Name</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Total Amount</TableHead>
              <TableHead>Valid Upto</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {!isLoading ? (
              quotationList?.map(
                ({
                  idx,
                  number,
                  party_details,
                  date,
                  total_amount,
                  due_date,
                }) => (
                  <TableRow key={idx}>
                    <TableCell>{number}</TableCell>
                    <TableCell>{party_details?.name}</TableCell>
                    <TableCell>
                      <DateTooltip date={date} />
                    </TableCell>
                    <TableCell>{currencyFormatter(total_amount)}</TableCell>
                    <TableCell>
                      {due_date ? (
                        <DateTooltip date={due_date} />
                      ) : (
                        TABLE_FALLBACK_TEXT
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="gap-x-6 flex items-center">
                        <Button
                          iconStart={AutoRenewIcon}
                          intent="ghost"
                          size="2"
                          className="min-w-[10rem]"
                        >
                          Convert To Sale
                        </Button>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <IconButton label="More Actions" intent="ghost">
                              <PdfIcon />
                            </IconButton>
                          </TooltipTrigger>
                          <TooltipContent title="Preview Quotation" />
                        </Tooltip>
                        <QuotationTableActions>
                          <IconButton
                            label="More Actions"
                            intent="neutralSoft"
                            className="bg-transparent"
                          >
                            <VerticalDotIcon />
                          </IconButton>
                        </QuotationTableActions>
                      </div>
                    </TableCell>
                  </TableRow>
                )
              )
            ) : (
              <TableSkeleton col={7} row={20} />
            )}
            <TableRow ref={ref} />
          </TableBody>
        </Table>
      ) : (
        <div className="py-8">
          <NoInvoiceEmptyView />
        </div>
      )}
    </>
  );
}
// const QuotationTableRow = ({ sale }) => {
//   const [showSalesDialog, setShowSalesDialog] = useState(false);
//   const {
//     idx,
//     number,
//     party_details,
//     date,
//     total_amount,
//     used_amount,
//     due_date,
//     images,
//     type,
//     from_account_name,
//   } = sale;
//   const currencyFormatter = useCurrencyPositionFormatter();

//   return (
//     <>
//       <TableRow
//         className="cursor-pointer"
//         onClick={() => setShowSalesDialog(true)}
//       >
//         <TableCell>
//           <div className="flex flex-col gap-1">
//             {number}
//             <ImageGridWithPreviews
//               images={images?.map((image) => image.image)}
//             />
//           </div>
//         </TableCell>
//         <TableCell>
//           {party_details?.name
//             ? party_details?.name
//             : "On " + from_account_name}
//         </TableCell>
//         <TableCell>
//           <DateTooltip date={date} />
//         </TableCell>
//         <TableCell>
//           <Badge
//             intent={
//               getInvoiceStatus(total_amount, used_amount) === "PAID"
//                 ? "primarySoft"
//                 : getInvoiceStatus(total_amount, used_amount) === "UNPAID"
//                 ? "errorSoft"
//                 : "cyanSoft"
//             }
//           >
//             {getInvoiceStatus(total_amount, used_amount)}
//           </Badge>
//         </TableCell>
//         <TableCell>{currencyFormatter(total_amount)}</TableCell>
//         <TableCell>
//           <ViewDueAmountAndPeriod
//             totalAmount={total_amount}
//             usedAmount={used_amount}
//             date={date}
//             dueDate={due_date}
//           />
//         </TableCell>
//         <TableCell onClick={(e) => e.stopPropagation()}>
//           <div className="gap-x-6 flex items-center">
//             <Tooltip>
//               <TooltipTrigger asChild>
//                 <IconButton
//                   href={`/sales-invoices/preview-invoice/?invoiceId=${idx}`}
//                   label="More Actions"
//                   intent="ghost"
//                 >
//                   <PdfIcon />
//                 </IconButton>
//               </TooltipTrigger>
//               <TooltipContent title="Preview Invoice" />
//             </Tooltip>
//             <SalesTableActions idx={idx} type={type}>
//               <IconButton
//                 label="More Actions"
//                 intent="neutralSoft"
//                 className="bg-transparent"
//               >
//                 <VerticalDotIcon />
//               </IconButton>
//             </SalesTableActions>
//           </div>
//         </TableCell>
//       </TableRow>
//       <Dialog open={showSalesDialog} onOpenChange={setShowSalesDialog}>
//         <DialogContentBordered
//           className="max-w-[1100px] bg-background overflow-hidden"
//           title={INVOICE_TYPE_TITLE[type] + " #" + number}
//           headerClassName="bg-secondary"
//         >
//           <SalesDialogContent idx={idx} />
//         </DialogContentBordered>
//       </Dialog>
//     </>
//   );
// };

// const SalesDialogContent = ({ idx }) => {
//   const { data: invoiceDetails, isLoading } = useTransactionDetail(idx);
//   const dateFormatter = useDateFormatter();
//   const quantityFormatter = useQuantityFormatter();
//   const currencyFormatter = useCurrencyPositionFormatter();
//   const preferences = useUserStore((state) => state.preferences);
//   const currencyPositionFormatter = useCurrencyPositionFormatter();
//   const numberToWordFormatter = useNumberToWordFormatter();
//   const targetRef = useRef(null);
//   const { business, invoiceSettings } = useBusinessStore(
//     useShallow((state) => ({
//       business: state.business,
//       invoiceSettings: state.settings.invoiceSettings,
//     }))
//   );
//   const { data: paymentMethods } = usePaymentAccounts();
//   const accountDetail = paymentMethods?.find(
//     (account) => account.idx == invoiceSettings?.defaultAccount
//   );

//   const subtotal =
//     Number(invoiceDetails?.billing_total) > 0
//       ? Number(invoiceDetails?.billing_total)
//       : Number(invoiceDetails?.total_amount);
//   const discountAmount =
//     subtotal * (Number(invoiceDetails?.details.discount_percent) / 100);
//   const discountedAmount = subtotal - discountAmount;
//   const taxAmount =
//     discountedAmount * (Number(invoiceDetails?.details.tax_percent) / 100);
//   const additionalCharges = invoiceDetails?.details.meta.additional_charges;
//   const totalCharges = additionalCharges?.reduce(
//     (total, curr) => total + Number(curr.charge),
//     0
//   );
//   const roundOff = Number(invoiceDetails?.details.round_off);
//   const totalAmount =
//     subtotal - discountAmount + taxAmount + totalCharges + roundOff;
//   const receivedAmount = Number(invoiceDetails?.used_amount);
//   const amountDue = totalAmount - receivedAmount;

//   const contextValues = {
//     preferences,
//     business,
//     invoiceSettings,
//     dateFormatter,
//     currencyPositionFormatter,
//     numberToWordFormatter,
//   };

//   const handlePrint = (url) => {
//     const iframe = targetRef.current;
//     iframe.src = url;
//     iframe.onload = () => {
//       iframe.contentWindow.focus();
//       iframe.contentWindow.print();
//     };
//   };
//   return (
//     <>
//       {isLoading ? (
//         <SalesDialogSkeleton />
//       ) : (
//         <>
//           <DialogContentBorderedScrollableArea>
//             <section className="py-6 space-y-6">
//               <div className="flex justify-between">
//                 <ul className="space-y-3">
//                   <li className="flex">
//                     <BodyMd className="text-default-secondary w-[90px]">
//                       Party:
//                     </BodyMd>
//                     <BodyMd className="font-medium">
//                       {invoiceDetails?.party_details.name}
//                     </BodyMd>
//                   </li>
//                   {invoiceDetails?.party_details.phone_number && (
//                     <li className="flex">
//                       <BodyMd className="text-default-secondary w-[90px]">
//                         Phone No.
//                       </BodyMd>
//                       <BodyMd className="font-medium">
//                         {invoiceDetails?.party_details.phone_number}
//                       </BodyMd>
//                     </li>
//                   )}
//                   {invoiceDetails?.party_details.address && (
//                     <li className="flex">
//                       <BodyMd className="text-default-secondary w-[90px]">
//                         Address:
//                       </BodyMd>
//                       <BodyMd className="font-medium">
//                         {invoiceDetails?.party_details.address}
//                       </BodyMd>
//                     </li>
//                   )}
//                 </ul>
//                 <ul className="space-y-3">
//                   <li className="flex">
//                     <BodyMd className="text-default-secondary w-[123px]">
//                       {INVOICR_TYPE_NUMBER[invoiceDetails?.type]}
//                     </BodyMd>
//                     <BodyMd className="font-medium">
//                       #{invoiceDetails.number}
//                     </BodyMd>
//                   </li>
//                   <li className="flex">
//                     <BodyMd className="text-default-secondary w-[123px]">
//                       Invoice Date:
//                     </BodyMd>
//                     <BodyMd className="font-medium">
//                       {dateFormatter(new Date(invoiceDetails.date))}
//                     </BodyMd>
//                   </li>
//                   <li className="flex">
//                     <BodyMd className="text-default-secondary w-[123px]">
//                       Payment Mode:
//                     </BodyMd>
//                     <BodyMd className="font-medium">
//                       {invoiceDetails.from_account_name}
//                     </BodyMd>
//                   </li>
//                   {invoiceDetails.due_date && (
//                     <li className="flex">
//                       <BodyMd className="text-default-secondary w-[123px]">
//                         Due Date:
//                       </BodyMd>
//                       <BodyMd className="font-medium">
//                         {dateFormatter(new Date(invoiceDetails.due_date))}
//                       </BodyMd>
//                     </li>
//                   )}
//                 </ul>
//               </div>
//               <Table>
//                 <TableHeader>
//                   <TableRow>
//                     <TableHead className="border-r border-soft">S.N</TableHead>
//                     <TableHead className="border-r border-soft">Name</TableHead>
//                     <TableHead className="border-r border-soft">
//                       Quantity
//                     </TableHead>
//                     <TableHead className="border-r border-soft">Rate</TableHead>
//                     <TableHead className="border-r border-soft">
//                       Discount
//                     </TableHead>
//                     <TableHead>Amount</TableHead>
//                   </TableRow>
//                 </TableHeader>
//                 <TableBody>
//                   {invoiceDetails.items.map((item, index) => {
//                     const normalAmount =
//                       Number(item.quantity) * Number(item.rate);
//                     const discountAmount =
//                       (normalAmount * Number(item.discount_percent)) / 100;
//                     const itemTotal = normalAmount - discountAmount;
//                     return (
//                       <TableRow key={item.idx}>
//                         <TableCell className="border-r border-soft">
//                           {index + 1}
//                         </TableCell>
//                         <TableCell className="border-r border-soft">
//                           {item.item_name}
//                         </TableCell>
//                         <TableCell className="border-r border-soft">
//                           <p className="text-nowrap">
//                             {quantityFormatter(item?.quantity ?? 0)}{" "}
//                             {item?.primary_unit_title}
//                           </p>
//                         </TableCell>
//                         <TableCell className="border-r border-soft">
//                           {currencyFormatter(item.rate)}
//                         </TableCell>
//                         <TableCell className="border-r border-soft">
//                           {currencyFormatter(discountAmount)} {"  "}
//                           <span className="text-default-secondary text-12">{`(${item.discount_percent}%)`}</span>
//                         </TableCell>
//                         <TableCell>{currencyFormatter(itemTotal)}</TableCell>
//                       </TableRow>
//                     );
//                   })}
//                 </TableBody>
//               </Table>
//               <div className="flex justify-between">
//                 <div>
//                   {invoiceDetails?.images.length > 0 && (
//                     <Label className="font-semibold text-18">
//                       Attach Images
//                     </Label>
//                   )}
//                   <div className="flex gap-1">
//                     {invoiceDetails?.images?.map(({ idx, image }) => (
//                       <figure
//                         key={idx}
//                         className="relative w-16 h-16 rounded-1 overflow-hidden"
//                       >
//                         <a href={image} target="_blank">
//                           <Image
//                             alt={`image_${idx + 1}`}
//                             fill
//                             className="object-cover"
//                             src={image}
//                           />
//                         </a>
//                       </figure>
//                     ))}
//                   </div>
//                 </div>
//                 <ul className="space-y-3 min-w-[20rem]">
//                   {invoiceDetails.billing_total > 0 && (
//                     <li className="flex justify-between">
//                       <BodyMd className="text-default-secondary">
//                         Sub Total
//                       </BodyMd>
//                       <BodyMd className="font-medium">
//                         {currencyFormatter(invoiceDetails.billing_total)}
//                       </BodyMd>
//                     </li>
//                   )}
//                   {Number(invoiceDetails?.details.discount_percent) > 0 && (
//                     <li className="flex justify-between">
//                       <BodyMd className="text-default-secondary">
//                         Discount (
//                         {Number(invoiceDetails?.details.discount_percent)}%)
//                       </BodyMd>
//                       <BodyMd className="font-medium">
//                         {currencyFormatter(discountAmount)}
//                       </BodyMd>
//                     </li>
//                   )}
//                   {Number(invoiceDetails?.details.tax_percent) > 0 && (
//                     <li className="flex justify-between">
//                       <BodyMd className="text-default-secondary">
//                         Tax({Number(invoiceDetails?.details.tax_percent)}%)
//                       </BodyMd>
//                       <BodyMd className="font-medium">
//                         {currencyFormatter(taxAmount)}
//                       </BodyMd>
//                     </li>
//                   )}
//                   {additionalCharges.map((charge, i) => (
//                     <li key={i} className="flex justify-between">
//                       <BodyMd className="text-default-secondary">
//                         {charge.title}
//                       </BodyMd>
//                       <BodyMd className="font-medium">
//                         {currencyFormatter(charge.charge)}
//                       </BodyMd>
//                     </li>
//                   ))}
//                   {roundOff > 0 && (
//                     <li className="flex justify-between">
//                       <BodyMd className="text-default-secondary">
//                         Round Off
//                       </BodyMd>
//                       <BodyMd className="font-medium">
//                         {currencyFormatter(roundOff)}
//                       </BodyMd>
//                     </li>
//                   )}
//                   <li className="flex justify-between">
//                     <BodyMd className="text-default-secondary">
//                       Total Amount
//                     </BodyMd>
//                     <BodyMd className="font-medium">
//                       {currencyFormatter(totalAmount)}
//                     </BodyMd>
//                   </li>
//                   {receivedAmount > 0 && (
//                     <li className="flex justify-between">
//                       <BodyMd className="text-default-secondary">
//                         {INVOICR_TYPE_AMOUNT[invoiceDetails?.type]} Amount
//                       </BodyMd>
//                       <BodyMd className="font-medium">
//                         {currencyFormatter(receivedAmount)}
//                       </BodyMd>
//                     </li>
//                   )}
//                   {amountDue > 0 && (
//                     <li className="flex justify-between border-t-[1px] border-b-[1px] py-3 border-border border-dotted">
//                       <HeadingLg>Amount Due</HeadingLg>
//                       <HeadingLg>{currencyFormatter(amountDue)}</HeadingLg>
//                     </li>
//                   )}
//                 </ul>
//               </div>
//             </section>
//           </DialogContentBorderedScrollableArea>
//           <DialogFooterBordered>
//             <Tooltip>
//               <TooltipTrigger asChild>
//                 <IconButton
//                   label="Delete Invoice"
//                   intent="neutralOutline"
//                   className="bg-transparent"
//                 >
//                   <TrashIcon />
//                 </IconButton>
//               </TooltipTrigger>
//               <TooltipContent title="Delete Invoice" />
//             </Tooltip>
//             <Tooltip>
//               <TooltipTrigger asChild>
//                 <IconButton
//                   label="Edit Invoice"
//                   intent="neutralOutline"
//                   className="bg-transparent"
//                 >
//                   <EditIcon />
//                 </IconButton>
//               </TooltipTrigger>
//               <TooltipContent title="Edit Invoice" />
//             </Tooltip>
//             <BlobProvider
//               document={
//                 <BridgeContextProvider value={contextValues}>
//                   <StandardPreviewInvoicePdf
//                     invoiceSettings={invoiceSettings}
//                     invoiceDetails={invoiceDetails}
//                     accountDetail={accountDetail}
//                   />
//                 </BridgeContextProvider>
//               }
//             >
//               {({ url, loading, error }) => (
//                 <button
//                   className={cn(
//                     buttonVariants({
//                       size: 2,
//                       intent: "outline",
//                       disabled: isLoading || !!loading || !!error,
//                       className: "cursor-pointer",
//                     })
//                   )}
//                   onClick={() => handlePrint(url)}
//                 >
//                   <span>
//                     <PrintIcon />
//                   </span>
//                   Print PDF
//                 </button>
//               )}
//             </BlobProvider>
//             <PDFDownloadLink
//               document={
//                 <BridgeContextProvider value={contextValues}>
//                   <StandardPreviewInvoicePdf
//                     invoiceSettings={invoiceSettings}
//                     invoiceDetails={invoiceDetails}
//                     accountDetail={accountDetail}
//                   />
//                 </BridgeContextProvider>
//               }
//               fileName={`${invoiceDetails?.party_details?.name} ${
//                 INVOICE_TYPE_TITLE[invoiceDetails?.type]
//               }.pdf`}
//             >
//               {({ loading, error }) => (
//                 <button
//                   className={cn(
//                     buttonVariants({
//                       size: 2,
//                       disabled: isLoading || !!loading || !!error,
//                     })
//                   )}
//                 >
//                   <span>
//                     <DownloadIcon />
//                   </span>
//                   Download PDF
//                 </button>
//               )}
//             </PDFDownloadLink>
//             <iframe ref={targetRef} className="hidden" />
//           </DialogFooterBordered>
//         </>
//       )}
//     </>
//   );
// };

// const SalesDialogSkeleton = () => {
//   return (
//     <>
//       <DialogContentBorderedScrollableArea>
//         <section className="py-6 space-y-6">
//           <div className="flex justify-between">
//             <ul className="space-y-3 w-[200px]">
//               <li className="flex gap-4">
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//               </li>
//               <li className="flex gap-4">
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//               </li>
//               <li className="flex gap-4">
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//               </li>
//             </ul>
//             <ul className="space-y-3 w-[200px]">
//               <li className="flex gap-4">
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//               </li>
//               <li className="flex gap-4">
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//               </li>
//               <li className="flex gap-4">
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//               </li>
//             </ul>
//           </div>
//           <Table>
//             <TableHeader>
//               <TableRow>
//                 <TableHead className="border-r border-soft">S.N</TableHead>
//                 <TableHead className="border-r border-soft">Name</TableHead>
//                 <TableHead className="border-r border-soft">Quantity</TableHead>
//                 <TableHead className="border-r border-soft">Rate</TableHead>
//                 <TableHead className="border-r border-soft">Discount</TableHead>
//                 <TableHead>Amount</TableHead>
//               </TableRow>
//             </TableHeader>
//             <TableBody>
//               <TableSkeleton col={6} row={4} />
//             </TableBody>
//           </Table>
//           <div className="flex justify-between">
//             <ImageUploadSkeleton />
//             <ul className="space-y-3 w-[200px]">
//               <li className="flex gap-4">
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//               </li>
//               <li className="flex gap-4">
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//               </li>
//               <li className="flex gap-4">
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//                 <Skeleton className="h-2.5 rounded-5 w-2/5" />
//               </li>
//             </ul>
//           </div>
//         </section>
//       </DialogContentBorderedScrollableArea>
//       <DialogFooterBordered>
//         <Skeleton className="w-24 h-9 rounded-3" />
//         <Skeleton className="w-24 h-9 rounded-3" />
//       </DialogFooterBordered>
//     </>
//   );
// };
export { QuotationTable };
