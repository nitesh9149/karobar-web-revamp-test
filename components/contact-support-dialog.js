import {
  Dialog,
  DialogContent,
  DialogContentBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import { ContactSupportForm } from "./contact-support-form";
import { useState } from "react";

function ContactSupportDialog({ children }) {
  const [hide, setHide] = useState(false);
  function onImagePreview(value) {
    setHide(value);
  }

  return (
    <Dialog>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        hidden={hide}
        onEscapeKeyDown={(event) => {
          if (hide) {
            event.preventDefault();
          }
        }}
        className="max-w-[500px]"
      >
        <div>
          <ContactSupportForm onImagePreview={onImagePreview} />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

export { ContactSupportDialog };
