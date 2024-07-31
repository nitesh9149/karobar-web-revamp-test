import { Dialog } from "../ui/dialog";
import { AddNewItemDialogContent, AddnewItemForm } from "./add-new-item-form";

export const AddNewItemDialog = ({
  itemName,
  showItemDialog,
  setShowItemDialog,
  settings,
  responseData
}) => {
  return (
    <>
      <Dialog open={showItemDialog} onOpenChange={setShowItemDialog}>
        <AddNewItemDialogContent title="Add New Item">
          <AddnewItemForm
            initialvalues={{ name: itemName }}
            settings={settings}
            onSuccessForm={(data) => {
              setShowItemDialog(false);
              responseData(data)
            }}
          />
        </AddNewItemDialogContent>
      </Dialog>
    </>
  );
};
