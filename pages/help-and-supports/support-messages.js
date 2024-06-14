import { GoBackButton } from "@/components/ui/go-back-button";
import { BodySm, HeadingLg } from "@/components/ui/typography";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { EmptyResultState } from "@/components/empty-result-state";
import { useState } from "react";
import { ContactSupportDialog } from "@/components/contact-support-dialog";
import { SupportMessageCard } from "@/components/help-and-supports/support-message-card";
import { Button } from "@/components/ui/button";
import { PlusIcon } from "@/components/icons";
import { useQuery, keepPreviousData } from "@tanstack/react-query";
import { authAxios } from "@/lib/axios";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { Skeleton } from "@/components/ui/skeleton";
import { PaginationSection } from "@/components/pagination-section";
import { LoadingIndicator } from "@/components/ui/loading-indicator";
import { NextSeo } from "next-seo";

export default function SupportMessages() {
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedMessageType, setSelectedMessageType] = useState(
    messageFilter[0].value
  );
  const { data, isLoading, isPlaceholderData, isRefetching } = useQuery({
    queryKey: ["tickets", currentPage, selectedMessageType],
    placeholderData: keepPreviousData,
    queryFn: async function () {
      let filterType = selectedMessageType == "all" ? "" : selectedMessageType;
      const response = await authAxios.get(
        "/support/tickets/?page=" +
          currentPage +
          "&status=" +
          filterType +
          "&page_size=10"
      );
      response.data.results?.forEach((element) => {
        element.images = [];
        if (element.image_1) {
          element.images.push(element.image_1);
        }
        if (element.image_2) {
          element.images.push(element.image_2);
        }
        if (element.image_3) {
          element.images.push(element.image_3);
        }
      });
      return response.data;
    },
  });
  const searchResult = data?.results;
  return (
    <>
      <NextSeo title="Support Messages" />
      <section className="px-6 pb-6">
        <div className="max-w-[900px] mx-auto">
          <header className="flex gap-4 py-8 items-center justify-between flex-wrap">
            <div className="flex gap-2 items-center">
              <GoBackButton />
              <HeadingLg>
                Support Messages {data?.count > 0 && `(${data?.count})`}
              </HeadingLg>
            </div>
            <div className="flex gap-2 flex-wrap w-full sm:w-fit">
              <Select
                value={selectedMessageType}
                onValueChange={(value) => {
                  setSelectedMessageType(value);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger intent="outline" className="w-full sm:w-[180px]">
                  <SelectValue placeholder="All Messages">
                    {
                      messageFilter.find(
                        (option) => option.value === selectedMessageType
                      )?.title
                    }
                  </SelectValue>
                </SelectTrigger>
                <SelectContent>
                  {messageFilter.map((item) => (
                    <SelectItemWithItemText key={item.id} value={item.value}>
                      {item.title}
                    </SelectItemWithItemText>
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

          {searchResult?.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-6">
              {searchResult?.map(
                ({
                  idx,
                  number,
                  subject_title,
                  status,
                  status_title,
                  message,
                  created_on,
                  modified_on,
                  images,
                  remarks,
                }) => (
                  <SupportMessageCard
                    key={idx}
                    id={idx}
                    number={number}
                    title={subject_title}
                    status={status}
                    statusValue={status_title}
                    desc={message}
                    date={created_on}
                    solvedDate={modified_on}
                    remarks={remarks}
                    images={images}
                  />
                )
              )}
            </div>
          ) : isLoading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 gap-6">
              <Skeleton className="w-[438] h-[217px] rounded-5" />
              <Skeleton className="w-[438] h-[217px] rounded-5" />
              <Skeleton className="w-[438] h-[217px] rounded-5" />
              <Skeleton className="w-[438] h-[217px] rounded-5" />
            </div>
          ) : (
            <div className="py-10">
              <EmptyResultState
                imageSrc="/img/no-result.png"
                title="No Support Messages found!"
                description="There is no message in support. Let us know if you are facing problem by clicking contact support and our tech team will get on it."
              />
            </div>
          )}
          {searchResult?.length > 0 && (
            <div className="flex justify-between items-center mt-4">
              {!isLoading && (
                <BodySm className="text-default">
                  Showing {currentPage * 10 - 9} to{" "}
                  {!isPlaceholderData && (
                    <span>
                      {(currentPage - 1) * 10 + searchResult?.length}{" "}
                    </span>
                  )}
                  of {data?.count} results
                </BodySm>
              )}
              <PaginationSection
                pageSize={10}
                pagesCount={data?.count}
                nextPage={data?.next}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                isPlaceholderData={isPlaceholderData}
              />
            </div>
          )}
        </div>
      </section>
      <LoadingIndicator loading={isRefetching} />
    </>
  );
}

DashboardLayoutWrapper(SupportMessages);

const messageFilter = [
  { id: 1, title: "All Messages", value: "all" },
  { id: 2, title: "Solved", value: "solved" },
  { id: 3, title: "Pending", value: "pending" },
];
