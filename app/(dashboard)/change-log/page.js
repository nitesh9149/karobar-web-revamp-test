"use client";
import { WatchVideoDialog } from "@/components/watch-video-dialog";
import {
  BodyMd,
  BodySm,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";

export default function ChangeLog() {
  function getId(url) {
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    return match && match[2].length === 11 ? match[2] : null;
  }
  let changeLogList = [
    {
      id: 1,
      date: "Wed, Jan 29, 2024",
      title: "New January karobar update is live now",
      link: "https://www.youtube.com/watch?v=G6he_-asZag",
      linkEmbed:
        "https://www.youtube.com/embed/" +
        getId("https://www.youtube.com/watch?v=G6he_-asZag"),
      changeLog: [
        "Added Karobar Quick Entry in the homepage to recordtransactions faster",
        "New homepage layout to view parties and transactions",
        "Upload images on Income Expense- Share greeting cards directly to social media",
        "View respective transaction details while clicking reports",
        "Hide karobar branding on pdf file name for premium users",
        "Option to remove user & business image",
        "Added more business categories for you to select",
        "View learn-to-use videos within the app",
      ],
    },
    {
      id: 2,
      date: "Wed, Jan 29, 2024",
      title: "New January karobar update is live now",
      link: "",
      linkEmbed: "",
      changeLog: [
        "Added Karobar Quick Entry in the homepage to recordtransactions faster",
        "New homepage layout to view parties and transactions",
        "Upload images on Income Expense- Share greeting cards directly to social media",
        "View respective transaction details while clicking reports",
        "Hide karobar branding on pdf file name for premium users",
        "Option to remove user & business image",
      ],
    },
    {
      id: 3,
      date: "Wed, Jan 29, 2024",
      title: "New January karobar update is live now",
      video: "",
      link: "",
      linkEmbed: "",
      changeLog: [
        "Added Karobar Quick Entry in the homepage to recordtransactions faster",
        "New homepage layout to view parties and transactions",
        "Upload images on Income Expense- Share greeting cards directly to social media",
        "View respective transaction details while clicking reports",
        "Hide karobar branding on pdf file name for premium users",
        "Option to remove user & business image",
        "Added more business categories for you to select",
        "View learn-to-use videos within the app",
        "Option hk to remove user & business image",
        "Added lkjl more business categories for you to select",
        "View poip learn-to-use videos within the app",
      ],
    },
  ];
  return (
    <section className="px-6 pt-8">
      <div className="max-w-[690px] mx-auto">
        <header>
          <HeadingXl className="pb-3">
            Check out what&apos;s new at New Karobar
          </HeadingXl>
          <BodyMd className="text-default-secondary">
            Don&apos;t miss anything from Karobar{" "}
          </BodyMd>
        </header>
        <div className="pt-10">
          <ul>
            {changeLogList.map((list) => (
              <li key={list.id} className="flex gap-x-4">
                <div className="mt-1 relative after:content-[''] after:absolute after:h-[calc(100%-14px)] after:w-[1px] after:bg-fill-primary after:left-[5.5px] after:top-[15px]">
                  <div className="w-3 h-3 bg-fill-primary rounded-full"></div>
                </div>
                <div className="pb-6">
                  <BodySm className="text-primary pb-1">{list?.date}</BodySm>
                  <HeadingMd weight={"600"} className="pb-3">
                    {list?.title}
                  </HeadingMd>
                  <ul className="text-default-secondary leading-7 pb-6">
                    {list.changeLog.map((item) => (
                      <li key={item}>- {item}</li>
                    ))}
                  </ul>
                  {list?.link && (
                    <WatchVideoDialog
                      videoLabel="Watch Video"
                      linkEmbed={list?.linkEmbed}
                      title={list?.title}
                    />
                  )}
                </div>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
