import Image from "next/image";
import { BodyLg } from "./ui/typography";
import { Dialog, DialogContent, DialogTrigger } from "./ui/dialog";

function TutorialVideoCard({ thumbnail, title, linkEmbed }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="border border-soft bg-secondary rounded-4 cursor-pointer">
          <Image
            className="w-full"
            src={thumbnail}
            width={438}
            height={246}
            alt={title}
          />
          <BodyLg weight={"500"} className="p-4 truncate">
            {title}
          </BodyLg>
        </div>
      </DialogTrigger>
      <DialogContent className="video-play-dialog max-w-[1080px] min-h-[604px] bg-transparent border-none shadow-0">
        <iframe
          className="w-full h-[604px] mt-8 rounded-5"
          src={linkEmbed}
          title={title}
          frameborder="0"
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        ></iframe>
      </DialogContent>
    </Dialog>
  );
}
export { TutorialVideoCard };
