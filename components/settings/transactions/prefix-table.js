import { TextHoverCard } from "@/components/hover-cards";
import { TrashIcon } from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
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
import {
  useAddOrDeletePrefix,
  useSerialNumbers,
} from "@/features/transaction/queries-mutations";
import { useToast } from "@/hooks/use-toast";
import { extractPrefixOptions } from "@/utils";
import React, { useState } from "react";
import { AddPrefixDialog } from "./prefix-form";
import {
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { PageActions, PageHeader } from "@/components/ui/page";
import { useTranslation } from "@/lib/next-i18next";
import { PREFIX_TYPE_TITLE_TRANS_KEY } from "@/pages/settings/feature-settings/transactions/prefix/[type]";

const PrefixTable = ({ type }) => {
  const { t } = useTranslation();
  const { data, isLoading } = useSerialNumbers();
  const prefixes = extractPrefixOptions(data?.[type], false);
  return (
    <>
      <PageHeader back title={PREFIX_TYPE_TITLE_TRANS_KEY[type]}>
        <PageActions>
          {prefixes?.length > 0 && <AddPrefixDialog type={type} />}
        </PageActions>
      </PageHeader>
      <div className="w-full mt-4">
        {isLoading || prefixes?.length > 0 ? (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>{t("prefixName")}</TableHead>
                <TableHead action>{t("action")}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                <TableSkeleton col={3} />
              ) : (
                prefixes?.map(({ prefix }) => {
                  return (
                    <TableRow key={prefix}>
                      <TableCell className="max-w-[250px]">
                        {prefix ? (
                          <TextHoverCard className="max-w-full" text={prefix} />
                        ) : (
                          TABLE_FALLBACK_TEXT
                        )}
                      </TableCell>
                      <TableCell action>
                        <DeletePrefixSection type={type} prefix={prefix} />
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        ) : (
          <PrefixEmptySection type={type} />
        )}
      </div>
    </>
  );
};

const DeletePrefixSection = ({ type, prefix }) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  const deletePrefixMutation = useAddOrDeletePrefix({
    isDeleteApi: true,
    onSuccess: () => {
      toast({
        title: t("prefixDeletedSuccessfully"),
      });
      return setShowDeleteDialog(false);
    },
    onError: ({ response }) => {
      const message = response?.data?.detail?.prefix?.[0];

      toast({
        title: message || t("somethingWentWrong"),
        intent: "destructiveOutline",
      });
    },
  });

  return (
    <>
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogTrigger asChild>
          <IconButton
            intent="ghost"
            className="text-icon-error hover:text-icon-error hover:bg-surface-error-hover"
            label="Prefix Delete Button"
          >
            <TrashIcon />
          </IconButton>
        </AlertDialogTrigger>
        <AlertDialogContentBasic
          note="deletePrefixNote"
          className="max-w-[430px]"
          descriptionClassName="mb-6"
          title={`${t("deletePrefix")}?`}
          description={`${t("deletePrefixConfirm")}`}
        >
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button size="2" intent="outline">
                {t("cancel")}
              </Button>
            </AlertDialogCancel>
            <ButtonWithLoader
              disabledAndLoading={deletePrefixMutation.isPending}
              size="2"
              intent="secondary"
              onClick={() =>
                deletePrefixMutation.mutate({
                  prefix,
                  transaction_type: type,
                })
              }
            >
              {t("yesDelete")}
            </ButtonWithLoader>
          </AlertDialogFooter>
        </AlertDialogContentBasic>
      </AlertDialog>
    </>
  );
};

const PrefixEmptySection = ({ type }) => {
  const { t } = useTranslation();

  const typeTransKeyMapping = {
    sale: "sales",
    "sale-return": "salesReturn",
    "payment-in": "paymentIn",
    estimate: "quotation",
    "sales-order": "salesOrder",
    "purchase-order": "purchaseOrder",
    "delivery-note": "deliveryNote",
  };

  const typeTitle = t(typeTransKeyMapping[type]);

  return (
    <>
      <div className="h-full py-10 flex flex-col items-center">
        <div className="w-[226px] aspect-square grid place-content-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="144"
            height="144"
            fill="none"
            viewBox="0 0 144 144"
          >
            <g>
              <g>
                <circle cx="72" cy="72" r="72" fill="#fff"></circle>
                <path
                  fill="#01AE60"
                  fillOpacity="0.224"
                  d="M33 45a12.481 12.481 0 00-9 9 12.481 12.481 0 00-9-9c4.42-1.13 7.87-4.58 9-9 1.13 4.42 4.58 7.87 9 9z"
                ></path>
                <path
                  fill="#250049"
                  fillOpacity="0.055"
                  d="M125.8 80.4a7.488 7.488 0 00-5.4 5.4 7.49 7.49 0 00-5.4-5.4 7.49 7.49 0 005.4-5.4 7.488 7.488 0 005.4 5.4z"
                ></path>
              </g>
              <g>
                <mask
                  id="mask0_12479_5918"
                  style={{ maskType: "alpha" }}
                  width="92"
                  height="92"
                  x="28"
                  y="28"
                  maskUnits="userSpaceOnUse"
                >
                  <path fill="#D9D9D9" d="M28 28H120V120H28z"></path>
                </mask>
                <g mask="url(#mask0_12479_5918)">
                  <g filter="url(#filter0_i_12479_5918)">
                    <path
                      fill="#8E8C99"
                      d="M47.817 110.341c-2.794 0-5.185-.995-7.175-2.984-1.99-1.989-2.984-4.381-2.984-7.175V47.816c0-2.794.995-5.185 2.984-7.175 1.99-1.989 4.381-2.983 7.175-2.983h52.366c2.794 0 5.185.994 7.175 2.983 1.989 1.99 2.984 4.381 2.984 7.175v20.729c0 1.547-.651 2.722-1.952 3.523-1.302.801-2.694.92-4.178.356a23.884 23.884 0 00-3.823-.881 27.664 27.664 0 00-4.04-.294c-.702 0-1.357.016-1.964.048s-1.23.112-1.868.24a9.012 9.012 0 00-1.15-.734 9.304 9.304 0 00-1.198-.427c-.48-.14-.975-.21-1.486-.21H59.317c-1.087 0-1.997.367-2.732 1.102-.734.735-1.102 1.645-1.102 2.731 0 1.086.368 1.997 1.102 2.731.735.735 1.645 1.102 2.732 1.102h19.537a25.433 25.433 0 00-3.169 3.221 26.918 26.918 0 00-2.606 3.796H59.317c-1.087 0-1.997.367-2.732 1.102-.734.735-1.102 1.645-1.102 2.732 0 1.086.368 1.996 1.102 2.73.735.736 1.645 1.103 2.732 1.103h10.812a16.686 16.686 0 00-.483 2.708 30.49 30.49 0 00-.13 2.859c0 1.097.052 2.159.156 3.186.104 1.028.285 2.027.544 2.997.356 1.519.115 2.912-.722 4.177-.838 1.265-1.998 1.898-3.482 1.898H47.817zm11.5-47.192h29.366c1.086 0 1.997-.367 2.731-1.102.735-.735 1.103-1.645 1.103-2.731 0-1.086-.368-1.997-1.102-2.731-.735-.735-1.646-1.102-2.732-1.102H59.317c-1.087 0-1.997.367-2.732 1.102-.734.734-1.102 1.645-1.102 2.73 0 1.087.368 1.997 1.102 2.732.735.735 1.645 1.102 2.732 1.102z"
                    ></path>
                  </g>
                  <g>
                    <path
                      fill="#3AB98D"
                      d="M97.167 117.333c-5.303 0-9.823-1.868-13.56-5.606C79.868 107.99 78 103.469 78 98.167c0-5.303 1.869-9.823 5.606-13.56C87.344 80.868 91.864 79 97.166 79c5.303 0 9.824 1.869 13.561 5.606 3.738 3.738 5.606 8.258 5.606 13.56 0 5.303-1.868 9.824-5.606 13.561-3.737 3.738-8.258 5.606-13.56 5.606zm-2.73-16.437v6.854c0 .728.273 1.365.82 1.91.545.546 1.182.819 1.91.819.727 0 1.364-.273 1.91-.819.546-.545.819-1.182.819-1.91v-6.854h6.854c.728 0 1.365-.273 1.91-.819.546-.546.819-1.183.819-1.91 0-.728-.273-1.365-.819-1.91-.545-.547-1.182-.82-1.91-.82h-6.854v-6.854c0-.727-.273-1.364-.819-1.91-.546-.546-1.183-.819-1.91-.819-.728 0-1.365.273-1.91.819-.547.546-.82 1.183-.82 1.91v6.854h-6.854c-.727 0-1.364.273-1.91.82-.546.545-.819 1.182-.819 1.91 0 .727.273 1.364.819 1.91.546.546 1.183.819 1.91.819h6.854z"
                    ></path>
                  </g>
                </g>
              </g>
            </g>
            <defs>
              <filter
                id="filter0_i_12479_5918"
                width="72.683"
                height="74.183"
                x="37.658"
                y="37.657"
                colorInterpolationFilters="sRGB"
                filterUnits="userSpaceOnUse"
              >
                <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
                <feBlend
                  in="SourceGraphic"
                  in2="BackgroundImageFix"
                  result="shape"
                ></feBlend>
                <feColorMatrix
                  in="SourceAlpha"
                  result="hardAlpha"
                  values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                ></feColorMatrix>
                <feOffset dy="1.5"></feOffset>
                <feGaussianBlur stdDeviation="1"></feGaussianBlur>
                <feComposite
                  in2="hardAlpha"
                  k2="-1"
                  k3="1"
                  operator="arithmetic"
                ></feComposite>
                <feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0.133 0"></feColorMatrix>
                <feBlend
                  in2="shape"
                  result="effect1_innerShadow_12479_5918"
                ></feBlend>
              </filter>
            </defs>
          </svg>
        </div>
        <EmptyHeader className="max-w-[400px]">
          <EmptyTitle className="text-20 font-semibold">
            {t("noPrefixCreatedYetFill", { type: typeTitle })}
          </EmptyTitle>
          <EmptyDescription>
            {t("addPrefixToManageInvoiceWithMultipleNo", { type: typeTitle })}
          </EmptyDescription>
          <AddPrefixDialog type={type} />
        </EmptyHeader>
      </div>
    </>
  );
};

export { PrefixTable };
