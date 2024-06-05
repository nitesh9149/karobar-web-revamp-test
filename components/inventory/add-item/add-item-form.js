"use client";

import { ButtonWithLoader } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  SelectInput,
  Input,
  InputwithIcons,
  InputwithDropdown,
  InputWithSelect,
} from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Textarea } from "@/components/ui/text-area";
import { MultiImageUpload } from "@/components/multi-image-upload";
import { Label } from "@/components/ui/label";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { z } from "zod";
import { StockDetailsSection } from "./stock-details-section";
import { cn, convertToFloat, getImageWithPreviews } from "@/utils";
import { MeasuringUnitSection } from "./measuring-unit-section";
import { forwardRef, useState } from "react";
import {
  useAllInventoryCategories,
  useCreateOrUpdateInventoryItem,
} from "@/query-mutations/inventory";
import { useRouter } from "next/router";
import { useToast } from "@/hooks/use-toast";
import { useDebounce } from "@uidotdev/usehooks";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
} from "@/components/ui/combobox";

export const AddItemForm = ({ isEditMode = false, initialvalues }) => {
  const itemWiseTax = true;
  const [currentTab, setCurrentTab] = useState("pricing");
  const router = useRouter();
  const { toast } = useToast();
  const [isSaveAndNewMode, setSaveAndNewMode] = useState(false);

  const createOrUpdateItemsMutation = useCreateOrUpdateInventoryItem({
    isEditMode,
    id: isEditMode ? initialvalues?.idx : null,
    onSuccess: () => {
      toast({
        title: `Item ${isEditMode ? "Updated" : "Added"} Successfully`,
      });
      if (isSaveAndNewMode) {
        form.reset();
        return setSaveAndNewMode(false);
      }
      router.push("/inventory/items-list");
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      const backendToFrontEndMap = {
        name: "name",
        category: "category",
        code: "code",
        description: "description",
        sales_price: "salesPrice",
        purchase_price: "purchasePrice",
        secondary_unit_sales_price: "secondaryUnitSalesPrice",
        market_price: "mrpPrice",
        as_of_date: "asOfDate",
        opening_stock: "openingStock",
        low_stock: "lowStockQuantity",
        wholesale_price: "wholesalePrice",
        wholesale_quantity: "wholesaleQuantity",
      };
      for (let key of Object.keys(errorObj)) {
        form.setError(backendToFrontEndMap[key], {
          type: "custom",
          message: errorObj[key][0],
        });
      }
      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];
      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || "Something went wrong",
        });
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(addInventoryFormSchema),
    defaultValues: {
      name: initialvalues?.name || "",
      category: initialvalues?.category || "",
      itemType: initialvalues?.item_type || itemTypes[0].value,
      measuringUnit: {
        primaryUnit: initialvalues?.primary_unit
          ? {
              idx: initialvalues?.primary_unit,
              short: initialvalues?.primary_unit_title,
            }
          : "",
        secondaryUnit: initialvalues?.secondary_unit
          ? {
              idx: initialvalues?.secondary_unit,
              short: initialvalues?.secondary_unit_title,
            }
          : "",
        conversionRate: initialvalues?.conversion_rate || "",
      },
      taxRate: "",
      salesPrice: {
        price: initialvalues?.sales_price || "",
        taxType:
          (initialvalues?.sales_price_with_tax === true ? "with" : "without") ||
          "without",
      },
      purchasePrice: {
        price: initialvalues?.purchase_price || "",
        taxType:
          (initialvalues?.purchase_price_with_tax === true
            ? "with"
            : "without") || "without",
      },
      secondaryUnitSalesPrice: initialvalues?.secondary_unit_sales_price || "",
      mrpPrice: initialvalues?.market_price || "",
      wholesaleQuantity: initialvalues?.wholesale_quantity || "",
      wholesalePrice: initialvalues?.wholesale_price || "",
      code: initialvalues?.code || "",
      mfgDate: new Date(),
      expiryDate: new Date(),
      asOfDate: new Date(),
      description: initialvalues?.description || "",
      images: isEditMode
        ? getImageWithPreviews(
            initialvalues.image_1,
            initialvalues.image_2,
            initialvalues.image_3
          )
        : [null, null, null],
      openingStock: initialvalues?.opening_stock || "",
      lowStockQuantity: initialvalues?.low_stock || "",
      lowStockAlert: false,
      lowStockPrice: "",
      batchName: "",
      hsn: "",
      gst: "",
      sac: "",
      serial: "",
    },
  });

  const watchMeasuringUnit = form.watch("measuringUnit");
  const watchWholesaleQuantity = form.watch("wholesaleQuantity");
  const watchItemType = form.watch("itemType");

  function onSubmit(values) {
    const {
      name,
      category,
      itemType,
      measuringUnit,
      salesPrice,
      purchasePrice,
      secondaryUnitSalesPrice,
      wholesalePrice,
      wholesaleQuantity,
      mrpPrice,
      openingStock,
      lowStockQuantity,
      asOfDate,
      code,
      description,
      images,
    } = values;
    const meta = { batch: null, serial: null };
    const formData = new FormData();
    formData.append("name", name);
    formData.append("category", category);
    formData.append("meta", JSON.stringify(meta));
    formData.append("opening_stock", convertToFloat(openingStock));
    formData.append("low_stock", convertToFloat(lowStockQuantity));
    formData.append("as_of_date", asOfDate);
    formData.append("item_type", itemType);
    formData.append("sales_price", convertToFloat(salesPrice?.price));
    formData.append("market_price", convertToFloat(mrpPrice));
    formData.append("purchase_price", convertToFloat(purchasePrice?.price));
    formData.append(
      "secondary_unit_sales_price",
      convertToFloat(secondaryUnitSalesPrice)
    );
    formData.append(
      "sales_price_with_tax",
      salesPrice?.taxType === "with" ? true : false || false
    );
    formData.append(
      "purchase_price_with_tax",
      purchasePrice?.taxType === "with" ? true : false || false
    );
    formData.append("wholesale_price", convertToFloat(wholesalePrice));
    formData.append("wholesale_quantity", convertToFloat(wholesaleQuantity));
    formData.append("primary_unit", measuringUnit?.primaryUnit?.idx || "");
    formData.append("secondary_unit", measuringUnit?.secondaryUnit?.idx || "");
    formData.append("conversion_rate", measuringUnit?.conversionRate || 1);
    formData.append("code", code);
    formData.append("description", description);
    images.forEach((image, i) => {
      if (image?.type) {
        formData.append(`image_${i + 1}`, image);
      } else if (!image) {
        formData.append(`image_${i + 1}`, "");
      }
    });
    formData.forEach((k, v) => console.log(k, v));
    createOrUpdateItemsMutation.mutate(formData);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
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
                {console.log("fom-va", field.value)}
                <ItemCategories {...field} />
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
                    onClick={() => {
                      currentTab === "stock" ? setCurrentTab("pricing") : null;
                    }}
                  >
                    Service
                  </ButtonRadioItem>
                </ButtonRadioGroup>
              </FormItem>
            )}
          />
        </div>

        <Tabs
          value={currentTab}
          onValueChange={setCurrentTab}
          className="w-full"
        >
          <TabsList aria-label="Pricing tab" className="my-5">
            <TabsTrigger value="pricing">Pricing Info</TabsTrigger>
            {watchItemType === "product" && (
              <TabsTrigger value="stock">Stock Details</TabsTrigger>
            )}
            <TabsTrigger value="others">Others</TabsTrigger>
          </TabsList>
          <TabsContent value="pricing" className="space-y-6">
            <FormField
              control={form.control}
              name="measuringUnit"
              render={({ field }) => (
                <FormItem>
                  <Label>Measuring Unit</Label>
                  <MeasuringUnitSection
                    value={field.value}
                    type={watchItemType}
                    onChange={(value) => {
                      field.onChange(value);
                    }}
                  />
                </FormItem>
              )}
            />
            {itemWiseTax && (
              <FormField
                control={form.control}
                name="taxRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tax Rate</FormLabel>
                    <FormControl>
                      <SelectInput
                        placeholder="Select Tax"
                        options={taxTypes}
                        value={field.value}
                        onChange={(value) => field.onChange(value)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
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
                    {!itemWiseTax ? (
                      <FormControl>
                        <InputwithIcons
                          value={value.price}
                          onChange={(e) =>
                            onChange({ ...value, price: e.target.value })
                          }
                          type="number"
                          startIcon="Rs. "
                          endIcon={
                            watchMeasuringUnit?.primaryUnit?.short &&
                            `/${watchMeasuringUnit.primaryUnit.short}`
                          }
                          {...rest}
                        />
                      </FormControl>
                    ) : (
                      <InputwithDropdown
                        value={value.price}
                        selectValue={value.taxType}
                        type="number"
                        onChange={(e) =>
                          onChange({ ...value, price: e.target.value })
                        }
                        onSelectChange={(val) =>
                          onChange({ price: "", taxType: val })
                        }
                        options={taxOptionTypes}
                        className="pr-32"
                        startIcon="Rs. "
                        {...rest}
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
                      {!itemWiseTax ? (
                        <FormControl>
                          <InputwithIcons
                            value={value}
                            onChange={(e) => onChange(e.target.value)}
                            type="number"
                            startIcon="Rs. "
                            endIcon={
                              watchMeasuringUnit?.primaryUnit?.short &&
                              `/${watchMeasuringUnit.primaryUnit.short}`
                            }
                            {...rest}
                          />
                        </FormControl>
                      ) : (
                        <InputwithDropdown
                          value={value.price}
                          selectValue={value.taxType}
                          type="number"
                          onChange={(e) =>
                            onChange({ ...value, price: e.target.value })
                          }
                          onSelectChange={(val) =>
                            onChange({ price: "", taxType: val })
                          }
                          options={taxOptionTypes}
                          className="pr-32"
                          startIcon="Rs. "
                          {...rest}
                        />
                      )}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}
            </div>
            {watchMeasuringUnit?.secondaryUnit && (
              <FormField
                control={form.control}
                name="secondaryUnitSalesPrice"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Sales Price for Secondary Unit</FormLabel>
                    {!itemWiseTax ? (
                      <FormControl>
                        <InputwithIcons
                          value={value}
                          onChange={(e) => onChange(e.target.value)}
                          type="number"
                          startIcon="Rs. "
                          endIcon={`/${watchMeasuringUnit?.secondaryUnit?.short}`}
                          {...rest}
                        />
                      </FormControl>
                    ) : (
                      <InputwithDropdown
                        value={value.price}
                        selectValue={value.taxType}
                        type="number"
                        onChange={(e) =>
                          onChange({ ...value, price: e.target.value })
                        }
                        onSelectChange={(val) =>
                          onChange({ price: "", taxType: val })
                        }
                        options={taxOptionTypes}
                        className="pr-32"
                        startIcon="Rs. "
                        {...rest}
                      />
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            {/* commented out for later use */}
            {/* <div className="grid grid-cols1 md:grid-cols-2 gap-6">
              {watchItemType === "product" ? (
                <FormField
                  control={form.control}
                  name="hsn"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>HSN</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="eg. 4010"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                      <FindItemCodes
                        type="HSN"
                        onChange={(value) => field.onChange(value)}
                      />
                    </FormItem>
                  )}
                />
              ) : (
                <FormField
                  control={form.control}
                  name="sac"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SAC</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          placeholder="eg. 4010"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                      <FindItemCodes
                        type="SAC"
                        onChange={(value) => field.onChange(value)}
                      />
                    </FormItem>
                  )}
                />
              )}
              <FormField
                control={form.control}
                name="gst"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>GST</FormLabel>
                    <SelectInput
                      value={field.value}
                      onChange={(value) => field.onChange(value)}
                      placeholder="Select GST"
                      options={gstTypes}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div> */}
            <FormField
              control={form.control}
              name="mrpPrice"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>MRP Price</FormLabel>
                  <FormControl>
                    <InputwithIcons
                      type="number"
                      startIcon="Rs. "
                      className="pr-16"
                      endIcon={
                        watchMeasuringUnit?.primaryUnit &&
                        `/${watchMeasuringUnit.primaryUnit?.short}`
                      }
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="space-y-2">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="wholesalePrice"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Wholesale Price</FormLabel>
                      <FormControl>
                        <InputwithIcons
                          type="number"
                          startIcon="Rs. "
                          className="pr-16"
                          endIcon={
                            watchMeasuringUnit?.primaryUnit &&
                            `/${watchMeasuringUnit.primaryUnit?.short}`
                          }
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="wholesaleQuantity"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Min Wholesale Quantity</FormLabel>
                      <FormControl>
                        <InputwithIcons
                          type="number"
                          className="pr-16"
                          endIcon={
                            watchMeasuringUnit?.primaryUnit &&
                            `/${watchMeasuringUnit.primaryUnit?.short}`
                          }
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              {watchWholesaleQuantity && (
                <div className="flex gap-2 items-start text-16">
                  <span aria-hidden className="p-1">
                    <svg
                      width="18"
                      height="18"
                      viewBox="0 0 18 18"
                      fill="none"
                      xmlns="http://www.w3.org/2000/svg"
                    >
                      <path
                        d="M9.0013 13.168C9.23741 13.168 9.43533 13.0881 9.59505 12.9284C9.75478 12.7687 9.83464 12.5707 9.83464 12.3346V9.0013C9.83464 8.76519 9.75478 8.56728 9.59505 8.40755C9.43533 8.24783 9.23741 8.16797 9.0013 8.16797C8.76519 8.16797 8.56728 8.24783 8.40755 8.40755C8.24783 8.56728 8.16797 8.76519 8.16797 9.0013V12.3346C8.16797 12.5707 8.24783 12.7687 8.40755 12.9284C8.56728 13.0881 8.76519 13.168 9.0013 13.168ZM9.0013 6.5013C9.23741 6.5013 9.43533 6.42144 9.59505 6.26172C9.75478 6.102 9.83464 5.90408 9.83464 5.66797C9.83464 5.43186 9.75478 5.23394 9.59505 5.07422C9.43533 4.9145 9.23741 4.83464 9.0013 4.83464C8.76519 4.83464 8.56728 4.9145 8.40755 5.07422C8.24783 5.23394 8.16797 5.43186 8.16797 5.66797C8.16797 5.90408 8.24783 6.102 8.40755 6.26172C8.56728 6.42144 8.76519 6.5013 9.0013 6.5013ZM9.0013 17.3346C7.84852 17.3346 6.76519 17.1159 5.7513 16.6784C4.73741 16.2409 3.85547 15.6471 3.10547 14.8971C2.35547 14.1471 1.76172 13.2652 1.32422 12.2513C0.886719 11.2374 0.667969 10.1541 0.667969 9.0013C0.667969 7.84852 0.886719 6.76519 1.32422 5.7513C1.76172 4.73741 2.35547 3.85547 3.10547 3.10547C3.85547 2.35547 4.73741 1.76172 5.7513 1.32422C6.76519 0.886719 7.84852 0.667969 9.0013 0.667969C10.1541 0.667969 11.2374 0.886719 12.2513 1.32422C13.2652 1.76172 14.1471 2.35547 14.8971 3.10547C15.6471 3.85547 16.2409 4.73741 16.6784 5.7513C17.1159 6.76519 17.3346 7.84852 17.3346 9.0013C17.3346 10.1541 17.1159 11.2374 16.6784 12.2513C16.2409 13.2652 15.6471 14.1471 14.8971 14.8971C14.1471 15.6471 13.2652 16.2409 12.2513 16.6784C11.2374 17.1159 10.1541 17.3346 9.0013 17.3346Z"
                        fill="#3AB98D"
                      />
                    </svg>
                  </span>
                  <span>
                    Items will be billed at wholesale price for{" "}
                    {watchWholesaleQuantity} units or more.
                  </span>
                </div>
              )}
            </div>
          </TabsContent>
          <TabsContent value="stock" className="space-y-6">
            <StockDetailsSection
              control={form.control}
              units={watchMeasuringUnit}
            />
          </TabsContent>
          <TabsContent value="others" className="space-y-6">
            <FormField
              control={form.control}
              name="code"
              render={({ field }) => (
                <FormItem className="relative">
                  <FormLabel>Item Code</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input placeholder="Enter item code" {...field} />
                    </FormControl>
                    {/* <Button
                      intent="neutralAccent"
                      size="2"
                      iconStart={BarcodeIcon}
                      className="absolute h-auto inset-y-1 right-1"
                    >
                      Generate Code
                    </Button> */}
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      className="h-13"
                      placeholder="Write Description here..."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="images"
              render={({ field: { value, onChange } }) => (
                <FormItem>
                  <Label>Add Images</Label>
                  <MultiImageUpload
                    value={value}
                    onChange={(value) => onChange(value)}
                  />
                </FormItem>
              )}
            />
          </TabsContent>
        </Tabs>

        <div className="border border-border"></div>
        <div className="flex justify-end gap-2">
          {!isEditMode && (
            <ButtonWithLoader
              disabledAndLoading={
                isSaveAndNewMode && createOrUpdateItemsMutation.isPending
              }
              type="submit"
              intent="outline"
              size="2"
              onClick={() => setSaveAndNewMode(true)}
            >
              Save & New
            </ButtonWithLoader>
          )}
          <ButtonWithLoader
            disabledAndLoading={
              !isSaveAndNewMode && createOrUpdateItemsMutation.isPending
            }
            type="submit"
            size="2"
          >
            {isEditMode ? "Update" : "Add"} Item
          </ButtonWithLoader>
        </div>
      </form>
    </Form>
  );
};

const ItemCategories = forwardRef(function (
  { value, onChange, placeholder = "Enter Category", ...props },
  ref
) {
  const [isCategoryDialogOpen, setCategoryDialogOpen] = useState(false);
  const [query, setQuery] = useState("");
  const debouncedQuery = useDebounce(query, 300);
  const { data: categories, isLoading } = useAllInventoryCategories({
    search: debouncedQuery,
  });

  return (
    <Combobox value={value} onChange={onChange}>
      <FormControl>
        <ComboboxInput
          ref={ref}
          intent="transparent"
          placeholder={placeholder}
          displayValue={(id) => {
            const selectedCategory = categories?.find(
              (category) => category?.idx === id
            )?.name;
            return selectedCategory;
          }}
          onChange={(event) => setQuery(event.target.value)}
          {...props}
        />
      </FormControl>
      <ComboboxContent sameAsInputWidth>
        {isLoading ? (
          <p>loading...</p>
        ) : categories.length ? (
          categories.map((category) => (
            <ComboboxItem key={category.idx} value={category.idx}>
              {category.name}
            </ComboboxItem>
          ))
        ) : (
          <p>No Results Found</p>
        )}
      </ComboboxContent>
    </Combobox>
  );
});
ItemCategories.displayName = "ItemCategories";

const addInventoryFormSchema = z.object({
  name: z.string().min(1, { message: "Item Name is required" }),
  category: z.string().min(1, { message: "Category is Required" }),
  itemType: z.string().optional(),
  measuringUnit: z.any().optional(),
  taxRate: z.string().optional(),
  salesPrice: z.any().optional(),
  purchasePrice: z.any().optional(),
  secondaryUnitSalesPrice: z.coerce.number().optional(),
  mrpPrice: z.coerce.number().optional(),
  wholesalePrice: z.coerce.number().optional(),
  wholesaleQuantity: z.coerce.number().optional(),
  code: z.string().optional(),
  description: z.string().optional(),
  images: z.array(z.any()).optional(),
  openingStock: z.any().optional(),
  lowStockAlert: z.boolean().default(false),
  lowStockQuantity: z.any().optional(),
  asOfDate: z.coerce
    .date()
    .optional()
    .default(() => new Date()),
  batchName: z.string().optional(),
  mfgDate: z.coerce.date(),
  expiryDate: z.coerce.date(),
  hsn: z.coerce.number().optional(),
  gst: z.string().optional(),
  sac: z.string().optional(),
  serial: z.any().optional(),
});

const taxTypes = [
  { label: "None", value: "none" },
  { label: "Exempt", value: "exempt" },
  { label: "VAT 0%", value: "0" },
  { label: "VAT 13%", value: "13" },
];

const gstTypes = [
  { label: "GST 1%", value: "1" },
  { label: "GST 2%", value: "2" },
  { label: "GST 3%", value: "3" },
  { label: "GST 4%", value: "4" },
];

const itemTypes = [
  { label: "Product", value: "product" },
  { label: "Service", value: "service" },
];

const taxOptionTypes = [
  { label: "Without Tax", value: "without" },
  { label: "With Tax", value: "with" },
];
