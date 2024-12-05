import {
  Dialog,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "../ui/dialog";
import { Button, ButtonLink } from "../ui/button";
import { DownloadIcon, EyeIcon, InfoIcon } from "../icons";
import { useBillGaleryDetail } from "@/query-mutations/bill-gallery";
import Image from "next/image";
import { axios } from "@/lib/axios";
import { IncomeExpenseDialogContent, IncomeExpenseForm } from "@/features/income-expense/components/add-edit-income-expense-form";

const GalleryBillDialogContent = ({ idx, image }) => {
  const { data: galleryDetail } = useBillGaleryDetail(idx);
  console.log("gallery", galleryDetail?.bill_info);

  function downloadImage(image) {
    const imageUrl = image;
    axios({
      url: imageUrl,
      method: "GET",
      responseType: "blob",
    }).then((response) => {
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", imageUrl.replace(/^.*[\\\/]/, ""));
      document.body.appendChild(link);
      link.click();
    });
  }

  const salesTransactionLink = `/sales-invoices/preview-invoice?invoiceId=${galleryDetail?.bill_info?.transaction_id}`;
  const paymentTransactionLink = `/payment-invoice?paymentId=${galleryDetail?.bill_info?.transaction_id}`;

  const fullTransactionLink =
    galleryDetail?.bill_info.transaction_type === "Payment In" ||
    galleryDetail?.bill_info.transaction_type === "Payment Out"
      ? paymentTransactionLink
      : salesTransactionLink;

  return (
    <>
      <div className="pt-4">
        <DialogContentBorderedScrollableArea className="bg-background min-h-[600px] py-6">
          <figure className="relative w-full h-[550px]">
            <Image
              className="object-contain"
              fill
              src={image}
              alt="attached transaction image"
            />
          </figure>
        </DialogContentBorderedScrollableArea>
      </div>
      <DialogFooterBordered>
        <Button
          iconStart={DownloadIcon}
          onClick={() => {
            downloadImage(image);
          }}
          download
          size="2"
          intent="ghost"
        >
          Download Bill
        </Button>
        <Button
          iconStart={InfoIcon}
          size="2"
          intent="outline"
          className="ml-auto"
        >
          Bill Info
        </Button>
        <ButtonLink href={fullTransactionLink} iconStart={EyeIcon} size="2">
          View Full Transaction
        </ButtonLink>
      </DialogFooterBordered>
      {/* <Dialog open={showExpenseDialog} onOpenChange={setShowExpenseDialog}>
        <IncomeExpenseDialogContent
          hidden={showPrefixDialog}
          title={mode == "Add" ? `Add ${typeTitle}` : `Edit ${typeTitle}`}
        >
          <IncomeExpenseForm
            editMode
            type={type}
            expenseDetail={expense}
            initialDisableField={!isPermissionEditIncomeExpense}
            category={{
              idx: expense?.category,
              name: expense?.category_name,
              type: type,
            }}
            openCategoryDialog={openCategoryDialog}
            showPrefixDialog={showPrefixDialog}
            togglePrefixDialog={togglePrefixDialog}
            paymentMethods={paymentMethods}
            onSaveExpense={() => {
              setShowExpenseDialog(false);
            }}
          />
        </IncomeExpenseDialogContent>
      </Dialog> */}
    </>
  );
};

export { GalleryBillDialogContent };
