import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { SupportMessageCard } from "@/components/help-and-supports/support-message-card";
import { Badge } from "@/components/ui/badge";
import { Button } from "../ui/button";
import { WhatsappIcon } from "../icons";
import ImageDialog from "../image-dialog";
function SupportMessageDialog({
  id,
  title,
  status,
  statusValue,
  desc,
  date,
  time,
  images,
}) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <SupportMessageCard
          id={id}
          title={title}
          status={status}
          statusValue={statusValue}
          desc={desc}
          date={date}
          time={time}
          images={images}
        />
      </DialogTrigger>
      <DialogContent className="max-w-[500px]">
        <DialogHeader>
          <DialogTitle>
            {title} - #{id}
          </DialogTitle>

          <DialogDescription className="text-default text-18">
            {desc}
          </DialogDescription>
        </DialogHeader>
        {images.length > 0 && (
          <div className="flex pb-3 gap-x-2 pt-4">
            {images.map((image) => (
              <ImageDialog key={image} image={image} />
            ))}
          </div>
        )}
        <ul className="mt-6 border border-soft rounded-4">
          <li className="flex p-4 border-b border-b-soft">
            <div className="w-[120px]">Status: </div>
            <div>
              <Badge
                intent={status === "pending" ? "orangeSoft" : "primarySoft"}
              >
                <span className="text-12 material-symbols-outlined filled-icon">
                  {status === "pending" ? "update" : "check_circle"}
                </span>{" "}
                {statusValue}
              </Badge>
            </div>
          </li>
          <li className="flex p-4 border-b border-b-soft">
            <div className="w-[120px]">Issued Date:</div>
            <div>
              {date} {time}
            </div>
          </li>
          <li className="flex p-4 border-b border-b-soft">
            <div className="w-[120px]">Solved Date:</div>
            <div>--</div>
          </li>
          <li className="flex p-4">
            <div className="w-[120px]">Remarks:</div>
            <div>--</div>
          </li>
        </ul>
        <DialogFooter>
          <Button intent="outline">
            {" "}
            <WhatsappIcon /> Chat with Us
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
export { SupportMessageDialog };
