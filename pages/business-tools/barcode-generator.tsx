import { ArticeIcon, PlusIcon, RedCrossIcon } from "@/components/icons";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { Label } from "@/components/ui/label";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import { BodyMd } from "@/components/ui/typography";
import { BarcodeItemsTable } from "@/features/barcode-support/components/barcode-items-table";
import { BarcodePrintPreviewDialog } from "@/features/barcode-support/components/barcode-print-preview-dialog";
import BarcodeSwitch from "@/features/barcode-support/components/barcode-switch";

import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useEffect, useMemo, useState } from "react";
import { FormProvider, useForm, useWatch } from "react-hook-form";
import { useTranslation } from "react-i18next";

interface PrinterType {
  label: string;
  value: string;
}

interface PaperSize {
  label: string;
  value: string;
}

interface BarcodeItem {
  quantity: number | string;
}

type PaperSizes = Record<string, PaperSize[]>;

const PRINTER_TYPES: PrinterType[] = [
  { label: "regularPrinter", value: "regular" },
  { label: "labelPrinter", value: "label" },
];

const LABELS_PER_PAGE = {
  "65_labels": 65,
  "48_labels": 48,
  "24_labels": 24,
  "12_labels": 12,
  "2_labels": 2,
  "1_label": 1,
  "1_label_large": 1,
  "2_labels_small": 2,
};

export default function BarcodeGenerator() {
  const form = useForm<{ items: BarcodeItem[] }>({
    defaultValues: {
      items: [],
    },
  });

  const { t } = useTranslation();

  const PAPER_SIZES: PaperSizes = {
    regular: [
      { label: `65 ${t("labels")} (38 * 21mm)`, value: "65_labels" },
      { label: `48 ${t("labels")} (48 * 24mm)`, value: "48_labels" },
      { label: `24 ${t("labels")} (64 * 34mm)`, value: "24_labels" },
      { label: `12 ${t("labels")} (100 * 44mm)`, value: "12_labels" },
    ],
    label: [
      { label: `2 ${t("labels")} (50 * 25mm)`, value: "2_labels" },
      { label: `1 ${t("label")} (100 * 50mm)`, value: "1_label" },
      { label: `1 ${t("label")} (50 * 25mm)`, value: "1_label_large" },
      { label: `2 ${t("labels")} (38 * 25mm)`, value: "2_labels_small" },
    ],
  };

  const [selectedPrinter, setSelectedPrinter] = useState(
    PRINTER_TYPES[0].value,
  );
  const [selectedPaperSize, setSelectedPaperSize] = useState(
    PAPER_SIZES[PRINTER_TYPES[0].value][0].value,
  );
  const [includeBusinessName, setIncludeBusinessName] = useState(false);
  const [includeItemName, setIncludeItemName] = useState(false);
  const [includePrice, setIncludePrice] = useState(false);
  const [includeMRP, setIncludeMRP] = useState(false);
  const [includeCurrency, setIncludeCurrency] = useState(false);

  useEffect(() => {
    setSelectedPaperSize(PAPER_SIZES[selectedPrinter][0].value);
  }, [selectedPrinter]);

  const currentPrinterLabel = useMemo(
    () => PRINTER_TYPES.find((pt) => pt.value === selectedPrinter)?.label,
    [selectedPrinter],
  );

  const currentPaperSizes = useMemo(
    () => PAPER_SIZES[selectedPrinter],
    [selectedPrinter],
  );

  const currentPaperSizeLabel = useMemo(
    () => currentPaperSizes.find((ps) => ps.value === selectedPaperSize)?.label,
    [currentPaperSizes, selectedPaperSize],
  );

  const items = useWatch({ control: form.control, name: "items" }) || [];

  const totalLabelsNeeded = items.reduce(
    (total, item) => total + Number(item.quantity),
    0,
  );

  const pagesNeeded = useMemo(() => {
    if (totalLabelsNeeded === 0) return 0;
    const labelsPerPage = LABELS_PER_PAGE[selectedPaperSize] || 65;
    return Math.ceil(totalLabelsNeeded / labelsPerPage);
  }, [totalLabelsNeeded, selectedPaperSize]);

  return (
    <FormProvider {...form}>
      <Page>
        <PageHeader title="barcodeGenerator">
          <PageActions className="gap-4">
            <Label className="flex items-center gap-2 text-default-secondary">
              {t("printerType")}:
              <Select
                value={selectedPrinter}
                onValueChange={setSelectedPrinter}
              >
                <SelectTrigger intent="outline">
                  <SelectValue placeholder="Select Printer Type">
                    {t(currentPrinterLabel || "")}
                  </SelectValue>
                </SelectTrigger>
                <SelectContent
                  sameAsTriggerWidth={false}
                  occupyAvailableHeight={false}
                >
                  {PRINTER_TYPES.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {t(label)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Label>
            <Label className="flex items-center gap-2 text-default-secondary">
              {t("paperSize")}:
              <Select
                value={selectedPaperSize}
                onValueChange={setSelectedPaperSize}
              >
                <SelectTrigger intent="outline">
                  <SelectValue>{currentPaperSizeLabel}</SelectValue>
                </SelectTrigger>
                <SelectContent
                  sameAsTriggerWidth={false}
                  occupyAvailableHeight={false}
                >
                  {currentPaperSizes.map(({ label, value }) => (
                    <SelectItem key={value} value={value}>
                      {label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Label>
          </PageActions>
        </PageHeader>
        <section className="min-h-28 bg-secondary border border-soft rounded-5 mt-6 p-6 space-y-3">
          <BodyMd className="font-medium">{t("customizeBarcode")}:</BodyMd>
          <div className="flex gap-6">
            <BarcodeSwitch
              checked={includeBusinessName}
              onCheckedChange={setIncludeBusinessName}
              title={t("businessName")}
            />
            <BarcodeSwitch
              checked={includeItemName}
              onCheckedChange={setIncludeItemName}
              title={t("itemName")}
            />
            <BarcodeSwitch
              checked={includePrice}
              onCheckedChange={setIncludePrice}
              title={t("price")}
            />
            <BarcodeSwitch
              checked={includeMRP}
              onCheckedChange={setIncludeMRP}
              title={t("mrp")}
            />
            <BarcodeSwitch
              checked={includeCurrency}
              onCheckedChange={setIncludeCurrency}
              title={t("currency")}
            />
          </div>
        </section>
        <div className="mt-4 min-h-[calc(100vh-396px)]">
          <BarcodeItemsTable form={form} />
        </div>
      </Page>
      <div className="border-t border-border p-6 flex items-center justify-between gap-4">
        {pagesNeeded > 0 ? (
          <Badge className="text-16" size="2" intent="infoSoft">
            <ArticeIcon />{" "}
            {currentPrinterLabel === "regularPrinter" && (
              <span>{t("a4Paper")}:</span>
            )}{" "}
            {pagesNeeded}{" "}
            {pagesNeeded === 1 ? t("pageNeeded") : t("pagesNeeded")}
          </Badge>
        ) : (
          <div></div>
        )}
        <div className="flex gap-3">
          <Button
            onClick={() => {
              setSelectedPrinter(PRINTER_TYPES[0].value);
              setSelectedPaperSize(
                PAPER_SIZES[PRINTER_TYPES[0].value][0].value,
              );
              setIncludeBusinessName(false);
              setIncludeItemName(false);
              setIncludePrice(false);
              setIncludeMRP(false);
              setIncludeCurrency(false);
              form.reset({ items: [] });
            }}
            intent="outline"
          >
            {t("reset")}
          </Button>
          <BarcodePrintPreviewDialog
            items={form.watch("items")}
            includeOptions={{
              includeBusinessName,
              includeItemName,
              includePrice,
              includeMRP,
              includeCurrency,
            }}
            selectedPaperSize={selectedPaperSize}
            pagesNeeded={pagesNeeded}
          >
            <Button disabled={form.watch("items").length === 0}>
              {t("generateCode")}
            </Button>
          </BarcodePrintPreviewDialog>
        </div>
      </div>
    </FormProvider>
  );
}

DashboardLayoutWrapper(BarcodeGenerator);
