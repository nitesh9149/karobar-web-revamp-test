import React from "react";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { useBusinessStore } from "@/stores/business";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import { useTranslation } from "@/lib/next-i18next";

// tax rates are stored on the business meta as a list of single key entries,
// where the key is the rate and the value its display name
// e.g. [{ "0": "VAT 0%" }, { "13": "VAT 13%" }]
type TaxRateEntry = Record<string, string>;

type TaxRate = {
  rate: string;
  name: string;
};

const extractTaxRates = (taxRate?: TaxRateEntry[]): TaxRate[] =>
  (taxRate ?? []).map((item) => {
    const rate = Object.keys(item)[0];
    return { rate, name: item[rate] };
  });

const TaxRatesTable = () => {
  const { t } = useTranslation();
  const taxRate = useBusinessStore((state: any) => state.settings?.taxRate);
  const numberFormatter = useNumberFormatter();

  const taxRates = extractTaxRates(taxRate);

  if (!taxRates.length) return <TaxRatesEmptySection />;

  return (
    <div className="w-full mt-4">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>{t("taxRateName")}</TableHead>
            <TableHead>{t("ratePercent")}</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {taxRates.map(({ rate, name }) => (
            // names are unique, rates can repeat ("VAT 100%", "GST 100%")
            <TableRow key={`${rate}-${name}`}>
              <TableCell className="max-w-[250px]">{name}</TableCell>
              <TableCell>{`${numberFormatter(rate)}%`}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
};

const TaxRatesEmptySection = () => {
  const { t } = useTranslation();

  return (
    <div className="py-10">
      <EmptyHeader>
        <EmptyTitle className="text-20 font-semibold">
          {t("noTaxRateAddedYet")}
        </EmptyTitle>
        <EmptyDescription>{t("addTaxRateToApplyOnItems")}</EmptyDescription>
      </EmptyHeader>
    </div>
  );
};

export { TaxRatesTable };
export type { TaxRate, TaxRateEntry };
