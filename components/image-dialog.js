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
      <DialogContent className="image-preview-dialog border-none bg-white w-full sm:w-fit shadow-0 px-0">
        <Image
          alt="support message images"
          key={image}
          className="w-full sm:w-[500px] h-[500px] bg-white object-contain"
          src={image}
          width={500}
          height={500}
        />
      </DialogContent>
    </Dialog>
  );
}
