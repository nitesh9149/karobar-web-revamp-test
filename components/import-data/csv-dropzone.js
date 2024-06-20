import * as XLSX from "xlsx";
import { useCallback, useState } from "react";
import { useDropzone } from "react-dropzone";
import { cn, sleep } from "@/utils";
import { BodyMd, BodySm } from "../ui/typography";
import { Button } from "../ui/button";
import { usePartyBulkCreate } from "@/query-mutations/parties";
import { useItemBulkCreate } from "@/query-mutations/items";
import { PARTIES } from "./import-btn";

const customDropzoneMessage = {
  "file-invalid-type": {
    title: "Incorrect File Format",
    description:
      "It seems like the file format is incorrect. Please make sure you are uploading a valid Excel file.",
  },
  "file-too-large": {
    title: "Import Limit Exceeded",
    description:
      " It seems like the number of entries in your file exceeds your maximum limit for a single import. Please upload 500 items for each upload & try again.",
  },
  "server-error": {
    title: "Server Error",
    description: "It seems like there was an error in the server.",
  },
};

// Function to rename columns in the data before submitting
export const renameColumns = (data, columnMap) => {
  const submitData = data.map((row, i) => {
    const newRow = {};
    for (const oldKey in row) {
      const newKey = columnMap[oldKey] || oldKey;
      newRow[newKey] = row[oldKey];
    }
    newRow.local_id = i;
    if (newRow.party_type) {
      newRow.party_type = newRow.party_type.toLowerCase();
    }
    if (
      newRow.opening_balance &&
      newRow.balance_type &&
      newRow.balance_type === "Payable"
    ) {
      newRow.opening_balance = 0 - newRow.opening_balance;
    }
    return newRow;
  });
  return submitData;
};

export const partyColumnMap = {
  "Party Name": "name",
  "Phone Number": "phone_number",
  "Customer/Supplier": "party_type",
  "Opening Balance": "opening_balance",
  Address: "address",
  "Receivable/Payable": "balance_type",
};

export const itemColumnMap = {
  "Item Name": "name",
  Category: "category",
  "Sales Price": "sales_price",
  "Purchase Price": "purchase_price",
  "Opening Stock": "opening_stock",
  "Low Stock": "low_stock",
  "Item Code": "code",
  Remarks: "description",
};

function CsvDropzone({ type, populate, maxRows = 500 }) {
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
    onError: (err) => {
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
    onError: (err) => {
      setError("server-error");
      setLoading(false);
    },
  });

  const onDrop = useCallback(
    (acceptedFiles, fileRejections) => {
      setError("");
      //loading while uloading
      setLoading(true);
      //if file is invalid set appropriate error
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
        const sheetData = XLSX.utils.sheet_to_json(workbook.Sheets[sheetName]);
        if (sheetData?.length > maxRows) {
          setLoading(false);
          return setError("file-too-large");
        }
        const sheetDataWithId = sheetData.map((data, index) => {
          if (type === PARTIES) {
            return {
              ...data,
              id: index,
              "Opening Balance": data["Opening Balance"]
                ? parseFloat(parseFloat(data["Opening Balance"]).toFixed(2))
                : 0,
            };
          } else {
            return {
              ...data,
              id: index,
              "Low Stock": data["Low Stock"]
                ? Math.max(
                    0,
                    parseFloat(parseFloat(data["Low Stock"]).toFixed(2))
                  )
                : 0,
              "Opening Stock": data["Opening Stock"]
                ? Math.max(
                    0,
                    parseFloat(parseFloat(data["Opening Stock"]).toFixed(2))
                  )
                : 0,
              "Sales Price": data["Sales Price"]
                ? Math.max(
                    0,
                    parseFloat(parseFloat(data["Sales Price"]).toFixed(2))
                  )
                : 0,
              "Purchase Price": data["Purchase Price"]
                ? Math.max(
                    0,
                    parseFloat(parseFloat(data["Purchase Price"]).toFixed(2))
                  )
                : 0,
            };
          }
        });
        setData(sheetDataWithId);
        //check for errors and set them. this api doesnot update the database
        if (type === PARTIES) {
          const dataToMutate = renameColumns(sheetDataWithId, partyColumnMap);
          createBulkPartyMutation.mutate(dataToMutate);
        } else {
          const dataToMutate = renameColumns(sheetDataWithId, itemColumnMap);
          createBulkItemMutation.mutate(dataToMutate);
        }
      };
      reader.readAsArrayBuffer(file);
    },
    [maxRows, createBulkPartyMutation, createBulkItemMutation, type]
  );

  const { getRootProps, getInputProps } = useDropzone({
    onDrop,
    maxFiles: 1,
    maxSize: 10485760,
    accept: {
      "text/csv": [".csv", ".xlsx"],
    },
  });

  return (
    <div className="h-full" {...getRootProps()}>
      <div
        className={cn(
          "h-full bg-secondary flex flex-col items-center justify-center rounded-4 p-8 border-dashed border-border border-2",
          error && "border-error"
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
            <BodySm className="mt-[30px]">Uploading & Analyzing File...</BodySm>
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
              {customDropzoneMessage[error]?.title}
            </BodyMd>
            <BodySm className="mt-1.5 mb-4">
              {customDropzoneMessage[error]?.description}
            </BodySm>
            <Button size="2" intent="outline">
              Upload again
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
              <BodyMd as="span" weight="600">
                Click to upload
              </BodyMd>{" "}
              or drag and drop
            </BodyMd>
            <BodySm>
              Only excel file upto 500 entries & 10MB is supported.
            </BodySm>
          </>
        )}
      </div>
      <input {...getInputProps()} type="file" />
    </div>
  );
}

export { CsvDropzone };
