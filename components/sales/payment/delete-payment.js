import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";

export const DeletePaymentDialog = ({ isOpen, onClose }) => {
  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContentBasic
        className="max-w-md"
        title="Delete Transaction"
        description="Are you sure you want to delete this transaction? The transaction
            cannot be recovered once it has been deleted."
      >
        <AlertDialogFooter>
          <Button intent="outline" size="2">
            Yes, Delete
          </Button>
          <AlertDialogCancel asChild>
            <Button intent="danger" size="2">
              Cancel
            </Button>
          </AlertDialogCancel>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
};
