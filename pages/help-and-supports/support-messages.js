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
import {
  Pagination,
  PaginationContent,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import Head from "next/head";
import { Skeleton } from "@/components/ui/skeleton";

export default function SupportMessages() {
  const [page, setPage] = useState(1);
  const [selectedMessageType, setSelectedMessageType] = useState(
    messageFilter[0].value
  );
  const { data, isLoading, isPlaceholderData } = useQuery({
    queryKey: ["tickets", page, selectedMessageType],
    placeholderData: keepPreviousData,
    queryFn: async function () {
      let filterType = selectedMessageType == "all" ? "" : selectedMessageType;
      const response = await authAxios.get(
        "/support/tickets/?page=" + page + "&status=" + filterType
      );
      let pages = [];
      let nrOfPages = Math.ceil(response.data?.count / 10);
      for (let page = 1; page <= nrOfPages; page++) {
        pages.push({ pageNo: page });
      }
      response.data.pages = pages;
      return response.data;
    },
  });
  const searchResult = data?.results;
  return (
    <>
      <Head>
        <title>Support Messages</title>
      </Head>
      <section className="px-6 pb-6">
        <div className="max-w-[900px] mx-auto">
          <header className="flex gap-4 py-8 items-center justify-between flex-wrap">
            <div className="flex gap-2 items-center">
              <GoBackButton />
              <HeadingLg>
                Support Messages {searchResult && `(${searchResult?.length})`}
              </HeadingLg>
            </div>
            <div className="flex gap-2 flex-wrap w-full sm:w-fit">
              <Select
                value={selectedMessageType}
                onValueChange={(value) => {
                  setSelectedMessageType(value);
                  setPage(1);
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
          <div className="flex justify-between items-center mt-4">
            {!isLoading && (
              <BodySm className="text-default">
                Showing {page * 10 - 9} to{" "}
                {!isPlaceholderData && (
                  <span>{(page - 1) * 10 + searchResult?.length} </span>
                )}
                of {data?.count} results
              </BodySm>
            )}
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    onClick={() => setPage((old) => Math.max(old - 1, 0))}
                    disabled={page === 1}
                  />
                </PaginationItem>
                {data?.pages.map(({ pageNo }) => (
                  <PaginationItem key={pageNo}>
                    <PaginationLink
                      isActive={pageNo == page}
                      onClick={() => {
                        setPage(pageNo);
                      }}
                    >
                      <span>{pageNo}</span>
                    </PaginationLink>
                  </PaginationItem>
                ))}

                <PaginationItem>
                  <PaginationNext
                    onClick={() => {
                      if (!isPlaceholderData && data.next) {
                        setPage((old) => old + 1);
                      }
                    }}
                    disabled={isPlaceholderData || !data?.next}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        </div>
      </section>
    </>
  );
}

DashboardLayoutWrapper(SupportMessages);

const messageFilter = [
  { id: 1, title: "All Messages", value: "all" },
  { id: 2, title: "Solved", value: "solved" },
  { id: 3, title: "Pending", value: "pending" },
];
