import {
  Dialog,
  DialogContent,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ContactSupportForm } from "./contact-support-form";

function ContactSupportDialog({ children }) {
  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered className="max-w-[500px] overflow-hidden">
        <div>
          <ContactSupportForm />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

export { ContactSupportDialog };
