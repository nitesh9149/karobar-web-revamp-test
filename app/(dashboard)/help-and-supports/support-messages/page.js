"use client";
import GoBackButton from "@/components/ui/go-back-button";
import { HeadingLg } from "@/components/ui/typography";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import EmptyResult from "@/components/empty-result";
import { useEffect, useState } from "react";
import ContactSupportDialog from "@/components/contact-support-dialog";
import SupportMessageDialog from "@/components/support-message-dialog";

export default function SupportMessages() {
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
      status_value: "Pending",
      desc: "How multiple user feature works? And also why my app is not working on internet?",
      date: "2023 Sep 25",
      time: "02:51 PM",
      images: [],
    },
    {
      id: "43233",
      title: "Inquiry",
      status: "solved",
      status_value: "Solved",
      desc: "How multiple user feature works? And also why my app is not working on internet?",
      date: "2023 Sep 25",
      time: "02:51 PM",
      images: [],
    },
    {
      id: "43234",
      title: "Inquiry",
      status: "solved",
      status_value: "Solved",
      desc: "How multiple user feature works? And also why my app is not working on internet?",
      date: "2023 Sep 25",
      time: "02:51 PM",
      images: [],
    },
    {
      id: "43235",
      title: "Inquiry",
      status: "solved",
      status_value: "Solved",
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
  useEffect(() => {
    setSearchResult([...messages]);
  }, []);
  function handleFilter(value) {
    let filteredData = [];
    switch (value) {
      case "all":
        setSearchResult([...messages]);
        break;
      case "solved":
        filteredData = messages.filter((value) => {
          return value.status === "solved";
        });
        setSearchResult(filteredData);
        break;
      case "pending":
        filteredData = messages.filter((value) => {
          return value.status === "pending";
        });
        setSearchResult(filteredData);
        break;
      case "empty":
        setSearchResult([]);
    }
  }
  return (
    <section className="px-6">
      <div className="max-w-[900px] mx-auto">
        <header className="flex gap-2 py-8 items-center justify-between flex-wrap">
          <div className="flex gap-2 items-center">
            <GoBackButton />
            <HeadingLg>Suport Messages ({messages.length})</HeadingLg>
          </div>
          <div className="flex gap-2 flex-wrap">
            <Select onValueChange={handleFilter}>
              <SelectTrigger intent="outline" className="w-[180px]">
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
            {/* iconDisplay is to display plus icon on left side of button */}
            <ContactSupportDialog iconDisplay />
          </div>
        </header>
        {searchResult.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-6">
            {searchResult.map(
              ({
                id,
                title,
                status,
                status_value,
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
                  status_value={status_value}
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
            <EmptyResult
              imageSrc="/img/no-result.png"
              title="No Support Messages found!"
              description="There is no message in support. Let us know if you are facing problem by clicking contact support and our tech team will get on it."
            ></EmptyResult>
          </div>
        )}
      </div>
    </section>
  );
}
