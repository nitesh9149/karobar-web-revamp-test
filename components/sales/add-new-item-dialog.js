import { useAllInventoryCategories } from "@/query-mutations/inventory";
import { Dialog } from "../ui/dialog";
import { AddNewItemDialogContent, AddnewItemForm } from "./add-new-item-form";

export const AddNewItemDialog = ({
  itemName,
  showItemDialog,
  setShowItemDialog,
  settings,
  onItemCreate,
}) => {
  const { data: categories } = useAllInventoryCategories();

  const defaultCategory = categories?.find((category) => {
    return (
      category?.name?.toLowerCase().trim().split(" ").join("") === "general"
    );
  });
  return (
    <>
      <Dialog open={showItemDialog} onOpenChange={setShowItemDialog}>
        <AddNewItemDialogContent title="Add New Item">
          <AddnewItemForm
            initialvalues={{ name: itemName, category: defaultCategory }}
            settings={settings}
            onSuccessForm={(data) => {
              setShowItemDialog(false);
              onItemCreate(data);
            }}
          />
        </AddNewItemDialogContent>
      </Dialog>
    </>
  );
};
