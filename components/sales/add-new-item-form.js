import { useForm } from "react-hook-form";
import { Button, ButtonWithLoader } from "../ui/button";
import {
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "../ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Input, PositiveDecimalInput } from "../ui/input";
import { Label } from "../ui/label";
import { ButtonRadioGroup, ButtonRadioItem } from "../ui/button-radio-group";
import { PricesDropdownInput } from "../inventory/add-item/add-item-form";
import { cn } from "@/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useAllInventoryUnits } from "@/query-mutations/inventory";
import { ItemCategoriesCombobox } from "../inventory/item-categories-combobox";

const AddNewItemDialogContent = ({ title, children, ...props }) => {
  return (
    <DialogContentBordered className="max-w-[600px]" title={title} {...props}>
      {children}
    </DialogContentBordered>
  );
};

const AddnewItemForm = ({ initialvalues, isEditMode = false, settings, ...props }) => {
  const form = useForm({
    defaultValues: {
      name: initialvalues?.name || "",
      category: initialvalues?.category || "",
      itemType: initialvalues?.item_type || itemTypes[0].value,
      primaryUnit: initialvalues?.primaryUnit || "",
      secondaryUnit: initialvalues?.secondaryUnit || "",
      conversionRate: initialvalues?.conversionRate || 1,
      salesPrice: {
        price: initialvalues?.sales_price || "",
        taxType:
          initialvalues?.sales_price_with_tax === true ? "with" : "without",
      },
      purchasePrice: {
        price: initialvalues?.purchase_price || "",
        taxType:
          initialvalues?.purchase_price_with_tax === true ? "with" : "without",
      },
    },
  });
  const [watchPrimaryUnit, watchSecondaryUnit] = form.watch([
    "primaryUnit",
    "secondaryUnit",
  ]);
  const { data: units } = useAllInventoryUnits();
  const primaryShort =
    units?.find((unit) => unit?.idx === watchPrimaryUnit)?.short || "";
  const secondaryShort =
    units?.find((unit) => unit?.idx === watchSecondaryUnit)?.short || "";
  const watchItemType = form.watch("itemType");
  
  function onSubmit(values) {
    console.log(values);
  }
  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item Name</FormLabel>
                    <FormControl>
                      <Input placeholder="eg Noodles" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Item Category</FormLabel>
                    <ItemCategoriesCombobox portal={false} {...field} />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="itemType"
                render={({ field }) => (
                  <FormItem>
                    <Label id="itemTypeDesc">Item Type</Label>
                    <ButtonRadioGroup
                      value={field.value}
                      aria-labelledby="itemTypeDesc"
                      onValueChange={field.onChange}
                    >
                      <ButtonRadioItem
                        intent={
                          field.value === "product"
                            ? "primaryAccentBordered"
                            : "neutralAccent"
                        }
                        size="2"
                        value="product"
                      >
                        Product
                      </ButtonRadioItem>
                      <ButtonRadioItem
                        intent={
                          field.value === "service"
                            ? "primaryAccentBordered"
                            : "neutralAccent"
                        }
                        size="2"
                        value="service"
                      >
                        Service
                      </ButtonRadioItem>
                    </ButtonRadioGroup>
                  </FormItem>
                )}
              />
              <hr className="w-full border-soft" />
              <div
                className={cn(
                  "w-full grid content-stretch grid-cols-1 gap-6",
                  watchItemType === "product" && "md:grid-cols-2"
                )}
              >
                <FormField
                  control={form.control}
                  name="salesPrice"
                  render={({ field: { value, onChange, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Sales Price</FormLabel>
                      {!settings?.itemWiseTax ? (
                        <FormControl>
                          <PositiveDecimalInput
                            value={value.price}
                            onChange={(val) =>
                              onChange({ ...value, price: val })
                            }
                            startIcon="Rs. "
                            className={primaryShort && "pr-16"}
                            endIcon={
                              primaryShort && `/${primaryShort}`
                            }
                            {...rest}
                          />
                        </FormControl>
                      ) : (
                        <PricesDropdownInput
                          placeholder=""
                          value={value}
                          onChange={onChange}
                        />
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
                {watchItemType === "product" && (
                  <FormField
                    control={form.control}
                    name="purchasePrice"
                    render={({ field: { value, onChange, ...rest } }) => (
                      <FormItem>
                        <FormLabel>Purchase Price</FormLabel>
                        {!settings?.itemWiseTax ? (
                          <FormControl>
                            <PositiveDecimalInput
                              value={value?.price}
                              onChange={(val) =>
                                onChange({ ...value, price: val })
                              }
                              startIcon="Rs. "
                              className={primaryShort && "pr-16"}
                              endIcon={
                                primaryShort && `/${primaryShort}`
                              }
                              {...rest}
                            />
                          </FormControl>
                        ) : (
                          <PricesDropdownInput
                            placeholder=""
                            value={value}
                            onChange={onChange}
                          />
                        )}
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
                
              </div>
              <FormField
                  control={form.control}
                  name="primaryUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Primary Unit</FormLabel>
                      <FormControl>
                        <UnitSelect
                          value={field.value}
                          onChange={(value) => field.onChange(value)}
                          units={units}
                          disabledUnit={watchSecondaryUnit}
                          placeholder={
                            watchItemType === "product" ? "eg. Kilogram" : "eg. Days"
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="secondaryUnit"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Secondary Unit</FormLabel>
                      <FormControl>
                        <UnitSelect
                          value={field.value}
                          onChange={(value) => field.onChange(value)}
                          units={units}
                          disabledUnit={watchPrimaryUnit}
                          placeholder={
                            watchItemType === "product" ? "eg. Gram" : "eg. Hours"
                          }
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="conversionRate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Conversion Rate</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          intent="transparent"
                          placeholder="eg. 10"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                      {watchPrimaryUnit && (
                        <div className="flex gap-2 items-center text-16 pt-1">
                          <span aria-hidden className="text-primary">
                            <svg
                              width="18"
                              height="18"
                              viewBox="0 0 18 18"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                            >
                              <path
                                d="M9.0013 13.168C9.23741 13.168 9.43533 13.0881 9.59505 12.9284C9.75478 12.7687 9.83464 12.5707 9.83464 12.3346V9.0013C9.83464 8.76519 9.75478 8.56728 9.59505 8.40755C9.43533 8.24783 9.23741 8.16797 9.0013 8.16797C8.76519 8.16797 8.56728 8.24783 8.40755 8.40755C8.24783 8.56728 8.16797 8.76519 8.16797 9.0013V12.3346C8.16797 12.5707 8.24783 12.7687 8.40755 12.9284C8.56728 13.0881 8.76519 13.168 9.0013 13.168ZM9.0013 6.5013C9.23741 6.5013 9.43533 6.42144 9.59505 6.26172C9.75478 6.102 9.83464 5.90408 9.83464 5.66797C9.83464 5.43186 9.75478 5.23394 9.59505 5.07422C9.43533 4.9145 9.23741 4.83464 9.0013 4.83464C8.76519 4.83464 8.56728 4.9145 8.40755 5.07422C8.24783 5.23394 8.16797 5.43186 8.16797 5.66797C8.16797 5.90408 8.24783 6.102 8.40755 6.26172C8.56728 6.42144 8.76519 6.5013 9.0013 6.5013ZM9.0013 17.3346C7.84852 17.3346 6.76519 17.1159 5.7513 16.6784C4.73741 16.2409 3.85547 15.6471 3.10547 14.8971C2.35547 14.1471 1.76172 13.2652 1.32422 12.2513C0.886719 11.2374 0.667969 10.1541 0.667969 9.0013C0.667969 7.84852 0.886719 6.76519 1.32422 5.7513C1.76172 4.73741 2.35547 3.85547 3.10547 3.10547C3.85547 2.35547 4.73741 1.76172 5.7513 1.32422C6.76519 0.886719 7.84852 0.667969 9.0013 0.667969C10.1541 0.667969 11.2374 0.886719 12.2513 1.32422C13.2652 1.76172 14.1471 2.35547 14.8971 3.10547C15.6471 3.85547 16.2409 4.73741 16.6784 5.7513C17.1159 6.76519 17.3346 7.84852 17.3346 9.0013C17.3346 10.1541 17.1159 11.2374 16.6784 12.2513C16.2409 13.2652 15.6471 14.1471 14.8971 14.8971C14.1471 15.6471 13.2652 16.2409 12.2513 16.6784C11.2374 17.1159 10.1541 17.3346 9.0013 17.3346Z"
                                fill="currentColor"
                              />
                            </svg>
                          </span>
                          <span>
                            1 {primaryShort}{" "}
                            <span className="text-default-secondary">
                              = {field.value || 1}{" "}
                              {watchSecondaryUnit ? secondaryShort : "?"}
                            </span>
                          </span>
                        </div>
                      )}
                    </FormItem>
                  )}
                />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <Button type="submit" intent="outline">
              Cancel
            </Button>
            <ButtonWithLoader intent="primary" type="submit">
              Save
            </ButtonWithLoader>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const itemTypes = [
  { label: "Product", value: "product" },
  { label: "Service", value: "service" },
];
const UnitSelect = ({
  value,
  onChange,
  placeholder,
  disabledUnit = "",
  className,
  units,
  ...props
}) => {
  const filteredUnits = units?.filter(({ idx }) => disabledUnit !== idx);
  return (
    <Select onValueChange={onChange} value={value}>
      <FormControl>
        <SelectTrigger
          intent="transparent"
          size="2"
          className={cn(className)}
          {...props}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
      </FormControl>
      <SelectContent sameAsTriggerWidth className="max-h-40">
        {filteredUnits?.map(({ name, idx, short }) => (
          <SelectItem key={idx} value={idx}>
            <SelectItemText>
              <span>{name}</span>
              <span className="ml-0.5">({short})</span>
            </SelectItemText>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

export { AddnewItemForm, AddNewItemDialogContent };
