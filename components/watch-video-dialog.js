import { cn } from "@/utils";
import { PlayIcon } from "./icons";
import { IFrameWithFallback } from "./iframe";
import { Button } from "./ui/button";
import {
  Dialog,
  DialogContentBasic,
  DialogTrigger,
} from "@/components/ui/dialog";

function WatchVideoDialog({
  linkEmbed,
  title,
  videoLabel,
  iconStartClassName,
  className,
  size,
  intent = "link",
}) {
  let link = "https://www.youtube.com/embed/" + linkEmbed;
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button
          iconStart={PlayIcon}
          iconStartClassName={iconStartClassName}
          className={cn("px-0 pb-0", className)}
          intent={intent}
          size={size}
        >
          {videoLabel}
        </Button>
      </DialogTrigger>
      <DialogContentBasic
        title={" "}
        className="video-play-dialog max-w-[1080px] min-h-[604px] bg-transparent border-none shadow-0"
      >
        <IFrameWithFallback linkEmbed={link} title={title} />
      </DialogContentBasic>
    </Dialog>
  );
}
export { WatchVideoDialog };
