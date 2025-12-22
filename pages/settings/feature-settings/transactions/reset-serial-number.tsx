import { Button } from "@/components/ui/button";
import { Page, PageHeader } from "@/components/ui/page";
import { BodySm } from "@/components/ui/typography";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "@/lib/next-seo";
import { useState } from "react";

const buttonsList = [
  { label: "Sales", value: "sale" },
  { label: "Purchase", value: "purchase" },
  { label: "Sales Return", value: "sale-return" },
  { label: "Purchase Return", value: "purchase-return" },
  { label: "Quotation", value: "estimate" },
  { label: "Payment In", value: "payment-in" },
  { label: "Payment Out", value: "payment-out" },
  { label: "Expense", value: "expense" },
  { label: "Income", value: "income" },
];

const ResetSerialNumber = () => {
  const [activeButton, setActiveButton] = useState(buttonsList[0].value);
  const onActiveChange = (value: string) => {
    setActiveButton(value);
  };
  return (
    <>
      <NextSeo title="resetTransactionSerialNumber" />
      <Page>
        <section className="max-w-[620px] space-y-6">
          <PageHeader back title="resetTransactionSerialNumber" />

          <div className="space-y-2">
            <BodySm className="text-default font-medium">
              Select Transaction Type
            </BodySm>
            <div className="flex gap-3 p-1 flex-wrap">
              {buttonsList?.map((list) => {
                if (!list) return;
                return (
                  <Button
                    size="2"
                    key={list?.value}
                    className="flex-shrink-0"
                    onClick={() => onActiveChange(list?.value)}
                    intent={
                      list?.value === activeButton
                        ? "primaryAccentBordered"
                        : "neutralAccent"
                    }
                  >
                    {list?.label}
                  </Button>
                );
              })}
            </div>
          </div>
        </section>
      </Page>
    </>
  );
};
SettingsLayoutWrapper(ResetSerialNumber);
export default ResetSerialNumber;
