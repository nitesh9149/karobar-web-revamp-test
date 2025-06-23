import { TrashIconRed } from "@/components/icons";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import { UnitsInputWIthSelect } from "@/components/inventory/add-item/low-stock-section";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input, PositiveDecimalInput } from "@/components/ui/input";
import { BodyMd } from "@/components/ui/typography";
import { useForm } from "react-hook-form";

const EditBillingItemDialog = ({ children }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered title="Edit Billing Item Details">
        <div>
          <EditBillingItemForm />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};

const EditBillingItemForm = () => {
  const form = useForm({
    defaultValues: {
      name: "",
      quantity: {
        stock: "",
        type: "primary",
      },
      rate: {
        price: "",
      },
      discount: {
        discountPercent: "",
        discountAmount: "",
      },
    },
  });
  const primaryUnit = false;
  const secondaryUnit = true;
  return (
    <Form {...form}>
      <form>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Item Name</FormLabel>
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="Enter item name"
                      autoComplete="off"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Quantity</FormLabel>
                    {primaryUnit && secondaryUnit ? (
                      <UnitsInputWIthSelect
                        intent="transparent"
                        value={value}
                        onChange={onChange}
                        // onInputChange={(val) =>
                        //   onChange({ ...value, stock: val })
                        // }
                        // onSelectChange={(val) => {
                        //   onChange({ ...value, type: val });
                        //   if (val === "secondary") {
                        //     //if the type is secondary use secondary_unit_Sales_price else sales or purchase_price divided by conversion_rate
                        //     const updateRate =
                        //       type === "add"
                        //         ? Number(item?.purchase_price) > 0
                        //           ? Number(item.purchase_price) /
                        //             Number(item?.conversion_rate || 1)
                        //           : 0
                        //         : Number(item?.secondary_unit_sales_price) > 0
                        //           ? Number(item.secondary_unit_sales_price)
                        //           : Number(item?.sales_price) > 0
                        //             ? Number(item.sales_price) /
                        //               Number(item?.conversion_rate || 1)
                        //             : 0;
                        //     form.setValue(
                        //       "rate",
                        //       parseFloat(updateRate.toFixed(2))
                        //     );
                        //   } else {
                        //     form.setValue(
                        //       "rate",
                        //       type === "add"
                        //         ? Number(item?.purchase_price ?? 0)
                        //         : Number(item?.sales_price ?? 0)
                        //     );
                        //   }
                        // }}
                        // conversionRate={item?.conversion_rate || 1}
                        // options={[
                        //   {
                        //     value: "primary",
                        //     label: item?.primary_unit_title,
                        //   },
                        //   {
                        //     value: "secondary",
                        //     label: item?.secondary_unit_title,
                        //   },
                        // ]}
                        {...rest}
                      />
                    ) : (
                      <FormControl>
                        <PositiveDecimalInput
                          intent="transparent"
                          value={value.stock}
                          onChange={(val) => onChange({ ...value, stock: val })}
                          {...rest}
                        />
                      </FormControl>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rate"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Sales Price</FormLabel>
                    <FormControl>
                      <PositiveDecimalInput
                        value={value.price}
                        intent="transparent"
                        onChange={(val) => onChange({ ...value, price: val })}
                        startIcon="Rs. "
                        // endIcon={primaryShort && `/${primaryShort}`}
                        {...rest}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="discount"
              render={({ field: { value, onChange } }) => (
                <FormItem>
                  <FormLabel className="font-normal text-16 flex-shrink-0">
                    Discount
                  </FormLabel>

                  <div className="flex items-center gap-2">
                    <FormControl>
                      <PositiveDecimalInput
                        endIcon="%"
                        intent="transparent"
                        containerClassName="w-[60%]"
                        value={value.discountPercent}
                        onChange={(value) => {
                          const discountValue =
                            Number(value) <= 100 ? value : 100;

                          onChange({
                            discountAmount:
                              Number(
                                (
                                  subtotal *
                                  (Number(discountValue) / 100)
                                ).toFixed(2),
                              ) || "",
                            discountPercent: discountValue,
                          });
                        }}
                      />
                    </FormControl>

                    <span className="material-symbols-outlined text-icon-primary !text-18">
                      link
                    </span>
                    <FormControl>
                      <InputWithCurrencyPrefix
                        intent="transparent"
                        // value={value.discountAmount}
                        // onChange={(value) => {
                        //   if (subtotal) {
                        //     let discountPercentValue = value
                        //       ? Number(((value / subtotal) * 100).toFixed(2))
                        //       : "";
                        //     if (Number(discountPercentValue) >= 100) {
                        //       discountPercentValue = 100;
                        //       value = subtotal;
                        //     }
                        //     onChange({
                        //       discountPercent: discountPercentValue,
                        //       discountAmount: value,
                        //     });
                        //   }
                        // }}
                      />
                    </FormControl>
                  </div>
                </FormItem>
              )}
            />
            <div className="bg-surface-disabled p-3 rounded-4 flex justify-between">
              <BodyMd>Total Amount:</BodyMd>
              <BodyMd className="font-medium">Rs. 300</BodyMd>
            </div>
            <DialogFooterBordered className="justify-between">
              <Button
                iconStart={TrashIconRed}
                intent="ghost"
                className="text-error"
              >
                Remove
              </Button>
              <div className="flex items-center gap-3">
                <DialogClose asChild>
                  <Button intent="outline">Cancel</Button>
                </DialogClose>

                <Button type="submit">Save Item</Button>
              </div>
            </DialogFooterBordered>
          </div>
        </DialogContentBorderedScrollableArea>
      </form>
    </Form>
  );
};
export { EditBillingItemDialog };
