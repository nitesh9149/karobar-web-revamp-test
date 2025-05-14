import {
  Dialog,
  DialogTrigger,
  DialogContentBordered,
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
        className="max-w-[500px]"
        onEscapeKeyDown={(event) => {
          if (hide) {
            event.preventDefault();
          }
        }}
      >
        <div>
          <ContactSupportForm onImagePreview={onImagePreview} />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

export { ContactSupportDialog };
