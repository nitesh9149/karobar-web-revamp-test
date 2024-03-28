import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";
import { RequestCallbackForm } from "./request-callback-form";

function RequestCallbackDialog({ children }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="max-w-[500px]">
        <RequestCallbackForm />
      </DialogContent>
    </Dialog>
  );
}

export { RequestCallbackDialog };
