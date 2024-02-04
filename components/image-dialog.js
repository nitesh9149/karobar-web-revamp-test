import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import Image from "next/image";
export default function ImageDialog({ image }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Image
          alt="support message images"
          className="rounded-2 w-12 h-12 cursor-pointer object-contain"
          src={image}
          width={48}
          height={48}
        />
      </DialogTrigger>
      <DialogContent>
        <Image
          alt="support message images"
          key={image}
          className="pt-12 pb-12 w-full max-h-[588px] object-contain"
          src={image}
          width={460}
          height={588}
        />
      </DialogContent>
    </Dialog>
  );
}
