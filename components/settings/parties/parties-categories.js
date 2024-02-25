"use client";
import React from "react";
import { GoBackButton } from "../../ui/go-back-button";
import { HeadingLg } from "../../ui/typography";
import { Button } from "../../ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../../ui/table";
import { IconButton } from "../../ui/icon-button";
import {
  EditIcon,
  NoPartiesCreatedIcon,
  PlusIcon,
  TrashIcon,
} from "../../icons";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { AddCategoryForm } from "../../add-category-form";
import {
  Empty,
  EmptyDescription,
  EmptyTitle,
} from "@/components/ui/empty-state";

const parties = [
  { id: 1, name: "Category1", total: 10 },
  { id: 2, name: "Category2", total: 15 },
  { id: 3, name: "Category3", total: 20 },
  { id: 4, name: "Category4", total: 13 },
  { id: 5, name: "Category5", total: 5 },
];

export const PartiesCategories = () => {
  return (
    <div className="w-full lg:max-w-[620px] min-h-full">
      <div className="flex flex-col items-start md:items-center md:flex-row justify-between py-6 gap-y-4">
        <div className="flex items-center gap-1">
          <GoBackButton />
          <HeadingLg>Manage Parties Categories</HeadingLg>
        </div>
        <AddCategoryModal />
      </div>
      {parties?.length > 0 ? (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Category Name</TableHead>
              <TableHead>Total Parties</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {parties.map(({ id, name, total }) => (
              <TableRow key={id}>
                <TableCell>{name}</TableCell>
                <TableCell>{total}</TableCell>
                <TableCell className="gap-3">
                  <EditCategoryModal category={{ id, name }} />
                  <DeleteCategoryDialog category={{ id, name }} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      ) : (
        <Empty className="px-4 pt-10 pb-16 flex flex-col items-center justify-center">
          <div className="px-10 py-9">
            <NoPartiesCreatedIcon />
          </div>
          <EmptyTitle className="text-20 font-semibold">
            No Parties Categories Created Yet.
          </EmptyTitle>
          <EmptyDescription>
            Add Additional fields for item details and manage items easily on
            inventory.
          </EmptyDescription>
        </Empty>
      )}
    </div>
  );
};

const DeleteCategoryDialog = ({ category }) => {
  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <IconButton
          intent="neutralSoft"
          label="Delete Category"
          className="bg-transparent hover:text-icon-error text-icon-error"
        >
          <TrashIcon />
        </IconButton>
      </AlertDialogTrigger>
      <AlertDialogContent className="lg:max-w-md">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Category</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogDescription className="text-default">
          Are you sure you want to delete the party Category?
        </AlertDialogDescription>
        <AlertDialogFooter className="gap-4">
          <AlertDialogCancel asChild>
            <Button intent="outline" size="2">
              Cancel
            </Button>
          </AlertDialogCancel>
          <Button intent="danger" size="2">
            Yes Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

const AddCategoryModal = () => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button size="2" iconStart={PlusIcon}>
          Add New Category
        </Button>
      </DialogTrigger>
      <DialogContent className="p-0 lg:max-w-md overflow-y-auto">
        <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
          <DialogTitle>Create Party Category</DialogTitle>
        </DialogHeader>
        <AddCategoryForm />
      </DialogContent>
    </Dialog>
  );
};

const EditCategoryModal = ({ category }) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <IconButton intent="ghost" label="Edit Category">
          <EditIcon />
        </IconButton>
      </DialogTrigger>
      <DialogContent className="p-0 lg:max-w-md overflow-y-auto">
        <DialogHeader className="py-3.5 px-6 border-b-2 border-b-soft">
          <DialogTitle>Edit Category</DialogTitle>
        </DialogHeader>
        <AddCategoryForm mode="edit" category={category} />
      </DialogContent>
    </Dialog>
  );
};
