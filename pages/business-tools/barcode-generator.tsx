import { RedCrossIcon } from "@/components/icons";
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
import { Switch } from "@/components/ui/switch";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { BodyMd } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useEffect, useMemo, useState } from "react";

interface PrinterType {
  label: string;
  value: string;
}

interface PaperSize {
  label: string;
  value: string;
}

type PaperSizes = Record<string, PaperSize[]>;

const PRINTER_TYPES: PrinterType[] = [
  { label: "Regular Printer", value: "regular" },
  { label: "Label Printer", value: "label" },
];

const PAPER_SIZES: PaperSizes = {
  regular: [
    { label: "65 Labels (38 * 21mm)", value: "65_labels" },
    { label: "48 Labels (48 * 24mm)", value: "48_labels" },
    { label: "24 Labels (64 * 34mm)", value: "24_labels" },
    { label: "12 Labels (100 * 44mm)", value: "12_labels" },
  ],
  label: [
    { label: "2 Labels (50 * 25mm)", value: "2_labels" },
    { label: "1 Label (100 * 50mm)", value: "1_label" },
    { label: "1 Label (50 * 100mm)", value: "1_label_large" },
    { label: "2 Labels (38 * 25mm)", value: "2_labels_small" },
  ],
};

export default function BarcodeGenerator() {
  const [selectedPrinter, setSelectedPrinter] = useState(
    PRINTER_TYPES[0].value,
  );
  const [selectedPaperSize, setSelectedPaperSize] = useState(
    PAPER_SIZES[PRINTER_TYPES[0].value][0].value,
  );
  const [includeBusinessName, setIncludeBusinessName] = useState(true);
  const [includeItemName, setIncludeItemName] = useState(true);
  const [includePrice, setIncludePrice] = useState(true);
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

  return (
    <Page>
      <PageHeader title="Barcode Generator">
        <PageActions className="gap-4">
          <Label className="flex items-center gap-2 text-default-secondary">
            Printer Type:
            <Select value={selectedPrinter} onValueChange={setSelectedPrinter}>
              <SelectTrigger intent="outline">
                <SelectValue placeholder="Select Printer Type">
                  {currentPrinterLabel}
                </SelectValue>
              </SelectTrigger>
              <SelectContent
                sameAsTriggerWidth={false}
                occupyAvailableHeight={false}
                fixedContent={undefined}
              >
                {PRINTER_TYPES.map(({ label, value }) => (
                  <SelectItem key={value} value={value}>
                    {label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Label>
          <Label className="flex items-center gap-2 text-default-secondary">
            Paper Size:
            <Select
              value={selectedPaperSize}
              onValueChange={setSelectedPaperSize}
            >
              <SelectTrigger intent="outline">
                <SelectValue placeholder="Select Paper Size">
                  {currentPaperSizeLabel}
                </SelectValue>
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
        <BodyMd className="font-medium">Customize Barcode:</BodyMd>
        <div className="flex gap-6">
          <BarcodeSwitch
            checked={includeBusinessName}
            onCheckedChange={setIncludeBusinessName}
            title="Business Name"
          />
          <BarcodeSwitch
            checked={includeItemName}
            onCheckedChange={setIncludeItemName}
            title="Item Name"
          />
          <BarcodeSwitch
            checked={includePrice}
            onCheckedChange={setIncludePrice}
            title="Price"
          />
          <BarcodeSwitch
            checked={includeMRP}
            onCheckedChange={setIncludeMRP}
            title="MRP"
          />
          <BarcodeSwitch
            checked={includeCurrency}
            onCheckedChange={setIncludeCurrency}
            title="Currency"
          />
        </div>
      </section>
      <div className="mt-4">
        <BarcodeItemsTable />
      </div>
    </Page>
  );
}

const BarcodeSwitch = ({
  title,
  checked,
  onCheckedChange,
}: {
  title: string;
  checked: boolean;
  onCheckedChange: (checked: boolean) => void;
}) => {
  return (
    <Label className="flex items-center gap-2 text-default-secondary">
      <Switch checked={checked} onCheckedChange={onCheckedChange} />
      {title}
    </Label>
  );
};

const BarcodeItemsTable = () => {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>S.N</TableHead>
          <TableHead>Item</TableHead>
          <TableHead>Barcode</TableHead>
          <TableHead>Qty</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow>
          <TableCell>1</TableCell>
          <TableCell>Sample Item</TableCell>
          <TableCell>123456789012</TableCell>
          <TableCell>
            10
            <IconButton intent="ghost" aria-label="Remove Item">
              <RedCrossIcon />
            </IconButton>
          </TableCell>
        </TableRow>
      </TableBody>
    </Table>
  );
};

DashboardLayoutWrapper(BarcodeGenerator);
