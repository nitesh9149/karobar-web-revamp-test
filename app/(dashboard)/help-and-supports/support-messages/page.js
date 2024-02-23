"use client";
import { GoBackButton } from "@/components/ui/go-back-button";
import { HeadingLg } from "@/components/ui/typography";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyResultState } from "@/components/empty-result-state";
import { useEffect, useState } from "react";
import { ContactSupportDialog } from "@/components/contact-support-dialog";
import { SupportMessageDialog } from "@/components/help-and-supports/support-message-dialog";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";

export default function SupportMessages() {
  const [selectedMessageType, setSelectedMessageType] = useState(undefined);
  useEffect(() => {
    setSelectedMessageType("all");
  }, []);
  useEffect(() => {
    handleFilter(selectedMessageType);
  }, [selectedMessageType]);

  const messageFilter = [
    { id: 1, title: "All Messages", value: "all" },
    { id: 2, title: "Solved", value: "solved" },
    { id: 3, title: "Pending", value: "pending" },
    { id: 4, title: "Empty", value: "empty" },
  ];
  const messages = [
    {
      id: "43232",
      title: "Inquiry",
      status: "pending",
      statusValue: "Pending",
      desc: "How multiple user feature works? And also why my app is not working on internet?",
      date: "2023 Sep 25",
      time: "02:51 PM",
      images: [],
    },
    {
      id: "43233",
      title: "Inquiry",
      status: "solved",
      statusValue: "Solved",
      desc: "How multiple user feature works? And also why my app is not working on internet?",
      date: "2023 Sep 25",
      time: "02:51 PM",
      images: [],
    },
    {
      id: "43234",
      title: "Inquiry",
      status: "solved",
      statusValue: "Solved",
      desc: "How multiple user feature works? And also why my app is not working on internet?",
      date: "2023 Sep 25",
      time: "02:51 PM",
      images: [],
    },
    {
      id: "43235",
      title: "Inquiry",
      status: "solved",
      statusValue: "Solved",
      desc: "How multiple user feature works? And also why my app is not working on internet?",
      date: "2023 Sep 25",
      time: "02:51 PM",
      images: [
        "https://karobarproduction.s3.amazonaws.com/media/9807036300/Sajilo%20Bazzar/sample_6_hGugQKl.jpg",
        "https://karobarproduction.s3.amazonaws.com/media/9807036300/Sajilo%20Bazzar/Website_program-headers_s_software.png",
        "https://karobarproduction.s3.amazonaws.com/media/9807036300/Sajilo%20Bazzar/0305.png",
      ],
    },
  ];
  const [searchResult, setSearchResult] = useState([...messages]);
  function handleFilter(status) {
    if (status === "all") {
      setSearchResult([...messages]);
    } else {
      let filteredData = messages.filter((value) => {
        return value.status === status;
      });
      setSearchResult(filteredData);
    }
  }
  return (
    <section className="px-6 pb-6">
      <div className="max-w-[900px] mx-auto">
        <header className="flex gap-4 py-8 items-center justify-between flex-wrap">
          <div className="flex gap-2 items-center">
            <GoBackButton />
            <HeadingLg>Support Messages ({messages.length})</HeadingLg>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Select
              value={selectedMessageType}
              onValueChange={setSelectedMessageType}
            >
              <SelectTrigger intent="outline" className="w-fill sm:w-[180px]">
                <SelectValue placeholder="All Messages" />
              </SelectTrigger>
              <SelectContent>
                {messageFilter.map((item) => (
                  <SelectItem key={item.id} value={item.value}>
                    {item.title}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <ContactSupportDialog>
              <Button
                size="2"
                iconStart={PlusIcon}
                className="w-full sm:w-auto"
              >
                <span>Contact Support</span>
              </Button>
            </ContactSupportDialog>
          </div>
        </header>
        {searchResult.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-6">
            {searchResult.map(
              ({
                id,
                title,
                status,
                statusValue,
                desc,
                date,
                time,
                images,
              }) => (
                <SupportMessageDialog
                  key={id}
                  id={id}
                  title={title}
                  status={status}
                  statusValue={statusValue}
                  desc={desc}
                  date={date}
                  time={time}
                  images={images}
                />
              )
            )}
          </div>
        ) : (
          <div className="py-10">
            <EmptyResultState
              imageSrc="/img/no-result.png"
              title="No Support Messages found!"
              description="There is no message in support. Let us know if you are facing problem by clicking contact support and our tech team will get on it."
            ></EmptyResultState>
          </div>
        )}
      </div>
    </section>
  );
}
