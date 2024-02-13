import Image from "next/image";
import { BodyLg } from "../ui/typography";
import { Dialog, DialogContent, DialogTrigger } from "../ui/dialog";

function TutorialVideoCard({ thumbnail, title, linkEmbed }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <div className="border border-soft bg-secondary rounded-4 cursor-pointer overflow-hidden group ">
          <div className="w-full h-auto sm:h-[246px] relative overflow-hidden">
            <Image
              className="w-full h-full"
              src={thumbnail}
              width={438}
              height={246}
              alt={title}
            />
            <div className="w-full h-full bg-overlay-light absolute top-0 z-10 flex justify-center items-center opacity-0 group-hover:opacity-100">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="64"
                height="65"
                fill="none"
                viewBox="0 0 64 65"
              >
                <g>
                  <path
                    fill="#fff"
                    d="M21.333 19.042H42.666V45.709H21.333z"
                  ></path>
                  <g>
                    <path
                      fill="#E54666"
                      fillRule="evenodd"
                      d="M32 59.041c14.727 0 26.666-11.939 26.666-26.666C58.666 17.647 46.727 5.708 32 5.708c-14.728 0-26.667 11.94-26.667 26.667C5.333 47.102 17.273 59.04 32 59.04zm-3.484-16.41l12.587-7.432c2.084-1.231 2.084-4.417 0-5.648l-12.587-7.432C26.49 20.923 24 22.48 24 24.943v14.863c0 2.463 2.49 4.02 4.516 2.824z"
                      clipRule="evenodd"
                    ></path>
                  </g>
                </g>
              </svg>
            </div>
          </div>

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
          allowFullScreen
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        ></iframe>
      </DialogContent>
    </Dialog>
  );
}
export { TutorialVideoCard };
