import { z } from "zod";
import { useTranslation } from "@/lib/next-i18next";

function useExpenseSchema({ isManualNumber }: { isManualNumber: boolean }) {
  const { t } = useTranslation();
  return z
    .object({
      number: z
        .object({
          prefix: z.string().optional(),
          serialNumber: z.coerce.number().optional(),
        })
        .optional(),
      manualNumber: z.string().optional(),
      date: z.coerce.date(),
      category: z.any().optional(),
      party: z.any().optional(),
      expenseItems: z.array(
        z.object({
          name: z.string().optional(),
          quantity: z.coerce.number().optional(),
          rate: z.coerce.number().optional(),
          rateType: z.string().optional(),
          discountPercent: z.any().optional(),
          discountAmount: z.coerce.number().optional(),
          taxPercent: z.string().optional(),
          // the name of the tax rate picked, as rates can repeat; only the
          // percent is sent
          taxName: z.string().optional(),
          taxAmount: z.coerce.number().optional(),
          amount: z.coerce.number().optional(),
          // kept so a row saved with item tax still sends it with item-wise
          // tax off (see `canExpenseItemCarryTax`)
          savedWithTax: z.boolean().optional(),
        }),
      ),
      discount: z.object({
        discountPercent: z.coerce.number().optional(),
        discountAmount: z.coerce.number().optional(),
      }),
      tax: z.object({
        taxPercent: z.string().optional(),
        taxName: z.string().optional(),
        taxAmount: z.coerce.number().optional(),
      }),
      charges: z.array(
        z.object({
          title: z.string().optional(),
          charge: z.coerce.number().optional(),
        }),
      ),
      roundOff: z.coerce.number().optional(),
      totalAmount: z.coerce
        .number()
        .gt(0, { message: t("totalAmountIsRequired") }),
      paidAmount: z.coerce.number().optional(),
      paymentMethod: z
        .string()
        .min(1, { message: t("paymentMethodIsRequired") }),
      note: z.string().optional(),
      imageData: z.object({
        images: z.array(z.any()).optional(),
        deletedImagesId: z.array(z.any()).optional(),
      }),
    })
    .refine((val) => val?.category?.idx, {
      message: t("expenseCategoryIsRequired"),
      path: ["category"],
    })
    .superRefine((val, ctx) => {
      if (!val.number?.serialNumber && !isManualNumber) {
        ctx.addIssue({
          path: ["number"],
          code: z.ZodIssueCode.custom,
          message: t("expenseNoIsRequired"),
        });
      }
      if (!val.manualNumber && isManualNumber) {
        ctx.addIssue({
          path: ["manualNumber"],
          code: z.ZodIssueCode.custom,
          message: t("expenseNoIsRequired"),
        });
      }
    });
}

export { useExpenseSchema };
