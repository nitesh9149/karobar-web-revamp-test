import { FlexGrow } from "@/components/flex-grow";
import { Button } from "@/components/ui/button";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import React from "react";

function Page({ title, subtitle, buttonChildren, children, ...props }) {
  return (
    <div className="px-8 py-6" {...props}>
      <div className="grid grid-cols-3">
        <div className="flex items-center">
          <button className="flex items-center justify-center w-9 h-9 rounded-full hover:bg-sidebar-primary-9 text-icon-icon">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="20"
              height="20"
              fill="none"
              viewBox="0 0 20 20"
            >
              <path
                fill="currentcolor"
                fillRule="evenodd"
                d="M16.75 10a.75.75 0 01-.75.75H6.31l2.72 2.72a.75.75 0 01-1.06 1.06l-4-4a.75.75 0 010-1.06l4-4a.75.75 0 011.06 1.06L6.31 9.25H16a.75.75 0 01.75.75z"
                clipRule="evenodd"
              ></path>
            </svg>
          </button>

          <HeadingLg>{title}</HeadingLg>
          <FlexGrow />
          <div className="flex gap-x-2">{buttonChildren}</div>
        </div>
        <BodyMd className="mt-1">{subtitle}</BodyMd>
      </div>
      {children}
    </div>
  );
}

function DummyPage() {
  return (
    <Page
      title="Title is the home"
      subtitle="Lorem ipsum dolor sit amet consectetur adipisicing elit. Earum eum aperiam non natus corrupti mollitia consequatur ex, adipisci magni illum ad architecto voluptate saepe hic repellendus deleniti quod reprehenderit? Debitis."
      buttonChildren={
        <>
          <Button size="2" intent="outline">
            Cancel{" "}
          </Button>
          <Button size="2">Save</Button>
        </>
      }
    ></Page>
  );
}

export default DummyPage;
