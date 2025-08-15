import React, { useEffect, useCallback, useState } from "react";
import { BodyMd, BodySm, HeadingSm } from "../../ui/typography";
import { CaretRight } from "../../icons";
import { Switch } from "../../ui/switch";
import { IconButton } from "@/components/ui/icon-button";
import {
  Dialog,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  TermsAndConditionsDialogContent,
  TermsAndConditionsForm,
} from "./terms-and-condition-form";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { cn } from "@/utils";
import {
  UploadSignatureDialogContent,
  UploadSignatureForm,
} from "./upload-signature-form";
import Link from "next/link";
import { useUpdateInvoiceSettings } from "@/query-mutations/invoice-settings";
import { debounce } from "lodash";
import { useShallow } from "zustand/react/shallow";
import { useBusinessStore } from "@/stores/business";
import { Button } from "@/components/ui/button";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import mixpanel from "@/lib/mixpanel";
import { useUserCountry } from "@/hooks/use-user-country";
import { UploadBankQRDialogForm } from "./upload-qr-dialog-form";
import { useTranslation } from "@/lib/next-i18next";
import { useThermalPrint } from "@/context/thermal-print-context";
import { JSPrintManager as JSPM } from "jsprintmanager";
import { region } from "@/config/region";

export const ManageInvoiceSettingsSection = ({ paymentMethods }) => {
  const { t } = useTranslation();
  const country = useUserCountry();
  const { mutate } = useUpdateInvoiceSettings();
  const [showUploadQr, setShowUploadQr] = useState(false);
  const [showSignatureDialog, setShowSignatureDialog] = useState(false);

  const { invoiceSettings, updateInvoiceSettings } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
      invoiceSettings: state.settings.invoiceSettings,
      updateInvoiceSettings: state.updateInvoiceSettings,
    })),
  );

  const [printType, setPrintType] = useState(invoiceSettings?.defaultPrintType);
  const [pageSizes, setPageSizes] = useState(pageSizesRegular);

  const isPermissionEditBusiness = useStaffPermissionCheck("edit_business");
  const { device, setDevice, setServices } = useThermalPrint();

  useEffect(() => {
    setPageSizes(printType === "thermal" ? pageSizesThermal : pageSizesRegular);
  }, [printType]);

  useEffect(() => {
    if (invoiceSettings?.printMode === "bluetooth" && JSPM.WS) {
      JSPM.WS.autoReconnect = false;
      JSPM.stop();
      setDevice(null);
      setServices([]);
    } else if (
      device?.gatt?.connected &&
      invoiceSettings?.printMode === "usb"
    ) {
      device?.gatt?.disconnect();
      setDevice(null);
      setServices([]);
    }
  }, [invoiceSettings?.printMode, device, setDevice, setServices]);

  function handlePrintType(type) {
    setPrintType(type);
    updateInvoiceSettings({
      defaultPrintType: type,
      printPageSize: type === "thermal" ? "inch3" : "a4",
      printMode: "bluetooth",
    });
    mutate({
      meta: {
        default_print_type: type,
        print_page_size: type === "thermal" ? "inch3" : "a4",
        print_mode: "bluetooth",
      },
    });
  }
  const customizationOptions = [
    printType === "thermal"
      ? null
      : {
          title: "Show Business Logo on Invoice",
          value: "showBusinessLogoOnInvoice",
          mutateValue: "show_business_logo_on_invoice",
          trackingName: "showBusinessLogo",
        },
    {
      title: "Show Phone Number on Invoice",
      value: "showPhoneNumberOnInvoice",
      mutateValue: "show_phone_number_on_invoice",
      trackingName: "showPhoneNumber",
    },
    {
      title: "Show Address on Invoice",
      value: "showAddressOnInvoice",
      mutateValue: "show_address_on_invoice",
      trackingName: "showAddress",
    },
    {
      title: "Show Email on Invoice",
      value: "showEmailOnInvoice",
      mutateValue: "show_email_on_invoice",
      trackingName: "showEmail",
    },

    printType === "thermal"
      ? null
      : {
          title: "Show Bank Account on Invoice",
          value: "showBankAccountOnInvoice",
          mutateValue: "show_bank_account_on_invoice",
          trackingName: "showBankAccount",
        },
    printType === "thermal"
      ? null
      : {
          title: "Select Default Account",
          value: "defaultAccount",
          mutateValue: "default_account",
        },
    {
      title: "Show Registration No. on Invoice",
      value: "showPanNumberOnInvoice",
      mutateValue: "show_pan_number_on_invoice",
      trackingName: "showRegistrationNumber",
    },
    {
      title: "Show Party Balance on Invoice",
      value: "showPartyBalanceOnInvoice",
      mutateValue: "show_party_balance_on_invoice",
      trackingName: "showPartyBalance",
    },
    // {
    //   title: "Show Item Description on Invoice",
    //   value: "showItemDescriptionOnInvoice",
    //   mutateValue: "show_item_description_on_invoice",
    // },
    // {
    //   title: "Show Item Image on Invoice",
    //   value: "showItemImageOnInvoice",
    //   mutateValue: "show_item_image_on_invoice",
    // },
    {
      title: "Show Item Unit on Invoice",
      value: "showItemUnitOnInvoice",
      mutateValue: "show_item_unit_on_invoice",
      trackingName: "showItemUnit",
    },
    printType === "thermal"
      ? null
      : {
          title: "Hide Karobar Branding",
          value: "hideKarobarBranding",
          mutateValue: "hide_karobar_branding",
          trackingName: "hideKarobarBranding",
        },
  ];

  return (
    <div className="space-y-4 w-full">
      <SettingsCardWrapper
        className="!rounded-4"
        title="selectDefaultPrintType"
        description="selectPrintTypeAsYourPreference"
      >
        <div className="flex gap-2">
          <Button
            intent={
              printType === "regular"
                ? "primaryAccentBordered"
                : "neutralAccent"
            }
            onClick={() => {
              handlePrintType("regular");
            }}
            size="2"
          >
            <PrinterIcon />
            {t("regular")}
          </Button>

          <Button
            onClick={() => {
              handlePrintType("thermal");
            }}
            size={2}
            intent={
              printType === "thermal"
                ? "primaryAccentBordered"
                : "neutralAccent"
            }
          >
            <ThermalIcon />
            {t("thermal")}
          </Button>
        </div>
      </SettingsCardWrapper>
      {/* invoices section */}
      <InvoiceSettingsSectionWrapper
        className="space-y-2"
        sectionTitle="invoices"
      >
        {printType !== "thermal" && (
          <Link href="/settings/feature-settings/invoice-print/default-styles">
            <SettingsCardWrapper
              title="defaultInvoiceStyle"
              description="manageCustomFieldForParty"
            >
              <IconButton label="Manage Invoice Styles" intent="ghost">
                <CaretRight />
              </IconButton>
            </SettingsCardWrapper>
          </Link>
        )}

        {isPermissionEditBusiness && (
          <Dialog
            open={showSignatureDialog}
            onOpenChange={setShowSignatureDialog}
          >
            <DialogTrigger asChild>
              <SettingsCardWrapper
                className="cursor-pointer"
                title="signature"
                description="addOrCreateSignatureForInvoices"
              >
                <IconButton label="Manage signature" intent="ghost">
                  <CaretRight />
                </IconButton>
              </SettingsCardWrapper>
            </DialogTrigger>
            <UploadSignatureDialogContent title="addSignatureForInvoices">
              <UploadSignatureForm
                initialvalues={{
                  showOnInvoice: invoiceSettings.showSignatureOnInvoice,
                }}
                mutate={mutate}
                updateInvoiceSetting={updateInvoiceSettings}
                onClose={() => setShowSignatureDialog(false)}
              />
            </UploadSignatureDialogContent>
          </Dialog>
        )}

        {printType !== "thermal" && (
          <Dialog open={showUploadQr} onOpenChange={setShowUploadQr}>
            <DialogTrigger asChild>
              <SettingsCardWrapper
                title="uploadBankQR"
                description="addYourQR"
                className="cursor-pointer"
              >
                <IconButton intent="ghost">
                  <CaretRight />
                </IconButton>
              </SettingsCardWrapper>
            </DialogTrigger>

            <DialogContentBordered title="uploadBankQR">
              <UploadBankQRDialogForm
                afterSuccess={() => setShowUploadQr(false)}
              />
            </DialogContentBordered>
          </Dialog>
        )}

        <Dialog>
          <DialogTrigger asChild>
            <SettingsCardWrapper
              className="cursor-pointer"
              title="termsAndConditions"
              description={`${t("thankUForDoingBusiness")}.`}
            >
              <IconButton label="Manage Terms and Conditions" intent="ghost">
                <CaretRight />
              </IconButton>
            </SettingsCardWrapper>
          </DialogTrigger>
          <TermsAndConditionsDialogContent title="termsAndConditions">
            <TermsAndConditionsForm
              mutate={mutate}
              updateInvoiceSetting={(value) => updateInvoiceSettings(value)}
              initialvalues={{
                terms: invoiceSettings.termsAndConditions,
                showOnInvoice: invoiceSettings.showTermsAndConditionOnInvoice,
              }}
            />
          </TermsAndConditionsDialogContent>
        </Dialog>
      </InvoiceSettingsSectionWrapper>
      {/* printer settings section */}
      <InvoiceSettingsSectionWrapper sectionTitle={t("printerSettings")}>
        {/* <SettingsCardWrapper
          title="Print Text Size"
          description="To adjust text size, choose from three preset options"
        >
          <Select
            defaultValue={invoiceSettings?.printTextSize || textSizes[0].value}
            onValueChange={debounce((value) => {
              updateInvoiceSettings({ printTextSize: value });
              mutate({ meta: { print_text_size: value } });
            }, 300)}
          >
            <SelectTrigger intent="ghost">
              <SelectValue placeholder="Text Size" />
            </SelectTrigger>
            <SelectContent>
              {textSizes.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
        </SettingsCardWrapper> */}
        <SettingsCardWrapper
          title="pageSize"
          description="adjustPageSizeFromOptions"
        >
          <Select
            key={invoiceSettings?.printPageSize}
            defaultValue={invoiceSettings?.printPageSize || pageSizes[0].value}
            onValueChange={(value) => {
              mixpanel.trackInvoiceSettings({ pageSize: value });
              updateInvoiceSettings({ printPageSize: value });
              mutate({ meta: { print_page_size: value } });
            }}
          >
            <SelectTrigger intent="ghost">
              <SelectValue placeholder={t("pageSize")} />
            </SelectTrigger>
            <SelectContent>
              {pageSizes.map(({ label, value }) => (
                <SelectItemWithItemText key={value} value={value}>
                  {label}
                </SelectItemWithItemText>
              ))}
            </SelectContent>
          </Select>
        </SettingsCardWrapper>

        {printType === "thermal" && (
          <SettingsCardWrapper
            title="Print Mode"
            description="Choose a print mode for your thermal printer"
            printMode={invoiceSettings?.printMode || printModeOptions[0].value}
          >
            <Select
              defaultValue={
                invoiceSettings?.printMode || printModeOptions[0].value
              }
              onValueChange={(value) => {
                updateInvoiceSettings({ printMode: value });
                mutate({ meta: { print_mode: value } });
              }}
            >
              <SelectTrigger intent="ghost">
                <SelectValue placeholder="Page Size" />
              </SelectTrigger>
              <SelectContent>
                {printModeOptions.map(({ label, value }) => (
                  <SelectItemWithItemText key={value} value={value}>
                    {label}
                  </SelectItemWithItemText>
                ))}
              </SelectContent>
            </Select>
          </SettingsCardWrapper>
        )}
      </InvoiceSettingsSectionWrapper>

      {/* customization section */}
      <InvoiceSettingsSectionWrapper sectionTitle={t("invoiceCustomization")}>
        {printType !== "thermal" && (
          <div className="w-full px-4 py-5 flex justify-between items-center">
            <BodyMd className="font-normal">{t("showBankQROnInvoice")}</BodyMd>
            <SwitchAsync
              checked={invoiceSettings.showBankQrOnInvoice}
              debouncedFn={(checked) => {
                mutate({ meta: { show_bank_qr_on_invoice: checked } });
              }}
              onCheckedChange={(checked) => {
                updateInvoiceSettings({ showBankQrOnInvoice: checked });
              }}
            />
          </div>
        )}

        {getCustomizationOptions(country, printType).map(
          ({ title, value, mutateValue, trackingName }) => (
            <div
              key={value}
              className={cn(
                value === "defaultAccount"
                  ? !invoiceSettings?.showBankAccountOnInvoice
                    ? "hidden"
                    : "w-full px-4 py-5 flex justify-between items-center"
                  : "w-full px-4 py-5 flex justify-between items-center",
              )}
            >
              {value === "defaultAccount" ? (
                <>
                  {t(title, { appName: region.appName })}
                  <Select
                    defaultValue={
                      invoiceSettings.defaultAccount ||
                      paymentMethods?.find(
                        (method) => method?.account_type === "cash",
                      )?.idx ||
                      ""
                    }
                    onValueChange={debounce((value) => {
                      updateInvoiceSettings({ defaultAccount: value });
                      mutate({ meta: { default_account: value } });
                    }, 300)}
                  >
                    <SelectTrigger intent="ghost">
                      <SelectValue placeholder={t("none")} />
                    </SelectTrigger>
                    <SelectContent>
                      {paymentMethods?.length > 0 ? (
                        paymentMethods.map(({ idx, account_name }) => {
                          return (
                            <SelectItemWithItemText key={idx} value={idx}>
                              {account_name === "Cash" ? "None" : account_name}
                            </SelectItemWithItemText>
                          );
                        })
                      ) : (
                        <div className="grid place-content-center text-14 text-default">
                          {t("noResultsFound")}
                        </div>
                      )}
                    </SelectContent>
                  </Select>
                </>
              ) : (
                <>
                  <BodyMd className="font-normal">
                    {t(title, { appName: region.appName })}
                  </BodyMd>
                  <Switch
                    aria-label={title}
                    defaultChecked={invoiceSettings?.[value]}
                    onCheckedChange={debounce((checked) => {
                      if (trackingName) {
                        mixpanel.trackInvoiceSettings({
                          [trackingName]: checked,
                        });
                      }
                      updateInvoiceSettings({ [value]: checked });
                      mutate({ meta: { [mutateValue]: checked } });
                    }, 300)}
                  />
                </>
              )}
            </div>
          ),
        )}
      </InvoiceSettingsSectionWrapper>
    </div>
  );
};

const InvoiceSettingsSectionWrapper = ({ sectionTitle, children }) => {
  const { t } = useTranslation();
  return (
    <div className="space-y-2">
      <BodyMd className="font-medium text-default-tertiary">
        {t(sectionTitle)}
      </BodyMd>
      <div className="bg-background overflow-hidden rounded-4 border border-soft divide-y divide-soft">
        {children}
      </div>
    </div>
  );
};

const SettingsCardWrapper = ({
  className,
  title,
  description,
  printMode,
  children,
  ...props
}) => {
  const { t } = useTranslation();
  return (
    <div
      {...props}
      className={cn(
        "p-4 bg-background flex justify-between items-center gap-8",
        className,
      )}
    >
      <div className="space-y-1">
        <HeadingSm>{t(title)}</HeadingSm>
        <BodySm>{t(description)}</BodySm>
        {printMode === "usb" && (
          <div className="p-2 bg-surface-info flex gap-3 rounded-4">
            <span aria-hidden className="text-icon-active">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                fill="none"
                viewBox="0 0 24 24"
              >
                <mask
                  id="mask0_6339_22486"
                  style={{ maskType: "alpha" }}
                  width="24"
                  height="24"
                  x="0"
                  y="0"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="currentColor" d="M0 0H24V24H0z"></path>
                </mask>
                <g mask="url(#mask0_6339_22486)">
                  <path
                    fill="#3E63DD"
                    d="M12 17c.283 0 .52-.096.713-.288A.968.968 0 0013 16v-4a.968.968 0 00-.287-.713A.968.968 0 0012 11a.968.968 0 00-.713.287A.968.968 0 0011 12v4c0 .283.096.52.287.712.192.192.43.288.713.288zm0-8c.283 0 .52-.096.713-.287A.967.967 0 0013 8a.967.967 0 00-.287-.713A.968.968 0 0012 7a.968.968 0 00-.713.287A.967.967 0 0011 8c0 .283.096.52.287.713.192.191.43.287.713.287zm0 13a9.738 9.738 0 01-3.9-.788 10.099 10.099 0 01-3.175-2.137c-.9-.9-1.612-1.958-2.137-3.175A9.738 9.738 0 012 12c0-1.383.263-2.683.788-3.9a10.099 10.099 0 012.137-3.175c.9-.9 1.958-1.612 3.175-2.137A9.738 9.738 0 0112 2c1.383 0 2.683.263 3.9.788a10.098 10.098 0 013.175 2.137c.9.9 1.613 1.958 2.137 3.175A9.738 9.738 0 0122 12a9.738 9.738 0 01-.788 3.9 10.098 10.098 0 01-2.137 3.175c-.9.9-1.958 1.613-3.175 2.137A9.738 9.738 0 0112 22z"
                  ></path>
                </g>
              </svg>
            </span>
            <BodySm>
              To use USB mode, download and run{" "}
              <a
                className="text-primary"
                href="https://www.neodynamic.com/downloads/jspm/?v=7"
                target="_blank"
              >
                JSPrintManager
              </a>{" "}
              before printing.
            </BodySm>
          </div>
        )}
      </div>
      {children}
    </div>
  );
};

const ThermalIcon = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
    >
      <g clipPath="url(#clip0_9684_34875)">
        <path
          d="M15.6756 8.79848C15.6212 9.82895 14.8596 11.0258 13.986 11.5313L7.13481 15.4866C7.04201 15.5379 6.96201 15.5282 6.91401 15.4705L0.39561 11.6818C0.34441 11.6497 0.31241 11.5794 0.32201 11.4833C0.443578 10.1841 1.25641 8.70584 2.33801 7.87055L7.48041 3.90898C7.75241 3.75228 8.00841 3.68178 8.23241 3.68508C8.65161 2.37944 9.58281 1.10258 10.6644 0.478516L14.9908 2.99055C13.938 3.59852 13.0292 4.82741 12.594 6.09788L15.1956 7.61458C15.1988 7.61788 15.202 7.61788 15.2052 7.62098L15.2308 7.63378C15.2244 7.63048 15.2212 7.62738 15.2148 7.62738C15.5252 7.81301 15.7076 8.21941 15.6756 8.79848Z"
          fill="#E4E8F4"
        />
        <path
          d="M15.2305 7.63637C14.9325 7.47086 14.5079 7.47003 14.0564 7.73192L8.91535 11.6931C7.83177 12.5298 7.01906 14.0077 6.89567 15.308C6.88665 15.4042 6.91977 15.4735 6.97093 15.5036L0.394136 11.684C0.342968 11.6509 0.312856 11.5816 0.321912 11.4852C0.442296 10.185 1.255 8.70702 2.33858 7.87032L7.47961 3.90917C7.9311 3.65035 8.34047 3.62625 8.63845 3.79483L15.2305 7.63637Z"
          fill="#5B5E71"
        />
        <path
          d="M0.666323 11.5477L6.79096 15.107C6.74168 15.0783 6.71349 15.0138 6.72178 14.9231C6.83487 13.7125 7.59285 12.3355 8.60171 11.5572L2.47707 7.99805C1.46821 8.77632 0.710227 10.1533 0.597139 11.3639C0.588851 11.4546 0.617043 11.5191 0.666323 11.5477Z"
          fill="#525566"
        />
        <path
          d="M10.7773 9.80851L4.79524 6.33203L2.85156 7.82963L8.83364 11.3061L10.7773 9.80851Z"
          fill="#525566"
        />
        <path
          d="M5.72371 7.14327C6.07779 7.34772 6.09648 7.78106 5.7655 8.11236C5.43462 8.44353 4.88045 8.54615 4.52637 8.3417C4.17226 8.13725 4.1536 7.70391 4.48445 7.37274C4.81542 7.04145 5.3696 6.93882 5.72371 7.14327Z"
          fill="white"
        />
        <path
          d="M5.63854 7.22879C5.94196 7.40396 5.95799 7.77532 5.67435 8.05922C5.39083 8.343 4.91595 8.43093 4.61252 8.25577C4.3091 8.08057 4.29307 7.70924 4.57662 7.42543C4.86023 7.14156 5.33511 7.05362 5.63854 7.22879Z"
          fill="#E63044"
        />
        <path
          d="M7.31551 8.08468C7.66959 8.28913 7.68828 8.72247 7.3573 9.05377C7.02642 9.38493 6.47225 9.48756 6.11817 9.28311C5.76405 9.07866 5.7454 8.64532 6.07625 8.31415C6.40725 7.98285 6.96143 7.88023 7.31551 8.08468Z"
          fill="white"
        />
        <path
          d="M7.22936 8.1702C7.53278 8.34536 7.54881 8.71672 7.26517 9.00063C6.98165 9.2844 6.50677 9.37234 6.20334 9.19717C5.89992 9.02197 5.88389 8.65064 6.16744 8.36684C6.45105 8.08296 6.92593 7.99503 7.22936 8.1702Z"
          fill="#576CFB"
        />
        <path
          d="M8.90535 9.02511C9.25943 9.22955 9.27812 9.6629 8.94714 9.9942C8.61627 10.3254 8.06209 10.428 7.70801 10.2235C7.3539 10.0191 7.33524 9.58575 7.66609 9.25458C7.9971 8.92328 8.55124 8.82066 8.90535 9.02511Z"
          fill="white"
        />
        <path
          d="M8.82018 9.1116C9.1236 9.28677 9.13964 9.65813 8.85599 9.94203C8.57247 10.2258 8.09759 10.3137 7.79416 10.1386C7.49074 9.96338 7.47471 9.59205 7.75826 9.30824C8.04187 9.02437 8.51676 8.93643 8.82018 9.1116Z"
          fill="#75CA75"
        />
        <path
          d="M15.2153 7.62618L8.63893 3.80442C8.34008 3.63626 7.93208 3.65956 7.48047 3.9203L14.0569 7.74206C14.5085 7.48132 14.9165 7.45802 15.2153 7.62618Z"
          fill="#525566"
        />
        <path
          d="M12.7365 7.60998L12.4619 7.88518L7.55566 5.05254L7.83054 4.77734L12.7365 7.60998Z"
          fill="#454755"
        />
        <path
          d="M12.3238 7.60988L7.99708 5.09548C7.99228 3.4014 9.18835 1.32972 10.6627 0.478516L14.9894 2.99292C13.515 3.84415 12.319 5.9158 12.3238 7.60988Z"
          fill="#FED57A"
        />
        <path
          d="M2.85252 12.168L2.85156 12.4928L4.19844 13.2704L4.1994 12.9459L2.85252 12.168Z"
          fill="#363A44"
        />
        <path
          d="M14.0369 7.73082L8.89513 11.6924C7.81183 12.5281 6.99794 14.0066 6.87653 15.3065C6.85973 15.4909 6.98316 15.5745 7.13497 15.4868L13.986 11.5314C14.8585 11.0277 15.6212 9.83079 15.6761 8.7994C15.7071 8.20858 15.5173 7.79844 15.1953 7.61498C14.8965 7.44682 14.4885 7.47009 14.0369 7.73082Z"
          fill="#474B59"
        />
        <path
          d="M7.20703 15.0976C7.39398 13.9268 8.13913 12.656 9.07916 11.9305L14.2043 7.98178C14.4054 7.86843 14.6003 7.80859 14.7684 7.80859C14.8733 7.80859 14.9674 7.83167 15.0482 7.87711C15.2793 8.00879 15.3992 8.33941 15.3757 8.78331C15.3275 9.69224 14.637 10.808 13.836 11.2705L7.20703 15.0976Z"
          fill="#E4E8F4"
        />
      </g>
      <defs>
        <clipPath id="clip0_9684_34875">
          <rect width="16" height="16" fill="white" />
        </clipPath>
      </defs>
    </svg>
  );
};

const PrinterIcon = () => {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
    >
      <path
        d="M15.2092 11.6756L14.0578 11.0054C13.8694 11.6711 13.3282 12.222 12.4322 12.222C10.1605 12.222 10.1641 8.69691 12.4322 8.69691C13.2922 8.69691 13.8254 9.20227 14.0337 9.82989L14.0835 9.80091V6.68846C14.0925 5.79185 13.4586 4.70506 12.6767 4.25525L7.9096 1.49902L0.800161 5.63789L0.797143 5.63487L0.788086 10.3715L6.96469 13.9368V13.9428L6.99971 13.9223C6.66794 12.8937 7.20348 11.5464 8.60575 11.5464C10.0871 11.5464 10.6003 13.0444 10.1499 14.0871L10.862 14.5013L15.2122 11.9896V11.6756H15.2092Z"
        fill="#4C5C75"
      />
      <path
        d="M5.56394 8.38586C6.34703 8.83778 6.97556 9.92609 6.97314 10.8212L6.9671 13.9385L0.788086 10.3714L0.798652 5.63477L5.56454 8.38556L5.56394 8.38586Z"
        fill="#1D2943"
      />
      <path
        d="M14.0829 6.68846V9.80091L13.6663 10.0424V10.0454L13.2074 10.3111L13.1108 10.3654L8.45574 13.0734L8.35914 13.1307L8.29272 13.17L7.54103 13.6077L6.96442 13.9428L6.97046 10.8213C6.9765 9.9277 6.34555 8.83789 5.56367 8.38808L0.796875 5.63789L7.90933 1.49902L12.6761 4.25525C13.458 4.70506 14.092 5.79185 14.0829 6.68846Z"
        fill="#4C5C75"
      />
      <path
        d="M13.6658 6.70873V10.0446L13.207 10.3102L13.1104 10.3646L8.45526 13.0725L8.35866 13.1299L8.29224 13.1691L7.54054 13.6068V10.7057C7.54658 9.6793 6.84621 8.46873 5.94658 7.94948L1.73828 5.52231L7.86658 1.95703L12.4432 4.60156C13.1104 4.98797 13.6719 5.95401 13.6658 6.70873Z"
        fill="#E3E7F0"
      />
      <path
        d="M7.75986 2.57422L2.80469 5.45422L3.44288 5.82252L8.39835 2.94282L7.75986 2.57422Z"
        fill="#C9CEE2"
      />
      <path
        d="M11.4355 4.69672L8.39883 2.94336L3.44336 5.82306L6.48004 7.57642L11.4355 4.69672Z"
        fill="#B0B8CF"
      />
      <path
        d="M4.20508 5.76616L7.73504 3.71484L9.98078 5.01145L6.45081 7.06277L4.20508 5.76616Z"
        fill="white"
      />
      <path
        d="M7.75977 2.57422V3.31777L11.4349 4.69618L7.75977 2.57422Z"
        fill="#9EA9C9"
      />
      <path
        d="M11.1084 6.16983C11.297 6.06115 11.5536 6.16138 11.6819 6.39413C11.8099 6.62659 11.7613 6.90342 11.5727 7.0124C11.384 7.12108 11.1274 7.02085 10.9991 6.7884C10.8711 6.55564 10.92 6.27881 11.1084 6.16983Z"
        fill="#F45170"
      />
      <path
        d="M12.0909 5.59659C12.2793 5.48791 12.5362 5.58814 12.6645 5.82089C12.7925 6.05334 12.7436 6.33048 12.5552 6.43915C12.3665 6.54783 12.1099 6.44791 11.9816 6.21515C11.8533 5.9824 11.9025 5.70557 12.0909 5.59659Z"
        fill="#FEBC1F"
      />
      <path
        d="M6.07813 5.97886C6.07722 5.81585 6.18983 5.66792 6.37398 5.56075C6.55783 5.45388 6.81292 5.38807 7.09337 5.38868C7.09639 5.71441 6.64145 5.97856 6.07813 5.97886Z"
        fill="#FFD06C"
      />
      <path
        d="M7.39383 5.80528C7.20877 5.69872 7.09435 5.5511 7.09375 5.38868C7.3745 5.38778 7.6302 5.45359 7.81526 5.56076C8.00032 5.66732 8.11473 5.81525 8.11564 5.97827C7.83398 5.97827 7.57888 5.91245 7.39413 5.80559L7.39383 5.80528Z"
        fill="#78E75A"
      />
      <path
        d="M6.37234 5.21604C6.18728 5.10917 6.07287 4.96155 6.07227 4.79883C6.35302 4.79823 6.60872 4.86404 6.79378 4.97091C6.97883 5.07778 7.09325 5.2257 7.09415 5.38872C6.81249 5.38872 6.5571 5.32261 6.37234 5.21604Z"
        fill="#F45170"
      />
      <path
        d="M7.09376 5.38902C7.09285 5.2257 7.20545 5.07778 7.3896 4.97091C7.57345 4.86404 7.82855 4.79823 8.109 4.79883C8.11202 5.12457 7.65708 5.38902 7.09376 5.38902Z"
        fill="#B28AFD"
      />
      <path
        d="M13.1065 8.87988L11.8262 9.61951L13.1116 10.3615L13.1065 8.87988Z"
        fill="#1D2943"
      />
      <path
        d="M11.8265 9.61914L8.4502 11.5693L8.45774 13.0724L13.1162 10.3636L13.1095 10.36L11.8265 9.61914Z"
        fill="#4C5C75"
      />
      <path
        d="M10.8631 14.1879V14.5L8.42987 13.0872L8.36044 13.0449L8.35742 12.8351L8.45704 12.7871L10.8631 14.1879Z"
        fill="#B0B8CF"
      />
      <path
        d="M10.8623 14.1869L10.8632 14.5012L15.2119 11.991L15.211 11.6768L10.8623 14.1869Z"
        fill="#9EA9C9"
      />
      <path
        d="M15.2101 11.6758L10.8633 14.1878L8.45722 12.7871L8.3576 12.7328L8.35156 10.6195L10.8811 9.16113L11.7867 9.68642L15.2101 11.6758Z"
        fill="#C9CEE2"
      />
      <path
        d="M8.45088 11.4576L8.44786 10.4954C8.44726 10.2539 8.61783 9.95809 8.82824 9.83673L12.7691 7.56201C12.8621 7.50798 12.9472 7.49801 13.0088 7.53333C13.0694 7.56835 13.1033 7.64594 13.1036 7.7522L13.1066 8.76956L8.45088 11.4576ZM13.1999 7.75039C13.1999 7.6085 13.1485 7.50284 13.058 7.4485C12.9644 7.39718 12.8436 7.40624 12.7199 7.47869L8.78024 9.7519C8.54175 9.89077 8.35156 10.2228 8.35156 10.4945V10.5761L8.3576 12.6893L8.36062 13.0455V13.13L8.43005 13.0877L8.45722 13.0727V12.7436L8.45119 11.5693L11.3463 9.89681L13.1063 8.87945L13.1123 10.3647L13.2089 10.311L13.1999 7.75039Z"
        fill="#4C5C75"
      />
      <path
        d="M8.212 11.5957L8.20899 10.5349C8.20838 10.2683 8.39616 9.94255 8.62861 9.80852L12.9743 7.29984C13.0769 7.24006 13.1708 7.22889 13.2387 7.26814C13.3057 7.30648 13.3429 7.39221 13.3432 7.50935L13.3462 8.63146L8.212 11.5957Z"
        fill="#E3E7F0"
      />
      <path
        d="M5.57966 9.51088C5.46382 9.51108 5.34916 9.5341 5.24222 9.57864C5.13529 9.62318 5.03818 9.68836 4.95646 9.77045C4.87473 9.85255 4.80998 9.94994 4.76592 10.0571C4.72186 10.1642 4.69934 10.279 4.69966 10.3948C4.69966 10.1503 4.60094 9.92899 4.43913 9.77141C4.35792 9.68842 4.26086 9.62259 4.15372 9.57784C4.04658 9.53308 3.93154 9.51031 3.81543 9.51088C3.93154 9.51146 4.04659 9.4887 4.15373 9.44394C4.26088 9.39919 4.35793 9.33335 4.43913 9.25035C4.52208 9.16918 4.58789 9.07217 4.63264 8.96508C4.67739 8.858 4.70018 8.74301 4.69966 8.62695C4.69966 8.87148 4.79807 9.09246 4.95626 9.25035C5.0379 9.33268 5.135 9.39807 5.24198 9.44278C5.34896 9.48749 5.46371 9.51063 5.57966 9.51088Z"
        fill="white"
      />
    </svg>
  );
};

function getCustomizationOptions(country, printType) {
  return [
    printType === "thermal"
      ? null
      : {
          title: "showBusinessLogoOnInvoice",
          value: "showBusinessLogoOnInvoice",
          mutateValue: "show_business_logo_on_invoice",
          trackingName: "showBusinessLogo",
        },
    {
      title: "showPhoneNumberOnInvoice",
      value: "showPhoneNumberOnInvoice",
      mutateValue: "show_phone_number_on_invoice",
      trackingName: "showPhoneNumber",
    },
    {
      title: "showAddressOnInvoice",
      value: "showAddressOnInvoice",
      mutateValue: "show_address_on_invoice",
      trackingName: "showAddress",
    },
    {
      title: "showEmailOnInvoice",
      value: "showEmailOnInvoice",
      mutateValue: "show_email_on_invoice",
      trackingName: "showEmail",
    },

    printType === "thermal"
      ? null
      : {
          title: "showBankAccountOnInvoice",
          value: "showBankAccountOnInvoice",
          mutateValue: "show_bank_account_on_invoice",
          trackingName: "showBankAccount",
        },
    printType === "thermal"
      ? null
      : {
          title: "selectDefaultAccount",
          value: "defaultAccount",
          mutateValue: "default_account",
        },
    {
      title: "showRegNoOnInvoice",
      value: "showPanNumberOnInvoice",
      mutateValue: "show_pan_number_on_invoice",
      trackingName: "showRegistrationNumber",
    },
    {
      title: "showPartyBalanceOnInvoice",
      value: "showPartyBalanceOnInvoice",
      mutateValue: "show_party_balance_on_invoice",
      trackingName: "showPartyBalance",
    },
    // {
    //   title: "Show Item Description on Invoice",
    //   value: "showItemDescriptionOnInvoice",
    //   mutateValue: "show_item_description_on_invoice",
    // },
    // {
    //   title: "Show Item Image on Invoice",
    //   value: "showItemImageOnInvoice",
    //   mutateValue: "show_item_image_on_invoice",
    // },
    {
      title: "showItemUnitOnInvoice",
      value: "showItemUnitOnInvoice",
      mutateValue: "show_item_unit_on_invoice",
      trackingName: "showItemUnit",
    },
    country.showHSCode
      ? {
          title: "hideHSCodeOnInvoice",
          value: "hideHsCodeOnInvoice",
          mutateValue: "hide_hs_code_on_invoice",
          trackingName: "hideHsCodeOnInvoice",
        }
      : null,
    {},
    printType === "thermal"
      ? null
      : {
          title: "hideBrandingFill",
          value: "hideBrandingFill",
          mutateValue: "hide_karobar_branding",
          trackingName: "hideKarobarBranding",
        },
  ].filter(Boolean);
}

const textSizes = [
  { label: "Small", value: "small" },
  { label: "Medium", value: "medium" },
  { label: "Large", value: "large" },
];

const pageSizesRegular = [
  { label: "A4 (210 x 297 mm)", value: "a4" },
  { label: "A5 (148 x 210 mm)", value: "a5" },
];

const printModeOptions = [
  { label: "Bluetooth", value: "bluetooth" },
  { label: "USB", value: "usb" },
];

const pageSizesThermal = [
  { label: "2 inch (58 mm)", value: "inch2" },
  { label: "3 inch (80 mm)", value: "inch3" },
];

function SwitchAsync({ checked, debouncedFn, onCheckedChange }) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const cb = useCallback(
    debounce((fn) => {
      fn?.();
    }, 500),
    [],
  );

  return (
    <Switch
      checked={checked}
      onCheckedChange={(checked) => {
        onCheckedChange(checked);
        cb(() => {
          debouncedFn(checked);
        });
      }}
    />
  );
}
