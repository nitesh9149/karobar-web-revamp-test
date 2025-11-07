import React, { Fragment, useEffect, useState } from "react";
import { ArrowLeftIcon, ChevronRight, PlusIcon } from "./icons";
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
import { Input, InputwithIcons } from "./ui/input";
import Avatar from "./avatar";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { ProfileTypeRadioGroup } from "./profile-type-radio-group";
import { BusinessCategoryComboBox } from "./business-category-combobox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectSeparator,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { cn, getFirstCharUpperCase } from "@/utils";
import { useUserCountry } from "@/hooks/use-user-country";
import { PROFILE_TYPES } from "@/data/constants";
import { useCreateBusiness } from "@/features/business/queries-mutations";
import { useUserStore } from "@/stores/user";
import { useBusinessStore } from "@/stores/business";
import mixpanel from "@/lib/mixpanel";
import { region } from "@/config/region";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useTranslation } from "@/lib/next-i18next";
import { useShallow } from "zustand/react/shallow";

function AccountSwitch() {
  const { t } = useTranslation();

  const { business, switchBusiness } = useBusinessStore(
    useShallow((state) => ({
      business: state.business,
      switchBusiness: state.switchBusiness,
    })),
  );

  const { businesses, archivedBusinesses } = useUserStore((state) => {
    return {
      businesses: state.user?.businesses,
      archivedBusinesses: state.user?.archivedBusinesses,
    };
  });

  const [accountSwitchOpen, setAccountSwitchOpen] = useState(false);
  const [openProfileTypeDialog, setOpenProfileTypeDialog] = useState(false);

  useEffect(() => {
    if (accountSwitchOpen) {
      mixpanel.trackSwitchProfileInitiate();
    }
  }, [accountSwitchOpen]);

  return (
    <>
      <Select
        value={business}
        open={accountSwitchOpen}
        disabled={!region.enableMultiBusiness}
        onValueChange={(idx) => {
          mixpanel.trackSwitchProfile();
          switchBusiness(idx);
        }}
        onOpenChange={setAccountSwitchOpen}
      >
        <SelectTrigger
          endIcon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="16"
              height="16"
              fill="none"
              viewBox="0 0 16 16"
              className="text-sidebar-neutral-11"
            >
              <mask
                id="mask0_2159_19114"
                style={{ maskType: "alpha" }}
                width="16"
                height="16"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="currentColor" d="M0 0H16V16H0z"></path>
              </mask>
              <g mask="url(#mask0_2159_19114)">
                <path
                  fill="currentColor"
                  d="M8 12.067l1.55-1.55a.658.658 0 01.483-.2c.19 0 .35.066.484.2.133.133.2.294.2.483s-.067.35-.2.483l-2.05 2.05a.585.585 0 01-.217.142.737.737 0 01-.25.042.737.737 0 01-.25-.042.585.585 0 01-.217-.142l-2.05-2.05a.658.658 0 01-.2-.483c0-.189.067-.35.2-.483a.658.658 0 01.484-.2c.188 0 .35.066.483.2L8 12.067zM8 4L6.45 5.55a.658.658 0 01-.483.2.659.659 0 01-.484-.2.658.658 0 01-.2-.483c0-.19.067-.35.2-.484l2.05-2.05a.585.585 0 01.217-.141A.738.738 0 018 2.35c.089 0 .172.014.25.042.078.027.15.075.217.141l2.05 2.05c.133.134.2.295.2.484s-.067.35-.2.483a.658.658 0 01-.484.2.658.658 0 01-.483-.2L8 4z"
                ></path>
              </g>
            </svg>
          }
          intent="outline"
          className="w-full h-[58px] border-sidebar-neutral-alpha-5 hover:border-sidebar-neutral-alpha-5"
        >
          <SelectValue>
            {business ? (
              <div className="flex items-center gap-2">
                <div className="flex-shrink-0 overflow-hidden relative w-10 h-10 rounded-full">
                  {business.photo ? (
                    <figure className="bg-secondary w-full h-full">
                      <Image
                        fill
                        src={business.photo}
                        alt={business.name}
                        className="object-cover"
                      />
                    </figure>
                  ) : (
                    <Avatar
                      fallback={getFirstCharUpperCase(business.name)}
                      className="w-full h-full"
                    />
                  )}
                </div>
                <BodySm
                  as="h3"
                  className="truncate max-w-[130px] text-sidebar-neutral-12 font-semibold"
                >
                  {business.name}
                </BodySm>
              </div>
            ) : null}
          </SelectValue>
        </SelectTrigger>
        <SelectContent
          className="px-0"
          sameAsTriggerWidth
          occupyAvailableHeight
          collisionPadding={{ bottom: 100 }}
          fixedContent={
            <div className="pb-2">
              {archivedBusinesses?.length > 0 && (
                <>
                  <SelectSeparator />
                  <div className="flex px-2 items-center justify-center">
                    <ArchivedBusinessSelect
                      archivedBusinesses={archivedBusinesses}
                    />
                  </div>
                </>
              )}

              <SelectSeparator />
              <div className="flex px-2 items-center justify-center">
                <Button
                  intent="ghost"
                  iconStart={PlusIcon}
                  className="w-full text-14"
                  onClick={() => {
                    mixpanel.trackCreateProfile();
                    setOpenProfileTypeDialog(true);
                    setAccountSwitchOpen(false);
                  }}
                >
                  {t("createNewProfile")}
                </Button>
              </div>
            </div>
          }
        >
          {businesses?.map(
            ({ role, business: { idx, name, photo, profileType } }) => (
              <SelectItem
                key={idx}
                hideIcon
                className={cn("px-2", business?.idx === idx && "bg-tertiary")}
                value={idx}
              >
                <div className="flex items-start gap-2">
                  <div className="flex-shrink-0 relative w-10 h-10 rounded-full overflow-hidden">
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
                        fallback={getFirstCharUpperCase(name)}
                        className="h-full w-full"
                      />
                    )}
                  </div>
                  <div>
                    <Tooltip>
                      <TooltipTrigger>
                        <BodySm
                          as="h3"
                          className="text-left line-clamp-2 text-default"
                        >
                          {name}
                        </BodySm>
                      </TooltipTrigger>

                      {name?.length > 30 && (
                        <TooltipContent
                          side="right"
                          sideOffset={10}
                          title={name}
                          className="max-w-[250px]"
                        />
                      )}
                    </Tooltip>

                    <p className="flex items-center gap-x-1">
                      <BodyXs as="span">{t(profileType)}</BodyXs>
                      <span className="bg-fill size-1 rounded-full"></span>
                      <BodyXs as="span">{role}</BodyXs>
                    </p>
                  </div>
                </div>
              </SelectItem>
            ),
          )}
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
  const { t } = useTranslation();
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
          title="createNewProfile"
          description="selectProfileWhichYouWantToCreate"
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
              <ButtonWithLoader type="submit">{t("continue")}</ButtonWithLoader>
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
          title="addYourBusinessDetails"
          description="letsFillUpYourBusinessInfo"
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
              {t("back")}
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
          title="addYourPersonalDetails"
          description="letsFillUpYourPersonalInfo"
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
              {t("back")}
            </Button>
          </AddPersonalForm>
        </DialogContentBasic>
      </Dialog>
    </Fragment>
  );
}

function AddPersonalForm({ children, onSuccess }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const userCountry = useUserCountry();

  const form = useForm({
    resolver: zodResolver(personalSchema),
    defaultValues: { name: "" },
  });

  const { mutate, isPending } = useCreateBusiness({
    onSuccess: () => {
      form.reset();
      onSuccess();
      toast({
        title: t("personalProfileCreatedSuccessfully"),
        description: t("letsJumpRightInAndStartManagingYourFinance"),
      });
    },
  });

  function onSubmit(values) {
    mutate({
      name: values.name,
      profile_type: PROFILE_TYPES.PERSONAL,
      country: userCountry.code,
    });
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
                <FormLabel>{t("name")}</FormLabel>
                <FormControl>
                  <Input
                    maxLength="100"
                    intent="transparent"
                    placeholder="enterYourName"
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
            {t("createPersonalProfile")}
          </ButtonWithLoader>
        </DialogFooter>
      </form>
    </Form>
  );
}

function AddBusinessForm({ children, className, onSuccess }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const userCountry = useUserCountry();

  const { mutate, isPending } = useCreateBusiness({
    onSuccess: () => {
      const name = form.getValues().businessName;
      form.reset();
      onSuccess();
      toast({
        title: "Business Profile Created Successfully!",
        description: `Let's jump right in and start managing ${name}.`,
      });
    },
  });

  const form = useForm({
    resolver: zodResolver(businessSchema),
    defaultValues: {
      businessName: "",
      businessCategory: "",
    },
  });

  async function onSubmit(values) {
    mutate({
      name: values.businessName,
      category: values.businessCategory,
      profile_type: PROFILE_TYPES.BUSINESS,
      country: userCountry.code,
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
                  <FormLabel>{t("businessName")}</FormLabel>
                  <FormControl>
                    <InputwithIcons
                      maxLength="100"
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
                      placeholder="enterYourBusinessName"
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
                    <FormLabel>{t("businessCategory")}</FormLabel>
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
          </div>
          <DialogFooter className="py-6 -mx-12 px-12  bg-tertiary justify-between">
            {children}
            <ButtonWithLoader type="submit" disabledAndLoading={isPending}>
              {t("addNewBusiness")}
            </ButtonWithLoader>
          </DialogFooter>
        </form>
      </Form>
    </div>
  );
}

function ArchivedBusinessSelect({ archivedBusinesses }) {
  const { t } = useTranslation();
  const dateFormatter = useDateFormatter();
  const switchBusiness = useBusinessStore((state) => state.switchBusiness);
  return (
    <Select
      onValueChange={(idx) => {
        mixpanel.trackSwitchProfile();
        switchBusiness(idx);
      }}
    >
      <SelectTrigger
        endIcon={<ChevronRight />}
        intent="ghost"
        className="w-full h-[58px] border-sidebar-neutral-alpha-5 hover:bg-surface active:bg-surface-hover"
      >
        <div className="w-full text-14 flex items-center justify-between px-0">
          <div className="flex flex-col items-start gap-1">
            <BodySm className="text-default">{t("archivedBusinesses")}</BodySm>
            <BodyXs>
              {t("profilesFill", { number: archivedBusinesses?.length })}
            </BodyXs>
          </div>
        </div>
      </SelectTrigger>
      <SelectContent
        side="right"
        align="start"
        sideOffset={12}
        occupyAvailableHeight
        sameAsTriggerWidth
      >
        {archivedBusinesses?.map(
          ({ business: { idx, name, photo, archivedOn } }) => (
            <SelectItem key={idx} hideIcon className="px-2" value={idx}>
              <div className="flex items-start gap-2">
                <div className="flex-shrink-0 relative w-10 h-10 rounded-full overflow-hidden">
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
                      fallback={getFirstCharUpperCase(name)}
                      className="h-full w-full"
                    />
                  )}
                </div>
                <div>
                  <Tooltip>
                    <TooltipTrigger>
                      <BodySm
                        as="h3"
                        className="text-left line-clamp-2 text-default"
                      >
                        {name}
                      </BodySm>
                    </TooltipTrigger>

                    {name?.length > 30 && (
                      <TooltipContent
                        side="right"
                        sideOffset={10}
                        title={name}
                        className="max-w-[250px]"
                      />
                    )}
                  </Tooltip>

                  <div className="flex items-center gap-x-1">
                    <BodyXs>
                      {t("archivedOn")} {dateFormatter(new Date(archivedOn))}
                    </BodyXs>
                  </div>
                </div>
              </div>
            </SelectItem>
          ),
        )}
      </SelectContent>
    </Select>
  );
}

const businessSchema = z.object({
  businessName: z.string().trim().min(1, "Please enter a business name"),
  businessCategory: z.string().min(1, "Please choose a business category"),
});

const personalSchema = z.object({
  name: z.string().trim().min(1, { message: "Please enter your name" }),
});

export { AccountSwitch };
