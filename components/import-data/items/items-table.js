import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tooltip, TooltipTrigger } from "@radix-ui/react-tooltip";
import { TooltipContent } from "@/components/ui/tooltip";
import { IconButton } from "@/components/ui/icon-button";
import {
  ImportItemDetailForm,
  ImportItemDetailModal,
} from "./import-item-detail-modal";
import { EditIcon, TrashIcon } from "@/components/icons";
import { TABLE_FALLBACK_TEXT } from "@/data/constants";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { ImportEmptySection } from "../import-empty-section";
import { useQuantityFormatter } from "@/hooks/use-quantity-formatter";
import { ImportDataHoverCard } from "../parties/parties-table";
import { useTranslation } from "@/lib/next-i18next";
import { countries } from "@/config/region";

const itemRegionHeaderMap = {
  indonesia: {
    "nama barang": "item name",
    kategori: "category",
    "harga jual": "sales price",
    "harga beli": "purchase price",
    "stok awal": "opening stock",
    "jumlah stok menipis": "low stock",
    "kode barang": "item code",
    deskripsi: "description",
  },
  bangladesh: {
    "item name": "item name",
    category: "category",
    "sales price": "sales price",
    "purchase price": "purchase price",
    "opening stock": "opening stock",
    "low stock": "low stock",
    "item code": "item code",
    description: "description",
  },
  nepal: {
    "item name": "item name",
    category: "category",
    "sales price": "sales price",
    "purchase price": "purchase price",
    "opening stock": "opening stock",
    "low stock": "low stock",
    "item code": "item code",
    "hs code": "hs code",
    description: "description",
  },
};

const showItemHSCode = !!countries[process.env.NEXT_PUBLIC_REGION]?.showHSCode;

let itemColumns = [
  "item name",
  "category",
  "sales price",
  "purchase price",
  "item code",
  "opening stock",
  "primary unit",
  "secondary unit",
  "conversion rate",
  "mrp price",
  "wholesale price",
  "min wholesale qty",
  "secondary unit sales price",
  "low stock",
  "hs code",
  "description",
];

//columns that must be present in the uploaded file, newer columns are optional
//so that files made from the older sample can still be imported
let requiredItemColumns = [
  "item name",
  "category",
  "sales price",
  "purchase price",
  "opening stock",
  "low stock",
  "item code",
  "hs code",
  "description",
];

if (!showItemHSCode) {
  itemColumns = itemColumns.filter((col) => col !== "hs code");
  requiredItemColumns = requiredItemColumns.filter((col) => col !== "hs code");
}

const itemColumnMap = {
  "item name": "name",
  category: "category",
  "sales price": "sales_price",
  "purchase price": "purchase_price",
  "item code": "code",
  "opening stock": "opening_stock",
  "primary unit": "primary_unit",
  "secondary unit": "secondary_unit",
  "conversion rate": "conversion_rate",
  "mrp price": "market_price",
  "wholesale price": "wholesale_price",
  "min wholesale qty": "wholesale_quantity",
  "secondary unit sales price": "secondary_unit_sales_price",
  "low stock": "low_stock",
  "hs code": "hs_code",
  description: "description",
};

const itemColumnTransKeyMapping = {
  "item name": "itemName",
  category: "category",
  "sales price": "salesPrice",
  "purchase price": "purchasePrice",
  "item code": "itemCode",
  "opening stock": "openingStock",
  "primary unit": "primaryUnit",
  "secondary unit": "secondaryUnit",
  "conversion rate": "conversionRate",
  "mrp price": "mrpPrice",
  "wholesale price": "wholesalePrice",
  "min wholesale qty": "minWholesaleQuantity",
  "secondary unit sales price": "secondaryUnitSalePrice",
  "low stock": "lowStock",
  "hs code": "hsCode",
  description: "description",
};

const priceColumns = [
  "sales price",
  "purchase price",
  "mrp price",
  "wholesale price",
  "secondary unit sales price",
];

const quantityColumns = [
  "opening stock",
  "conversion rate",
  "min wholesale qty",
  "low stock",
];

function ItemsTable({ data, deleteRow, updateRow, isError }) {
  const { t } = useTranslation();

  if (!data?.length) return <ImportEmptySection isError={isError} />;
  return (
    <Table>
      <TableHeader>
        <TableRow>
          {itemColumns.map((column) => (
            <TableHead key={column}>
              {t(itemColumnTransKeyMapping[column])}
            </TableHead>
          ))}
          <TableHead>{t("action")}</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {data.map((row) => (
          <ItemRow
            key={row.local_id}
            row={row}
            updateRow={updateRow}
            deleteRow={deleteRow}
          />
        ))}
      </TableBody>
    </Table>
  );
}

const ItemRow = ({ row, updateRow, deleteRow }) => {
  const [isModalOpen, setModalOpen] = useState(false);
  const currencyFormatter = useCurrencyPositionFormatter();
  const quantityFormatter = useQuantityFormatter();

  return (
    <>
      <TableRow className="cursor-pointer" onClick={() => setModalOpen(true)}>
        {itemColumns.map((column) => {
          const rowKey = itemColumnMap[column];
          const cell = row[rowKey];
          const isCellEmpty =
            cell === "" || cell === null || cell === undefined;
          return (
            <TableCell key={column} className="text-nowrap">
              {cell && typeof cell === "object" ? (
                <Tooltip>
                  <TooltipTrigger asChild>
                    <button className="flex items-center gap-2 text-icon-error">
                      <span>
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="14"
                          height="14"
                          viewBox="0 0 14 14"
                          fill="none"
                        >
                          <path
                            d="M7.20036 10.333C7.38925 10.333 7.54758 10.2691 7.67536 10.1413C7.80314 10.0136 7.86702 9.85523 7.86702 9.66634C7.86702 9.47745 7.80314 9.31912 7.67536 9.19134C7.54758 9.06356 7.38925 8.99967 7.20036 8.99967C7.01147 8.99967 6.85314 9.06356 6.72536 9.19134C6.59758 9.31912 6.53369 9.47745 6.53369 9.66634C6.53369 9.85523 6.59758 10.0136 6.72536 10.1413C6.85314 10.2691 7.01147 10.333 7.20036 10.333ZM7.20036 7.66634C7.38925 7.66634 7.54758 7.60245 7.67536 7.47468C7.80314 7.3469 7.86702 7.18856 7.86702 6.99967V4.33301C7.86702 4.14412 7.80314 3.98579 7.67536 3.85801C7.54758 3.73023 7.38925 3.66634 7.20036 3.66634C7.01147 3.66634 6.85314 3.73023 6.72536 3.85801C6.59758 3.98579 6.53369 4.14412 6.53369 4.33301V6.99967C6.53369 7.18856 6.59758 7.3469 6.72536 7.47468C6.85314 7.60245 7.01147 7.66634 7.20036 7.66634ZM7.20036 13.6663C6.27814 13.6663 5.41147 13.4913 4.60036 13.1413C3.78925 12.7913 3.08369 12.3163 2.48369 11.7163C1.88369 11.1163 1.40869 10.4108 1.05869 9.59968C0.708691 8.78856 0.533691 7.9219 0.533691 6.99967C0.533691 6.07745 0.708691 5.21079 1.05869 4.39967C1.40869 3.58856 1.88369 2.88301 2.48369 2.28301C3.08369 1.68301 3.78925 1.20801 4.60036 0.858008C5.41147 0.508008 6.27814 0.333008 7.20036 0.333008C8.12258 0.333008 8.98925 0.508008 9.80036 0.858008C10.6115 1.20801 11.317 1.68301 11.917 2.28301C12.517 2.88301 12.992 3.58856 13.342 4.39967C13.692 5.21079 13.867 6.07745 13.867 6.99967C13.867 7.9219 13.692 8.78856 13.342 9.59968C12.992 10.4108 12.517 11.1163 11.917 11.7163C11.317 12.3163 10.6115 12.7913 9.80036 13.1413C8.98925 13.4913 8.12258 13.6663 7.20036 13.6663ZM7.20036 12.333C8.68925 12.333 9.95036 11.8163 10.9837 10.783C12.017 9.74967 12.5337 8.48856 12.5337 6.99967C12.5337 5.51079 12.017 4.24967 10.9837 3.21634C9.95036 2.18301 8.68925 1.66634 7.20036 1.66634C5.71147 1.66634 4.45036 2.18301 3.41703 3.21634C2.38369 4.24967 1.86702 5.51079 1.86702 6.99967C1.86702 8.48856 2.38369 9.74967 3.41703 10.783C4.45036 11.8163 5.71147 12.333 7.20036 12.333Z"
                            fill="currentColor"
                          />
                        </svg>
                      </span>
                      <span className="max-w-[200px] truncate">
                        {cell.title}
                      </span>
                    </button>
                  </TooltipTrigger>
                  <TooltipContent
                    intent="error"
                    className="max-w-40 text-wrap"
                    title={cell.message}
                  />
                </Tooltip>
              ) : isCellEmpty ? (
                TABLE_FALLBACK_TEXT
              ) : column === "item name" || column === "description" ? (
                <ImportDataHoverCard name={cell} />
              ) : priceColumns.includes(column) ? (
                currencyFormatter(cell)
              ) : quantityColumns.includes(column) ? (
                quantityFormatter(cell)
              ) : (
                cell
              )}
            </TableCell>
          );
        })}
        <TableCell>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                label="Edit Item"
                intent="neutralSoft"
                className="bg-transparent"
                onClick={() => setModalOpen(true)}
              >
                <EditIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title="editItem" />
          </Tooltip>
          <Tooltip>
            <TooltipTrigger asChild>
              <IconButton
                intent="neutralSoft"
                label="Delete Item"
                onClick={(e) => {
                  e.stopPropagation();
                  deleteRow(row.local_id);
                }}
                className="bg-transparent hover:text-icon-error text-icon-error"
              >
                <TrashIcon />
              </IconButton>
            </TooltipTrigger>
            <TooltipContent title="deleteItem" />
          </Tooltip>
        </TableCell>
      </TableRow>
      <Dialog open={isModalOpen} onOpenChange={setModalOpen}>
        <ImportItemDetailModal>
          <ImportItemDetailForm
            afterSubmit={() => setModalOpen(false)}
            rowId={row.local_id}
            itemData={row}
            updateRow={updateRow}
            deleteRow={deleteRow}
          />
        </ImportItemDetailModal>
      </Dialog>
    </>
  );
};

export { ItemsTable, itemRegionHeaderMap, itemColumns, requiredItemColumns };
