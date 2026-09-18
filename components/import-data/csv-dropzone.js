import * as XLSX from "xlsx";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { cn, sanitizeExcelValueOfObj, sheetHeaderMapper } from "@/utils";
import { BodyMd, BodySm } from "../ui/typography";
import { Button } from "../ui/button";
import { useItemBulkCreate } from "@/query-mutations/items";
import { PARTIES } from "./import-btn";
import { requiredItemColumns } from "./items/items-table";
import { toItemBulkPayload } from "./items/item-import-payload";
import { CONVERSION_RATE_DECIMAL_PLACES } from "./items/item-import-validation";
import { partyColumns } from "./parties/parties-table";
import { useShallow } from "zustand/react/shallow";
import { usePartyBulkCreate } from "@/features/parties/queries-mutations";
import { useBusinessStore } from "@/stores/business";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";
import { countries, region } from "@/config/region";

const customDropzoneMessage = {
  "file-invalid-type": {
    title: "incorrectFileFormat",
    description: "incorrectFileFormatDesc",
  },
  "file-invalid-columns": {
    title: "incorrectFileColumns",
    description: "incorrectFileColumnsDesc",
  },
  "file-too-large": {
    title: "importLimitExceeded",
    description: "importLimitExceededDesc",
  },
  "file-empty": {
    title: "emptyFile",
    description: "emptyFileDesc",
  },
  "server-error": {
    title: "serverError",
    description: "serverErrorDesc",
  },
};

const trimValue = (value) => {
  if (!value) return "";
  if (typeof value === "string") {
    return value.trim();
  }
  return value;
};

//pass size as null to keep the number as it is without rounding
const formatNumber = (num, size = 2) => {
  if (!num) return 0;
  let parsedNum =
    typeof num === "number"
      ? size === null
        ? num
        : parseFloat(parseFloat(num).toFixed(size))
      : typeof num === "string"
        ? num.trim()
        : num;

  if (
    countries[process.env.NEXT_PUBLIC_REGION]?.name === countries.indonesia.name
  ) {
    parsedNum =
      typeof parsedNum === "string"
        ? parsedNum.replace(/[,]/g, ".")
        : parsedNum;
  }

  return parsedNum;
};

//blank optional number cells stay "" so they can be told apart from 0
const formatOptionalNumber = (num, size) => {
  if (num === undefined || num === null) return "";
  if (typeof num === "string" && num.trim() === "") return "";
  return formatNumber(num, size);
};

//maxrows is 501 since header is counted as a row
function CsvDropzone({ type, populate, maxRows = 501 }) {
  const { t } = useTranslation();
  //for quantity related inputs, we access decimal places from inv settings
  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );

  const [error, setError] = useState("");
  const [data, setData] = useState([]);
  const [isLoading, setLoading] = useState(false);

  const createBulkPartyMutation = usePartyBulkCreate({
    saveData: false,
    onSuccess: (response) => {
      const responseErrors = response?.detail?.errors;
      populate(data, responseErrors);
      setLoading(false);
    },
    onError: () => {
      setError("server-error");
      setLoading(false);
    },
  });

  const createBulkItemMutation = useItemBulkCreate({
    saveData: false,
    onSuccess: (response) => {
      const responseErrors = response?.detail?.errors;
      populate(data, responseErrors);
      setLoading(false);
    },
    onError: () => {
      setError("server-error");
      setLoading(false);
    },
  });

  const onDrop = useCallback(
    (acceptedFiles, fileRejections) => {
      setError("");
      setLoading(true);

      mixpanel.trackImportAction({
        isParty: type === PARTIES,
        uploadFile: true,
      });

      if (fileRejections.length > 0) {
        const rejectionError = fileRejections[0].errors[0];
        setError(rejectionError.code);
        return setLoading(false);
      }

      const file = acceptedFiles[0];
      const reader = new FileReader();

      reader.onload = (e) => {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: "binary" });
        const sheetName = workbook.SheetNames[0];
        const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName], {
          header: 1,
          blankrows: false,
        });

        if (sheetData?.length < 2) {
          setLoading(false);
          return setError("file-empty");
        }

        if (sheetData?.length > maxRows) {
          setLoading(false);
          return setError("file-too-large");
        }

        const [sheetColumns, ...sheetDataWithoutColumns] = sheetData;

        const columnMapping = sheetColumns.reduce((acc, column, index) => {
          const trimColumn = trimValue(column).toLowerCase();
          const mappedTitle = sheetHeaderMapper(trimColumn, type);
          acc[mappedTitle] = index;
          return acc;
        }, {});

        if (type === PARTIES) {
          if (!partyColumns.every((column) => column in columnMapping)) {
            setLoading(false);
            return setError("file-invalid-type");
          }

          const payload = sheetDataWithoutColumns.map((data, index) => {
            const balanceType = trimValue(
              data[columnMapping["receivable/payable"]]
                ?.toString()
                ?.toLowerCase() || "",
            );

            const partyType =
              data[columnMapping["customer/supplier"]] || "customer";

            const openingBalance = data[columnMapping["opening balance"]];

            const adjustedOpeningBalance =
              balanceType === "payable"
                ? -Math.abs(openingBalance)
                : openingBalance;

            return sanitizeExcelValueOfObj({
              local_id: index,
              name: trimValue(data[columnMapping["party name"]]),
              phone_number: trimValue(data[columnMapping["phone number"]]),
              opening_balance: formatNumber(adjustedOpeningBalance),
              party_type: trimValue(partyType?.toLowerCase()),
              address: trimValue(data[columnMapping["address"]]) || "",
              balance_type: balanceType,
            });
          });

          setData(payload);
          createBulkPartyMutation.mutate(payload);
        } else {
          const isValidColumns = requiredItemColumns.every(
            (column) => column in columnMapping,
          );

          if (!isValidColumns) {
            setLoading(false);
            return setError("file-invalid-type");
          }

          const payload = sheetDataWithoutColumns.map((data, index) => {
            return sanitizeExcelValueOfObj({
              local_id: index,
              name: trimValue(data[columnMapping["item name"]]) || "",
              category: trimValue(data[columnMapping["category"]]) || "General",
              //prices are not rounded so that extra decimal places are reported
              sales_price: formatNumber(
                data[columnMapping["sales price"]],
                null,
              ),
              purchase_price: formatNumber(
                data[columnMapping["purchase price"]],
                null,
              ),
              code:
                trimValue(data[columnMapping["item code"]]?.toString()) || "",
              opening_stock: formatNumber(
                data[columnMapping["opening stock"]],
                inventorySettings.decimalPlaces,
              ),
              primary_unit: trimValue(
                data[columnMapping["primary unit"]]?.toString(),
              ),
              secondary_unit: trimValue(
                data[columnMapping["secondary unit"]]?.toString(),
              ),
              conversion_rate: formatOptionalNumber(
                data[columnMapping["conversion rate"]],
                CONVERSION_RATE_DECIMAL_PLACES,
              ),
              market_price: formatOptionalNumber(
                data[columnMapping["mrp price"]],
                null,
              ),
              wholesale_price: formatOptionalNumber(
                data[columnMapping["wholesale price"]],
                null,
              ),
              wholesale_quantity: formatOptionalNumber(
                data[columnMapping["min wholesale qty"]],
                inventorySettings.decimalPlaces,
              ),
              secondary_unit_sales_price: formatOptionalNumber(
                data[columnMapping["secondary unit sales price"]],
                null,
              ),
              low_stock: formatNumber(
                data[columnMapping["low stock"]],
                inventorySettings.decimalPlaces,
              ),
              hs_code: trimValue(data[columnMapping["hs code"]]) || "",
              description: trimValue(data[columnMapping["description"]] || ""),
            });
          });
          setData(payload);
          createBulkItemMutation.mutate(toItemBulkPayload(payload));
        }
      };

      reader.readAsArrayBuffer(file);
    },
    [
      type,
      maxRows,
      createBulkPartyMutation,
      createBulkItemMutation,
      inventorySettings.decimalPlaces,
    ],
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 1048576,
    accept: {
      "text/csv": [".csv", ".xlsx"],
    },
  });

  return (
    <div className="h-full" {...getRootProps()}>
      <div
        className={cn(
          "h-full bg-secondary flex flex-col items-center justify-center rounded-4 p-8 border-dashed border-border border-2",
          error && "border-error",
        )}
      >
        {isLoading ? (
          <div className="max-w-[90%] flex flex-col text-center items-center justify-center">
            <span className="animate-spin">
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
            <BodySm className="mt-[30px]">
              {`${t("uploadingAndAnalyzingFile")}...`}
            </BodySm>
          </div>
        ) : !!error ? (
          <div className="max-w-[90%] flex flex-col text-center items-center justify-center">
            <svg
              aria-hidden
              xmlns="http://www.w3.org/2000/svg"
              width="48"
              height="48"
              fill="none"
              className="text-icon-error"
              viewBox="0 0 48 48"
            >
              <mask
                id="mask0_2413_20481"
                style={{ maskType: "alpha" }}
                width="48"
                height="48"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="#D9D9D9" d="M0 0H48V48H0z"></path>
              </mask>
              <g mask="url(#mask0_2413_20481)">
                <path
                  fill="currentColor"
                  d="M24 34c.567 0 1.042-.192 1.425-.575.383-.383.575-.858.575-1.425 0-.567-.192-1.042-.575-1.425C25.042 30.192 24.567 30 24 30c-.567 0-1.042.192-1.425.575-.383.383-.575.858-.575 1.425 0 .567.192 1.042.575 1.425.383.383.858.575 1.425.575zm0-8c.567 0 1.042-.192 1.425-.575.383-.383.575-.858.575-1.425v-8c0-.567-.192-1.042-.575-1.425C25.042 14.192 24.567 14 24 14c-.567 0-1.042.192-1.425.575-.383.383-.575.858-.575 1.425v8c0 .567.192 1.042.575 1.425.383.383.858.575 1.425.575zm0 18c-2.767 0-5.367-.525-7.8-1.575-2.433-1.05-4.55-2.475-6.35-4.275-1.8-1.8-3.225-3.917-4.275-6.35C4.525 29.367 4 26.767 4 24c0-2.767.525-5.367 1.575-7.8 1.05-2.433 2.475-4.55 4.275-6.35 1.8-1.8 3.917-3.225 6.35-4.275C18.633 4.525 21.233 4 24 4c2.767 0 5.367.525 7.8 1.575 2.433 1.05 4.55 2.475 6.35 4.275 1.8 1.8 3.225 3.917 4.275 6.35C43.475 18.633 44 21.233 44 24c0 2.767-.525 5.367-1.575 7.8-1.05 2.433-2.475 4.55-4.275 6.35-1.8 1.8-3.917 3.225-6.35 4.275C29.367 43.475 26.767 44 24 44zm0-4c4.467 0 8.25-1.55 11.35-4.65C38.45 32.25 40 28.467 40 24s-1.55-8.25-4.65-11.35C32.25 9.55 28.467 8 24 8s-8.25 1.55-11.35 4.65C9.55 15.75 8 19.533 8 24s1.55 8.25 4.65 11.35C15.75 38.45 19.533 40 24 40z"
                ></path>
              </g>
            </svg>
            <BodyMd className="mt-4 font-semibold">
              {t(customDropzoneMessage[error]?.title)}
            </BodyMd>
            <BodySm className="mt-1.5 mb-4">
              {t(customDropzoneMessage[error]?.description)}
            </BodySm>
            <Button size="2" intent="outline">
              {t("uploadAgain")}
            </Button>
          </div>
        ) : (
          <>
            <svg
              className="w-10 h-10 mb-4 text-icon-active"
              aria-hidden="true"
              xmlns="http://www.w3.org/2000/svg"
              fill="none"
              viewBox="0 0 20 16"
            >
              <path
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M13 13h3a3 3 0 0 0 0-6h-.025A5.56 5.56 0 0 0 16 6.5 5.5 5.5 0 0 0 5.207 5.021C5.137 5.017 5.071 5 5 5a4 4 0 0 0 0 8h2.167M10 15V6m0 0L8 8m2-2 2 2"
              />
            </svg>
            <BodyMd className="mb-2">
              <BodyMd as="span" className="font-medium">
                {t("clickToUpload")}
              </BodyMd>{" "}
              {t("orDragAndDrop")}
            </BodyMd>
            <BodySm>{t("excelFileUploadDesc")}</BodySm>
          </>
        )}
      </div>
      <input {...getInputProps()} type="file" />
    </div>
  );
}

export { CsvDropzone };
