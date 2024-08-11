import {
  Dialog,
  DialogContent,
  DialogContentBasic,
  DialogTrigger,
} from "@/components/ui/dialog";
import { RequestCallbackForm } from "./request-callback-form";

function RequestCallbackDialog({ children }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBasic title={" "} className="max-w-[500px]">
        <RequestCallbackForm />
      </DialogContentBasic>
    </Dialog>
  );
}

export { RequestCallbackDialog };
