import React, { useState } from "react";
import { GoBackButton } from "@/components/ui/go-back-button";
import { HeadingLg } from "@/components/ui/typography";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  TableSkeleton,
} from "@/components/ui/table";
import { IconButton } from "@/components/ui/icon-button";
import {
  EditIcon,
  NoPartiesCreatedIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import {
  AddCategoryForm,
  CategoryDialogContent,
} from "@/components/add-category-form";
import { useToast } from "@/hooks/use-toast";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import { SearchInput } from "@/components/ui/input";
import { useDebounce } from "@/hooks/use-debounce";
import Image from "next/image";
import {
  useDeletePartyCategory,
  usePartyCategories,
} from "../queries-mutations";
import mixpanel from "@/lib/mixpanel";
import { debounceMixpanelTracking } from "@/utils";
import { useTranslation } from "next-i18next";
import { TextHoverCard } from "@/components/hover-cards";

const debouncedTrackSearchCategory = debounceMixpanelTracking(({ value }) => {
  // value must be defined in order to emit a search event
  if (value) {
    mixpanel.trackSearchCategory({ partyCategory: true });
  }
});

export const PartiesCategories = () => {
  const [query, setQuery] = useState("");
  const { t } = useTranslation();
  const debouncedQuery = useDebounce(query);
  const numberFormatter = useNumberFormatter();

  const { data: partyCategories, isLoading } = usePartyCategories({
    search: debouncedQuery,
  });

  const isInitialParams = debouncedQuery === "";

  return (
    <div className="w-full">
      <div className="flex flex-col items-start md:items-center md:flex-row justify-between mb-6 gap-y-4">
        <div className="flex items-center gap-1">
          <GoBackButton />
          <HeadingLg>{t("managePartyCategories")}</HeadingLg>
        </div>
        <AddCategoryDialog />
      </div>

      {isInitialParams && !isLoading && !partyCategories.length ? (
        <Empty className="max-w-[400px] px-4 pt-10 pb-16 flex flex-col items-center justify-center">
          <div className="px-10 py-9">
            <NoPartiesCreatedIcon />
          </div>
          <div className="space-y-1.5">
            <EmptyTitle className="text-20 font-semibold">
              {t("notPartiesCategoryCreatedYet")}!
            </EmptyTitle>
            <EmptyDescription>
              {t("groupPartiesUnderCategories")}
            </EmptyDescription>
          </div>
        </Empty>
      ) : (
        <div className="space-y-4">
          <SearchInput
            size="slim"
            value={query}
            onValueChange={(value) => {
              setQuery(value);
              debouncedTrackSearchCategory({ value });
            }}
            placeholder={`${t("searchPartyCategory")}...`}
          />

          {partyCategories?.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>{t("categoryName")}</TableHead>
                  <TableHead>{t("totalParties")}</TableHead>
                  <TableHead action>{t("action")}</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {isLoading ? (
                  <TableSkeleton col={3} />
                ) : (
                  partyCategories?.map(({ total_parties, idx, name }) => (
                    <TableRow key={idx}>
                      <TableCell>
                        <TextHoverCard text={name} />
                      </TableCell>
                      <TableCell>{numberFormatter(total_parties)}</TableCell>

                      <TableCell action className="gap-3">
                        <EditCategoryDialog name={name} idx={idx} />
                        <DeleteCategoryDialog
                          idx={idx}
                          canDelete={total_parties === 0}
                        />
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          ) : (
            <div className="h-full grid place-content-center">
              <Empty>
                <figure className="w-[226px] aspect-square  mx-auto relative">
                  <Image
                    fill
                    className="object-cover"
                    src="/img/empty-list.webp"
                    alt="Image for Empty List"
                  />
                </figure>
                <EmptyHeader className="max-w-[400px] px-3">
                  <EmptyTitle>{t("noCategoryFound")}</EmptyTitle>
                  <EmptyDescription>
                    {t("trySearchWithDiffCategoryName")}
                  </EmptyDescription>
                </EmptyHeader>
              </Empty>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

const DeleteCategoryDialog = ({ idx, canDelete }) => {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const { mutate, isPending } = useDeletePartyCategory({
    onSuccess: () => {
      setOpen(false);
      toast({ title: t("partyCategoryDeletedSuccessfully") });
    },

    onError(error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? t("somethingWentWrong"),
      });
    },
  });

  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger asChild>
        <IconButton
          intent="neutralSoft"
          label="Delete Category"
          className="bg-transparent hover:text-icon-error text-icon-error"
        >
          <TrashIcon />
        </IconButton>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        className="lg:max-w-md"
        title={
          canDelete ? `${t("deleteCategory")}?` : t("cannotDeleteCategory")
        }
        description={
          canDelete
            ? `${t("deleteCategoryConfirm")}`
            : t("cannotDeleteCategoryDesc")
        }
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button intent="outline" size="2">
              {t(canDelete ? "noKeep" : "okayGotIt")}
            </Button>
          </AlertDialogCancel>
          {canDelete && (
            <ButtonWithLoader
              size="2"
              intent="danger"
              onClick={() => mutate(idx)}
              disabledAndLoading={isPending}
            >
              {t("yesDelete")}
            </ButtonWithLoader>
          )}
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};

const AddCategoryDialog = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="md:w-auto w-full" size="2" iconStart={PlusIcon}>
          {t("addNewCategory")}
        </Button>
      </DialogTrigger>
      <CategoryDialogContent title={t("createPartyCategory")}>
        <AddCategoryForm afterSuccess={() => setOpen(false)} />
      </CategoryDialogContent>
    </Dialog>
  );
};

const EditCategoryDialog = ({ name, idx }) => {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <IconButton intent="ghost" label="Edit Category">
          <EditIcon />
        </IconButton>
      </DialogTrigger>
      <CategoryDialogContent title="editPartyCategory">
        <AddCategoryForm
          editMode
          idx={idx}
          name={name}
          afterSuccess={() => setOpen(false)}
        />
      </CategoryDialogContent>
    </Dialog>
  );
};
