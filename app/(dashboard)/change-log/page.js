import { Button } from "@/components/ui/button";
import {
  BodyMd,
  BodySm,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";

export default function ChangeLog() {
  let changeLogList = [
    {
      id: 1,
      date: "Wed, Jan 29, 2024",
      title: "New January karobar update is live now",
      video: "video",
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
      video: "",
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
      id: 3,
      date: "Wed, Jan 29, 2024",
      title: "New January karobar update is live now",
      video: "",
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
  ];
  return (
    <div className="h-[calc(100dvh-4rem)] overflow-auto">
      <section className="px-6 py-8">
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
                  <div className="mt-1 relative after:content-[''] after:absolute after:h-full after:w-[1px] after:bg-fill-primary after:left-[5.5px] after:top-[6px]">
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
                    {list?.video && (
                      <Button className="!px-0 !py-0 mb-6" intent="link">
                        <svg
                          xmlns="http://www.w3.org/2000/svg"
                          width="16"
                          height="16"
                          fill="none"
                          viewBox="0 0 16 16"
                        >
                          <g>
                            <path
                              fill="#3AB98D"
                              d="M7.1 10.5l3.25-2.083A.47.47 0 0010.583 8a.47.47 0 00-.233-.417L7.1 5.5a.459.459 0 00-.509-.025.47.47 0 00-.258.442v4.166c0 .2.086.348.258.442A.459.459 0 007.1 10.5zm.9 4.167a6.492 6.492 0 01-2.6-.525 6.732 6.732 0 01-2.117-1.425A6.733 6.733 0 011.858 10.6 6.492 6.492 0 011.333 8c0-.922.175-1.789.525-2.6a6.732 6.732 0 011.425-2.117c.6-.6 1.306-1.075 2.117-1.425A6.492 6.492 0 018 1.333c.922 0 1.789.175 2.6.525.81.35 1.516.825 2.116 1.425.6.6 1.075 1.306 1.425 2.117.35.811.525 1.678.525 2.6 0 .922-.175 1.789-.525 2.6a6.733 6.733 0 01-1.425 2.117c-.6.6-1.305 1.075-2.116 1.425a6.492 6.492 0 01-2.6.525z"
                            ></path>
                          </g>
                        </svg>
                        Watch Video
                      </Button>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
    </div>
  );
}
