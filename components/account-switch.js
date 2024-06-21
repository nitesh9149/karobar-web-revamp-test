import React, { Fragment, useState } from "react";
import { ArrowLeftIcon, PlusIcon, UnfoldIcon } from "./icons";
import { BodySm, BodyXs } from "./ui/typography";
import Image from "next/image";
import { Button, ButtonWithLoader } from "./ui/button";
import { Dialog, DialogContentBasic, DialogFooter } from "./ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "./ui/form";
import { useForm } from "react-hook-form";
import { Input, InputwithIcons, SelectInput } from "./ui/input";
import Avatar from "./avatar";
import { useToast } from "@/hooks/use-toast";
import { useBusiness } from "@/context/business";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { businessTypes } from "@/data/business";
import { useAuth } from "@/context/auth";
import {
  PROFILE_TYPES,
  ProfileTypeRadioGroup,
} from "./profile-type-radio-group";
import { useCreateBusiness } from "@/query-mutations/business";
import { BusinessCategoryComboBox } from "./business-category-combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemWithItemText,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { getFirstLetterOfEveryWord } from "@/utils";

function AccountSwitch() {
  const { user } = useAuth();
  const { business, setBusinessInfo } = useBusiness();
  const [accountSwitchOpen, setAccountSwitchOpen] = useState(false);
  const [openProfileTypeDialog, setOpenProfileTypeDialog] = useState(false);

  const businesses = user.businesses;
  return (
    <>
      <Select
        open={accountSwitchOpen}
        value={business}
        onValueChange={(businessIdx) => {
          const business = businesses.find(
            (business) => business.business.idx === businessIdx
          );

          setBusinessInfo(business);
        }}
        onOpenChange={setAccountSwitchOpen}
      >
        <SelectTrigger
          endIcon={<UnfoldIcon />}
          intent="outline"
          className="w-[236px] h-[58px]"
        >
          <SelectValue>
            {business ? (
              <div className="flex items-center gap-2">
                <div className="overflow-hidden relative  w-10 h-10 rounded-full">
                  {business.business.photo ? (
                    <figure className="bg-secondary w-full h-full">
                      <Image
                        fill
                        src={business.business.photo}
                        alt={business.business.name}
                        className="object-cover"
                      />
                    </figure>
                  ) : (
                    <Avatar
                      fallback={getFirstLetterOfEveryWord(
                        business.business.name
                      )}
                      className="w-full h-full"
                    />
                  )}
                </div>
                <BodySm
                  as="h3"
                  className="truncate max-w-[130px] text-primary font-semibold"
                >
                  {business.business.name}
                </BodySm>
              </div>
            ) : null}
          </SelectValue>
        </SelectTrigger>
        <SelectContent sameAsTriggerWidth>
          <div className="-mx-2 px-2 max-h-60 overflow-y-auto scrollbar-thin">
            {businesses?.map(
              ({ business: { idx, name, photo, profileType } }) => (
                <SelectItem key={idx} hideIcon className="px-2" value={idx}>
                  <div className="flex items-center gap-2">
                    <div className="relative w-10 h-10 rounded-full overflow-hidden">
                      {photo ? (
                        <figure className="bg-secondary w-full h-full">
                          <Image
                            fill
                            src={photo}
                            alt={name}
                            className="object-cover"
                          />
                        </figure>
                      ) : (
                        <Avatar
                          fallback={name.slice(0, 1)}
                          className="h-full w-full"
                        />
                      )}
                    </div>
                    <div>
                      <BodySm as="h3">{name}</BodySm>
                      <BodyXs className="capitalize">{profileType}</BodyXs>
                    </div>
                  </div>
                </SelectItem>
              )
            )}
          </div>

          <SelectSeparator />
          <div className="flex items-center justify-center">
            <Button
              onClick={() => {
                setOpenProfileTypeDialog(true);
                setAccountSwitchOpen(false);
              }}
              intent="ghost"
              className="w-full text-14"
              iconStart={PlusIcon}
            >
              Create New Profile
            </Button>
          </div>
        </SelectContent>
      </Select>

      <CreateAccountFlow
        openProfileTypeDialog={openProfileTypeDialog}
        setOpenProfileTypeDialog={setOpenProfileTypeDialog}
      />
    </>
  );
}

function CreateAccountFlow({
  openProfileTypeDialog,
  setOpenProfileTypeDialog,
}) {
  const { toast } = useToast();
  const [profileType, setProfileType] = useState(PROFILE_TYPES.BUSINESS);
  const [openPersonalAccountDialog, setOpenPersonalAccountDialog] =
    useState(false);
  const [openBusinessAccountDialog, setOpenBusinessAccountDialog] =
    useState(false);

  function handleFormSubmit(event) {
    event.preventDefault();
    if (!profileType) {
      return toast({
        intent: "destructiveOutline",
        title: "Please choose a profile type",
      });
    }
    setOpenProfileTypeDialog(false);
    if (profileType === PROFILE_TYPES.BUSINESS) {
      setOpenBusinessAccountDialog(true);
    } else {
      setOpenPersonalAccountDialog(true);
    }
  }

  return (
    <Fragment>
      <Dialog
        open={openProfileTypeDialog}
        onOpenChange={setOpenProfileTypeDialog}
      >
        <DialogContentBasic
          title="Create New Profile"
          description="Select profile which you want to create"
          className="pb-0 max-w-[550px]"
        >
          <form onSubmit={handleFormSubmit}>
            <div className="py-8">
              <ProfileTypeRadioGroup
                value={profileType}
                onValueChange={setProfileType}
              />
            </div>
            <DialogFooter stretch className="py-6 bg-tertiary">
              <ButtonWithLoader type="submit">Continue</ButtonWithLoader>
            </DialogFooter>
          </form>
        </DialogContentBasic>
      </Dialog>

      {/* business account creation */}
      <Dialog
        open={openBusinessAccountDialog}
        onOpenChange={setOpenBusinessAccountDialog}
      >
        <DialogContentBasic
          hideCross
          className="pb-0 px-12 max-w-[550px]"
          title="Add Your Business Details"
          description="Let’s fill up your business information."
        >
          <AddBusinessForm
            onSuccess={() => setOpenBusinessAccountDialog(false)}
          >
            <Button
              onClick={() => {
                setOpenProfileTypeDialog(true);
                setOpenBusinessAccountDialog(false);
              }}
              intent="neutralAccent"
              iconStart={ArrowLeftIcon}
            >
              Back
            </Button>
          </AddBusinessForm>
        </DialogContentBasic>
      </Dialog>
      {/* personal account creation */}
      <Dialog
        open={openPersonalAccountDialog}
        onOpenChange={setOpenPersonalAccountDialog}
      >
        <DialogContentBasic
          hideCross
          className="pb-0 px-12 max-w-[550px]"
          title="Add Your Personal Details"
          description="Let’s fill up your personal information."
        >
          <AddPersonalForm
            onSuccess={() => setOpenPersonalAccountDialog(false)}
          >
            <Button
              onClick={() => {
                setOpenProfileTypeDialog(true);
                setOpenPersonalAccountDialog(false);
              }}
              iconStart={ArrowLeftIcon}
              intent="neutralAccent"
            >
              Back
            </Button>
          </AddPersonalForm>
        </DialogContentBasic>
      </Dialog>
    </Fragment>
  );
}

function AddPersonalForm({ children, onSuccess }) {
  const { toast } = useToast();
  const form = useForm({
    resolver: zodResolver(personalSchema),
    defaultValues: { name: "" },
  });

  const { mutate, isPending } = useCreateBusiness({
    onSuccess: () => {
      onSuccess();
      toast({ title: "Business Created Successfully" });
    },
  });

  function onSubmit(values) {
    mutate({ name: values.name, profile_type: PROFILE_TYPES.PERSONAL });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="py-8">
          <FormField
            name="name"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Name</FormLabel>
                <FormControl>
                  <Input
                    intent="transparent"
                    placeholder="eg. Ram Karki"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>

        <DialogFooter
          stretch
          className="py-6 bg-tertiary justify-between -mx-12 px-12"
        >
          {children}
          <ButtonWithLoader disabledAndLoading={isPending} type="submit">
            Create Personal Profile
          </ButtonWithLoader>
        </DialogFooter>
      </form>
    </Form>
  );
}

function AddBusinessForm({ children, className, onSuccess }) {
  const { toast } = useToast();
  const { mutate, isPending } = useCreateBusiness({
    onSuccess: () => {
      onSuccess();
      toast({ title: "Business Created Successfully" });
    },
  });

  const form = useForm({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      businessName: "",
      businessCategory: "",
      businessType: "",
    },
  });

  async function onSubmit(values) {
    mutate({
      name: values.businessName,
      category: values.businessCategory,
      profile_type: PROFILE_TYPES.BUSINESS,
      business_type: values.businessType,
    });
  }

  return (
    <div className={className}>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="py-8 space-y-6">
            <FormField
              name="businessName"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Name</FormLabel>
                  <FormControl>
                    <InputwithIcons
                      intent="transparent"
                      startIcon={
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                        >
                          <path
                            d="M4.16669 3.33331H15.8334C16.0695 3.33331 16.2674 3.41317 16.4271 3.5729C16.5868 3.73262 16.6667 3.93054 16.6667 4.16665C16.6667 4.40276 16.5868 4.60067 16.4271 4.7604C16.2674 4.92012 16.0695 4.99998 15.8334 4.99998H4.16669C3.93058 4.99998 3.73266 4.92012 3.57294 4.7604C3.41321 4.60067 3.33335 4.40276 3.33335 4.16665C3.33335 3.93054 3.41321 3.73262 3.57294 3.5729C3.73266 3.41317 3.93058 3.33331 4.16669 3.33331ZM4.16669 16.6666C3.93058 16.6666 3.73266 16.5868 3.57294 16.4271C3.41321 16.2673 3.33335 16.0694 3.33335 15.8333V11.6666H3.18752C2.92363 11.6666 2.70835 11.566 2.54169 11.3646C2.37502 11.1632 2.31946 10.9305 2.37502 10.6666L3.20835 6.49998C3.25002 6.30554 3.34724 6.14581 3.50002 6.02081C3.6528 5.89581 3.82641 5.83331 4.02085 5.83331H15.9792C16.1736 5.83331 16.3472 5.89581 16.5 6.02081C16.6528 6.14581 16.75 6.30554 16.7917 6.49998L17.625 10.6666C17.6806 10.9305 17.625 11.1632 17.4584 11.3646C17.2917 11.566 17.0764 11.6666 16.8125 11.6666H16.6667V15.8333C16.6667 16.0694 16.5868 16.2673 16.4271 16.4271C16.2674 16.5868 16.0695 16.6666 15.8334 16.6666C15.5972 16.6666 15.3993 16.5868 15.2396 16.4271C15.0799 16.2673 15 16.0694 15 15.8333V11.6666H11.6667V15.8333C11.6667 16.0694 11.5868 16.2673 11.4271 16.4271C11.2674 16.5868 11.0695 16.6666 10.8334 16.6666H4.16669ZM5.00002 15H10V11.6666H5.00002V15ZM4.20835 9.99998H15.7917L15.2917 7.49998H4.70835L4.20835 9.99998Z"
                            fill="currentColor"
                          />
                        </svg>
                      }
                      placeholder="Enter your business name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              name="businessCategory"
              control={form.control}
              render={({ field }) => {
                return (
                  <FormItem>
                    <FormLabel>Business Category: </FormLabel>
                    <BusinessCategoryComboBox
                      startIcon={
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="20"
                          height="20"
                          viewBox="0 0 20 20"
                          fill="none"
                        >
                          <path
                            d="M6.1875 7.89583L9.29167 2.83333C9.375 2.69444 9.47917 2.59375 9.60417 2.53125C9.72917 2.46875 9.86111 2.4375 10 2.4375C10.1389 2.4375 10.2708 2.46875 10.3958 2.53125C10.5208 2.59375 10.625 2.69444 10.7083 2.83333L13.8125 7.89583C13.8958 8.03472 13.9375 8.18056 13.9375 8.33333C13.9375 8.48611 13.9028 8.625 13.8333 8.75C13.7639 8.875 13.6667 8.97569 13.5417 9.05208C13.4167 9.12847 13.2708 9.16667 13.1042 9.16667H6.89583C6.72917 9.16667 6.58333 9.12847 6.45833 9.05208C6.33333 8.97569 6.23611 8.875 6.16667 8.75C6.09722 8.625 6.0625 8.48611 6.0625 8.33333C6.0625 8.18056 6.10417 8.03472 6.1875 7.89583ZM14.5833 18.3333C13.5417 18.3333 12.6562 17.9688 11.9271 17.2396C11.1979 16.5104 10.8333 15.625 10.8333 14.5833C10.8333 13.5417 11.1979 12.6562 11.9271 11.9271C12.6562 11.1979 13.5417 10.8333 14.5833 10.8333C15.625 10.8333 16.5104 11.1979 17.2396 11.9271C17.9688 12.6562 18.3333 13.5417 18.3333 14.5833C18.3333 15.625 17.9688 16.5104 17.2396 17.2396C16.5104 17.9688 15.625 18.3333 14.5833 18.3333ZM2.5 17.0833V12.0833C2.5 11.8472 2.57986 11.6493 2.73958 11.4896C2.89931 11.3299 3.09722 11.25 3.33333 11.25H8.33333C8.56944 11.25 8.76736 11.3299 8.92708 11.4896C9.08681 11.6493 9.16667 11.8472 9.16667 12.0833V17.0833C9.16667 17.3194 9.08681 17.5174 8.92708 17.6771C8.76736 17.8368 8.56944 17.9167 8.33333 17.9167H3.33333C3.09722 17.9167 2.89931 17.8368 2.73958 17.6771C2.57986 17.5174 2.5 17.3194 2.5 17.0833ZM14.5833 16.6667C15.1667 16.6667 15.6597 16.4653 16.0625 16.0625C16.4653 15.6597 16.6667 15.1667 16.6667 14.5833C16.6667 14 16.4653 13.5069 16.0625 13.1042C15.6597 12.7014 15.1667 12.5 14.5833 12.5C14 12.5 13.5069 12.7014 13.1042 13.1042C12.7014 13.5069 12.5 14 12.5 14.5833C12.5 15.1667 12.7014 15.6597 13.1042 16.0625C13.5069 16.4653 14 16.6667 14.5833 16.6667ZM4.16667 16.25H7.5V12.9167H4.16667V16.25ZM8.375 7.5H11.625L10 4.875L8.375 7.5Z"
                            fill="currentColor"
                          />
                        </svg>
                      }
                      {...field}
                    />
                  </FormItem>
                );
              }}
            />

            <FormField
              name="businessType"
              control={form.control}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Type</FormLabel>
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger
                        startIcon={
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                          >
                            <path
                              d="M10 14.1667C10.2361 14.1667 10.434 14.0868 10.5938 13.9271C10.7535 13.7674 10.8334 13.5694 10.8334 13.3333V9.99999C10.8334 9.76388 10.7535 9.56596 10.5938 9.40624C10.434 9.24652 10.2361 9.16666 10 9.16666C9.76391 9.16666 9.56599 9.24652 9.40627 9.40624C9.24655 9.56596 9.16669 9.76388 9.16669 9.99999V13.3333C9.16669 13.5694 9.24655 13.7674 9.40627 13.9271C9.56599 14.0868 9.76391 14.1667 10 14.1667ZM10 7.49999C10.2361 7.49999 10.434 7.42013 10.5938 7.26041C10.7535 7.10069 10.8334 6.90277 10.8334 6.66666C10.8334 6.43055 10.7535 6.23263 10.5938 6.07291C10.434 5.91318 10.2361 5.83332 10 5.83332C9.76391 5.83332 9.56599 5.91318 9.40627 6.07291C9.24655 6.23263 9.16669 6.43055 9.16669 6.66666C9.16669 6.90277 9.24655 7.10069 9.40627 7.26041C9.56599 7.42013 9.76391 7.49999 10 7.49999ZM10 18.3333C8.84724 18.3333 7.76391 18.1146 6.75002 17.6771C5.73613 17.2396 4.85419 16.6458 4.10419 15.8958C3.35419 15.1458 2.76044 14.2639 2.32294 13.25C1.88544 12.2361 1.66669 11.1528 1.66669 9.99999C1.66669 8.84721 1.88544 7.76388 2.32294 6.74999C2.76044 5.7361 3.35419 4.85416 4.10419 4.10416C4.85419 3.35416 5.73613 2.76041 6.75002 2.32291C7.76391 1.88541 8.84724 1.66666 10 1.66666C11.1528 1.66666 12.2361 1.88541 13.25 2.32291C14.2639 2.76041 15.1459 3.35416 15.8959 4.10416C16.6459 4.85416 17.2396 5.7361 17.6771 6.74999C18.1146 7.76388 18.3334 8.84721 18.3334 9.99999C18.3334 11.1528 18.1146 12.2361 17.6771 13.25C17.2396 14.2639 16.6459 15.1458 15.8959 15.8958C15.1459 16.6458 14.2639 17.2396 13.25 17.6771C12.2361 18.1146 11.1528 18.3333 10 18.3333ZM10 16.6667C11.8611 16.6667 13.4375 16.0208 14.7292 14.7292C16.0209 13.4375 16.6667 11.8611 16.6667 9.99999C16.6667 8.13888 16.0209 6.56249 14.7292 5.27082C13.4375 3.97916 11.8611 3.33332 10 3.33332C8.13891 3.33332 6.56252 3.97916 5.27085 5.27082C3.97919 6.56249 3.33335 8.13888 3.33335 9.99999C3.33335 11.8611 3.97919 13.4375 5.27085 14.7292C6.56252 16.0208 8.13891 16.6667 10 16.6667Z"
                              fill="currentColor"
                            />
                          </svg>
                        }
                        size="2"
                        intent="transparent"
                      >
                        <SelectValue
                          className="pl-10"
                          placeholder="Choose Business Type"
                        />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent sameAsTriggerWidth>
                      {businessTypes.map((businessType) => (
                        <SelectItemWithItemText
                          key={businessType.value}
                          value={businessType.value}
                        >
                          {businessType.label}
                        </SelectItemWithItemText>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <DialogFooter className="py-6 -mx-12 px-12  bg-tertiary justify-between">
            {children}
            <ButtonWithLoader type="submit" disabledAndLoading={isPending}>
              Add New Business
            </ButtonWithLoader>
          </DialogFooter>
        </form>
      </Form>
    </div>
  );
}

const businessSchema = z.object({
  businessName: z.string().min(1, "Please enter a business Name"),
  businessCategory: z.string().min(1, "Please choose a business category"),
  businessType: z.string().min(1, "Please choose a business type"),
});

const personalSchema = z.object({
  name: z.string().min(1, { message: "Please enter your name" }),
});

export { AccountSwitch };
