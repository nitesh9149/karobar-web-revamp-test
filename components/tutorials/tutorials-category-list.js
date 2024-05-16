import { motion, useScroll, useTransform } from "framer-motion";
import { IconButton } from "../ui/icon-button";
import { cn, scrollTo } from "@/utils";
import { useQuery } from "@tanstack/react-query";
import { axios } from "@/lib/axios";
import { useRef } from "react";
import { Skeleton } from "../ui/skeleton";
import { Button } from "../ui/button";
function TutorialsCategoryList({isActiveCategory, SetIsActiveCategory }) {
  const tutorialCategories = useQuery({
    queryKey: ["tutorial-categories"],
    queryFn: async function () {
      const response = await axios.get(
        "/support/tutorial-categories/?country=np&language=english&platform=web&page_size=100"
      );
      response.data?.results.unshift({
        idx: "all-videos",
        title: "All Videos",
      });
      return response.data;
    },
  });
  const scrollRef = useRef(null);
  const { scrollXProgress, scrollX } = useScroll({ container: scrollRef });
  const prevBtnDisplay = useTransform(scrollX, (value) =>
    value ? "inline-flex" : "none"
  );
  const nextBtnDisplay = useTransform(scrollXProgress, (value) =>
    value > 0.98 ? "none" : "inline-flex"
  );
  return (
    <>
      <motion.div
        style={{ display: prevBtnDisplay }}
        className={cn(
          "absolute z-10 pointer-events-none inset-y-0 w-[50px] md:w-[117px]  left-0   items-center"
        )}
      >
        <div
          style={{
            background: "var(--scrollbar-left-linear-gradient)",
          }}
          className="absolute inset-0"
        />
        <IconButton
          onClick={() => scrollTo("left", scrollRef, 200)}
          className="relative pointer-events-auto bg-transparent"
          intent="neutralSoft"
          size="2"
          label="tutorials categories button"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 18 18"
          >
            <g>
              <mask
                id="mask0_2724_142506"
                style={{ maskType: "alpha" }}
                width="18"
                height="18"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="currentColor" d="M0 0H18V18H0z"></path>
              </mask>
              <g mask="url(#mask0_2724_142506)">
                <path
                  fill="#65636D"
                  d="M8.1 9l2.925 2.925a.711.711 0 01.206.525.711.711 0 01-.206.525.711.711 0 01-.525.206.711.711 0 01-.525-.206l-3.45-3.45a.658.658 0 01-.16-.244A.83.83 0 016.318 9c0-.1.016-.194.047-.282a.658.658 0 01.16-.243l3.45-3.45a.711.711 0 01.525-.207c.212 0 .387.07.525.207a.711.711 0 01.206.525.711.711 0 01-.206.525L8.1 9z"
                ></path>
              </g>
            </g>
          </svg>
        </IconButton>
      </motion.div>
      {tutorialCategories.data?.results.length ? (
        <div
          ref={scrollRef}
          className="flex gap-3 overflow-x-auto scrollbar-none p-1"
        >
          {tutorialCategories.data?.results.map(({ idx, title }) => (
            <Button
              className="flex-shrink-0"
              onClick={() => SetIsActiveCategory(idx)}
              key={idx}
              intent={idx === isActiveCategory ? "primary" : "neutralAccent"}
              size="2"
            >
              {title}
            </Button>
          ))}
        </div>
      ) : (
        <>
          {tutorialCategories.isLoading && (
            <div className="flex items-center gap-3 scrollbar-none">
              <Skeleton className="h-9 w-28 rounded-4" />
              <Skeleton className="h-9 w-28 rounded-4" />
              <Skeleton className="h-9 w-28 rounded-4" />
              <Skeleton className="h-9 w-28 rounded-4" />
              <Skeleton className="h-9 w-28 rounded-4" />
              <Skeleton className="h-9 w-28 rounded-4" />
              <Skeleton className="h-9 w-28 rounded-4" />
            </div>
          )}
        </>
      )}

      <motion.div
        style={{ display: nextBtnDisplay }}
        className={cn(
          "z-10 absolute pointer-events-none inset-y-0 w-[50px] md:w-[117px]  right-0  justify-end items-center"
        )}
      >
        <div
          style={{
            background: "var(--scrollbar-right-linear-gradient)",
          }}
          className="absolute inset-0"
        />
        <IconButton
          onClick={() => scrollTo("right", scrollRef, 200)}
          className="relative pointer-events-auto bg-transparent"
          intent="neutralSoft"
          size="2"
          label="tutorials categories button"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="18"
            height="18"
            fill="none"
            viewBox="0 0 18 18"
          >
            <g>
              <mask
                id="mask0_2724_142466"
                style={{ maskType: "alpha" }}
                width="18"
                height="18"
                x="0"
                y="0"
                maskUnits="userSpaceOnUse"
              >
                <path fill="currentColor" d="M0 0H18V18H0z"></path>
              </mask>
              <g mask="url(#mask0_2724_142466)">
                <path
                  fill="#65636D"
                  d="M9.45 9L6.525 6.075a.711.711 0 01-.207-.525c0-.213.07-.388.207-.525a.711.711 0 01.525-.207c.212 0 .387.07.525.207l3.45 3.45a.659.659 0 01.159.243.831.831 0 01.047.282c0 .1-.016.193-.047.28a.659.659 0 01-.16.245l-3.45 3.45a.711.711 0 01-.524.206.711.711 0 01-.525-.206.711.711 0 01-.207-.525c0-.213.07-.388.207-.525L9.45 9z"
                ></path>
              </g>
            </g>
          </svg>
        </IconButton>
      </motion.div>
    </>
  );
}
export { TutorialsCategoryList };
