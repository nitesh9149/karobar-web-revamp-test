import React, { useCallback, useState } from "react";
import { AutoRenewIcon, TrashIcon } from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { BodySm } from "@/components/ui/typography";
import { useImageDropzone } from "@/hooks/use-image-dropzone";
import Image from "next/image";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { useUpdateBusinessInfo as useUpdateBusinessInfoMutation } from "@/features/business/queries-mutations";
import { snakeToCamelCase } from "@/utils";
import { useTranslation } from "@/lib/next-i18next";

function camelToSnakeCase(obj) {
  if (Array.isArray(obj)) {
    return obj.map(camelToSnakeCase);
  } else if (obj !== null && typeof obj === "object") {
    return Object.keys(obj).reduce((acc, key) => {
      const snakeKey = key.replace(/([A-Z])/g, "_$1").toLowerCase();
      acc[snakeKey] = camelToSnakeCase(obj[key]);
      return acc;
    }, {});
  }
  return obj; // Return value if it's not an object or array
}

function UploadBankQRDialogForm({ className, afterSuccess }) {
  const {
    bankQr,
    businessIdx,
    invoiceSettings,
    updateBusinessInfo,
    updateInvoiceSettings,
  } = useBusinessStore(
    useShallow((state) => ({
      bankQr: state.business.bankQr,
      businessIdx: state.business.idx,
      updateBusinessInfo: state.updateBusinessInfo,
      updateInvoiceSettings: state.updateInvoiceSettings,
      invoiceSettings: state.settings.invoiceSettings,
    })),
  );

  const [values, setValues] = useState({
    qr: bankQr ? { preview: bankQr } : null,
    showBankQr: invoiceSettings.showBankQrOnInvoice,
  });
  const { t } = useTranslation();

  const { mutate, isPending } = useUpdateBusinessInfoMutation({
    onSuccess: (data) => {
      const convertedInvoiceSettings = snakeToCamelCase(
        data?.meta?.invoice_settings,
      );
      updateBusinessInfo({ bankQr: data.bank_qr });
      updateInvoiceSettings(convertedInvoiceSettings);
      afterSuccess();
    },
  });

  function onSubmit(e) {
    e.preventDefault();
    const convertedInvoiceSettings = camelToSnakeCase(invoiceSettings);
    convertedInvoiceSettings.show_bank_qr_on_invoice = values.showBankQr;
    const formData = new FormData();
    formData.append("idx", businessIdx);

    if (values.qr?.preview) {
      const isFile = values.qr instanceof File;
      if (isFile) {
        formData.append("bank_qr", values.qr);
      }
    } else if (values.qr === null) {
      formData.append("bank_qr", values.qr ?? "");
    }

    formData.append(
      "meta",
      JSON.stringify({ invoice_settings: convertedInvoiceSettings }),
    );

    mutate(formData);
  }

  const handleQrChange = useCallback((newValue) => {
    setValues((prevValues) => ({ ...prevValues, qr: newValue }));
  }, []);

  return (
    <form className={className} onSubmit={onSubmit}>
      <DialogContentBorderedScrollableArea>
        <UploadBankQRDropzone value={values.qr} onChange={handleQrChange} />
        <div className="py-2" />
        <div className="flex items-center gap-x-3">
          <Switch
            id="showBankQR"
            checked={values.showBankQr}
            onCheckedChange={(checked) => {
              setValues({ ...values, showBankQr: checked });
            }}
          />
          <Label htmlFor="showBankQR" className="text-16 font-normal">
            {t("showBankQROnInvoice")}
          </Label>
        </div>
      </DialogContentBorderedScrollableArea>
      <DialogFooterBordered>
        <DialogClose asChild>
          <Button intent="outline">{t("cancel")}</Button>
        </DialogClose>

        <ButtonWithLoader type="submit" disabledAndLoading={isPending}>
          {t("save")}
        </ButtonWithLoader>
      </DialogFooterBordered>
    </form>
  );
}

function UploadBankQRDropzone({ value, onChange }) {
  const onDrop = useCallback(
    (acceptedFiles) => {
      const file = acceptedFiles[0];
      const uploadedFile = Object.assign(file, {
        key: `${file.name}-${Date.now()}`,
        preview: URL.createObjectURL(file),
      });
      onChange(uploadedFile);
    },
    [onChange],
  );

  const { t } = useTranslation();

  const { getRootProps, getInputProps } = useImageDropzone({
    onDrop,
    maxFiles: 1,
    multiple: false,
  });

  return (
    <div
      {...getRootProps()}
      className="relative rounded-5 border border-dashed border-border aspect-[2.5/1]"
    >
      <input {...getInputProps()} />
      <div className="w-full h-full flex flex-col items-center justify-center gap-3">
        {value?.preview ? (
          <div className="w-full h-full flex flex-col gap-3 p-3">
            <div className="w-full flex gap-1 justify-end items-center z-10">
              <IconButton
                size="2"
                intent="ghost"
                label="remove signature"
                className="text-icon-error hover:text-icon-error"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(null);
                }}
              >
                <TrashIcon />
              </IconButton>
              <IconButton
                size="2"
                intent="ghost"
                label="change signature"
                aria-description="Re-Upload Your Signature"
              >
                <AutoRenewIcon />
              </IconButton>
            </div>

            <figure className="relative overflow-hidden w-full aspect-[2.7]">
              <Image
                fill
                src={value.preview}
                alt="image preview"
                className="object-contain"
              />
            </figure>
          </div>
        ) : (
          <div className="flex flex-col gap-y-3 items-center justify-center">
            {/* Upload Svg Icon */}
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="30"
              height="22"
              fill="none"
              viewBox="0 0 30 22"
              className="text-icon-primary"
            >
              <path
                fill="currentcolor"
                d="m13.667 12.133-1.2 1.167q-.367.367-.917.367t-.95-.4q-.367-.367-.367-.934 0-.566.367-.933l3.467-3.467q.4-.4.933-.4.534 0 .933.4L19.4 11.4q.367.367.383.917t-.383.95q-.366.366-.917.383a1.3 1.3 0 0 1-.95-.35l-1.2-1.167V19h7.334q1.4 0 2.366-.967.967-.966.967-2.366t-.967-2.367-2.366-.967h-2V9.667q0-2.767-1.95-4.717T15 3t-4.717 1.95-1.95 4.717h-.666q-1.935 0-3.3 1.366Q3 12.4 3 14.333q0 1.935 1.367 3.3Q5.732 19 7.667 19h2q.566 0 .95.383.383.384.383.95 0 .567-.383.95a1.3 1.3 0 0 1-.95.384h-2q-3.034 0-5.184-2.1t-2.15-5.134q0-2.6 1.567-4.633T6 7.2q.834-3.066 3.333-4.967T15 .333q3.9 0 6.617 2.717 2.715 2.717 2.716 6.617 2.3.266 3.817 1.983 1.517 1.716 1.517 4.017 0 2.5-1.75 4.25t-4.25 1.75h-7.334a2.57 2.57 0 0 1-1.883-.784A2.57 2.57 0 0 1 13.667 19z"
              ></path>
            </svg>

            <BodySm className="text-default">{t("uploadBankQrCode")}</BodySm>
          </div>
        )}
      </div>
    </div>
  );
}

export { UploadBankQRDialogForm };
