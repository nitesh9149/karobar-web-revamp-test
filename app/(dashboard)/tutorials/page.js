"use client";
import { ContactSupportDialog } from "@/components/contact-support-dialog";
import { EmptyResultState } from "@/components/empty-result-state";
import { ChevronRight } from "@/components/icons";
import { TutorialVideoCard } from "@/components/tutorial-video-card";
import { Button, buttonVariants } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { SearchInput } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  BodyLg,
  BodyMd,
  HeadingLg,
  HeadingSm,
} from "@/components/ui/typography";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

export default function Tutorials() {
  const [isActive, SetIsActive] = useState("all-videos");
  const [searchValue, setSearchValue] = useState("");
  const buttonsList = [
    { id: 1, title: "All Videos", value: "all-videos" },
    { id: 2, title: "Get Started", value: "get-started" },
    { id: 3, title: "Transactions", value: "transactions" },
    { id: 4, title: "Inventory", value: "inventory" },
    { id: 5, title: "Invoice", value: "invoice" },
    { id: 6, title: "Sales", value: "sales" },
    { id: 7, title: "Tips & Tricks", value: "tips-tricks" },
    { id: 8, title: "Management", value: "management" },
  ];
  function getId(url) {
    const regExp =
      /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);

    return match && match[2].length === 11 ? match[2] : null;
  }
  const videosList = [
    {
      id: 1,
      title: "How to Use Karobar App?",
      link: "https://www.youtube.com/watch?v=G6he_-asZag",
      linkEmbed:
        "https://www.youtube.com/embed/" +
        getId("https://www.youtube.com/watch?v=G6he_-asZag"),
    },
    {
      id: 2,
      title: "How to import Parties in Karobar?",
      link: "https://www.youtube.com/watch?v=GK66jfthQF8",
      linkEmbed:
        "https://www.youtube.com/embed/" +
        getId("https://www.youtube.com/watch?v=GK66jfthQF8"),
    },
    {
      id: 3,
      title: "How to Use Karobar App?",
      link: "https://www.youtube.com/watch?v=G6he_-asZag",
      linkEmbed:
        "https://www.youtube.com/embed/" +
        getId("https://www.youtube.com/watch?v=G6he_-asZag"),
    },
    {
      id: 4,
      title: "How to import Parties in Karobar?",
      link: "https://www.youtube.com/watch?v=GK66jfthQF8",
      linkEmbed:
        "https://www.youtube.com/embed/" +
        getId("https://www.youtube.com/watch?v=GK66jfthQF8"),
    },
  ];
  return (
    <section className="px-6 pb-12">
      <div className="max-w-[900px] mx-auto">
        <header className="flex gap-2 py-8 items-center justify-between flex-wrap">
          <div className="flex gap-2 items-center">
            <HeadingLg>Browse Tutorial Videos</HeadingLg>
          </div>
          <div className="max-w-[270px]">
            <SearchInput
              onChange={(e) => {
                setSearchValue(e.target.value);
              }}
              placeholder="Search videos"
            />
          </div>
        </header>
        <div className="flex gap-3 mb-10">
          {buttonsList.map(({ id, title, value }) => (
            <Button
              onClick={() => SetIsActive(value)}
              key={id}
              intent={value === isActive ? "primary" : "neutralAccent"}
              size="2"
            >
              {title}
            </Button>
          ))}
        </div>
        {isActive === "all-videos" && !searchValue && (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-2 mb-10 gap-6">
            <TutorialVideoCard
              thumbnail="https://karobarproduction.s3.amazonaws.com/media/tutorials/karobar_promotion.png"
              title="How to get started with karobar app? How to get started with karobar app?"
              linkEmbed={
                "https://www.youtube.com/embed/" +
                getId("https://www.youtube.com/watch?v=G6he_-asZag")
              }
            ></TutorialVideoCard>
            <TutorialVideoCard
              thumbnail="https://karobarproduction.s3.amazonaws.com/media/tutorials/H941u0478pM-HD.jpg"
              title="How to get started with karobar app?"
              linkEmbed={
                "https://www.youtube.com/embed/" +
                getId("https://www.youtube.com/watch?v=G6he_-asZag")
              }
            ></TutorialVideoCard>
          </div>
        )}
        {searchValue && searchValue.length >= 10 ? (
          <div className="mb-10 py-8 text-center">
            <EmptyResultState
              imageSrc="/img/no-result-videos.png"
              title="No Result were Found"
              description=" Please try searching another keywords"
            ></EmptyResultState>
          </div>
        ) : (
          <div
            className={cn(
              "grid grid-cols-1 gap-6 pb-10",
              searchValue
                ? "sm:grid-cols-1 md:grid-cols-1"
                : "sm:grid-cols-2 md:grid-cols-2"
            )}
          >
            {videosList.map(({ id, title, linkEmbed }) => (
              <Dialog key={id}>
                <DialogTrigger asChild>
                  <div className="flex items-center justify-between border border-border rounded-5 p-4 cursor-pointer">
                    <BodyLg weight={"500"}>{title}</BodyLg>
                    <span className="material-symbols-outlined text-primary">
                      play_circle
                    </span>
                  </div>
                </DialogTrigger>
                <DialogContent className="video-play-dialog max-w-[1080px] min-h-[604px] bg-transparent border-none shadow-0">
                  <iframe
                    className="w-full h-[604px] mt-8 rounded-5"
                    src={linkEmbed}
                    title={title}
                    frameborder="0"
                    allowFullScreen
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  ></iframe>
                </DialogContent>
              </Dialog>
            ))}
          </div>
        )}

        <div className="flex items-center justify-center sm:justify-between md:justify-between lg:justify-between flex-wrap gap-4 p-6 mb-4 border border-soft rounded-5 bg-secondary">
          <div>
            <HeadingLg className="pb-3">
              Need Assistance for any issue?
            </HeadingLg>
            <BodyMd weight={"400"} className="text-default-secondary pb-5">
              Don&apos;t worry we&apos;re here for you
            </BodyMd>
            <div className="flex flex-wrap gap-3">
              <ContactSupportDialog />
              <Link
                className={buttonVariants({
                  size: "3",
                  intent: "outline",
                })}
                href="/help-and-supports/support-messages"
              >
                <span>View All Support Messages</span>
                <span aria-hidden>
                  <ChevronRight />
                </span>
              </Link>
            </div>
          </div>
          <Image
            alt="Help and supports illustration"
            width={120}
            height={120}
            src="/img/help-support.png"
          />
        </div>
        <div className="grid lg:grid-cols-2 md:grid-cols-2 sm:grid-cols-1 grid-cols-1 gap-4">
          <div className="p-6 bg-secondary border border-soft rounded-5">
            <HeadingSm className="pb-5">Contact Information</HeadingSm>
            <ul>
              <li className="pb-5">
                <a
                  href="tel:+977 9761812176"
                  className="flex items-center gap-4"
                >
                  <span className="material-symbols-outlined text-primary">
                    call
                  </span>
                  +977 9761812176
                </a>
              </li>
              <li className="pb-5">
                <a
                  href="tel:+977 9828134832"
                  className="flex items-center gap-4"
                >
                  <span className="material-symbols-outlined text-primary">
                    call
                  </span>
                  +977 9828134832
                </a>
              </li>
              <li>
                <a
                  href="mailto:contact@karobarapp.com"
                  className="flex items-center gap-4"
                >
                  <span className="material-symbols-outlined text-primary">
                    mail
                  </span>
                  contact@karobarapp.com
                </a>
              </li>
            </ul>
          </div>
          <div className="p-6 bg-secondary border border-soft rounded-5">
            <HeadingSm className="pb-5">Follow us on</HeadingSm>
            <ul className="flex gap-3 flex-wrap">
              <li className="w-[136px] h-[36px] border border-soft rounded-4 flex items-center justify-center px-3">
                <a href="#" className="flex gap-2 items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="14"
                    fill="none"
                    viewBox="0 0 14 14"
                  >
                    <g>
                      <path
                        fill="url(#paint0_linear_2208_3802)"
                        d="M7 14A7 7 0 107 0a7 7 0 000 14z"
                      ></path>
                      <path
                        fill="#fff"
                        d="M9.607 9.14l.31-1.975H7.974V5.883c0-.54.27-1.067 1.142-1.067H10V3.133S9.197 3 8.43 3c-1.603 0-2.65.946-2.65 2.66v1.505H4v1.976h1.78v4.776a7.227 7.227 0 002.193 0V9.141h1.634z"
                      ></path>
                    </g>
                    <defs>
                      <linearGradient
                        id="paint0_linear_2208_3802"
                        x1="7"
                        x2="7"
                        y1="0"
                        y2="13.959"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop stopColor="#18ACFE"></stop>
                        <stop offset="1" stopColor="#0163E0"></stop>
                      </linearGradient>
                    </defs>
                  </svg>
                  <span>@karobarapp</span>
                </a>
              </li>
              <li className="w-[136px] h-[36px] border border-soft rounded-4 flex items-center justify-center px-3">
                <a href="#" className="flex gap-2 items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 16 16"
                  >
                    <g>
                      <path
                        fill="url(#paint0_radial_2208_4510)"
                        d="M5.334 8a2.667 2.667 0 115.333 0 2.667 2.667 0 01-5.333 0zM3.892 8a4.108 4.108 0 108.216 0 4.108 4.108 0 00-8.216 0zm7.418-4.27a.96.96 0 10.96-.96.96.96 0 00-.96.96zM4.768 14.511c-.78-.036-1.204-.166-1.486-.275a2.486 2.486 0 01-.92-.599 2.468 2.468 0 01-.598-.92c-.11-.28-.24-.705-.275-1.485-.04-.843-.047-1.097-.047-3.233s.008-2.389.047-3.233c.035-.78.166-1.203.275-1.486.145-.373.318-.64.598-.92.28-.28.546-.453.92-.598.282-.11.706-.24 1.486-.275.843-.04 1.097-.047 3.232-.047 2.135 0 2.389.009 3.233.047.78.035 1.203.166 1.486.275.373.145.64.318.92.598.28.28.453.547.598.92.11.282.24.706.275 1.486.04.844.047 1.097.047 3.233s-.008 2.39-.047 3.233c-.035.78-.166 1.204-.275 1.486-.145.373-.318.64-.598.92-.28.279-.547.452-.92.598-.282.11-.706.24-1.486.275-.843.039-1.097.046-3.233.046s-2.389-.007-3.232-.046zM4.702.048C3.85.088 3.268.222 2.76.42a3.924 3.924 0 00-1.417.923c-.445.444-.719.89-.923 1.417-.198.508-.333 1.09-.372 1.942C.01 5.555 0 5.827 0 8c0 2.172.009 2.445.048 3.298.04.852.174 1.434.372 1.942.204.526.478.973.923 1.417.445.445.89.718 1.417.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16c2.172 0 2.445-.009 3.298-.048.852-.04 1.434-.174 1.942-.372a3.933 3.933 0 001.417-.923c.445-.444.718-.89.923-1.417.198-.508.333-1.09.372-1.942.038-.853.047-1.126.047-3.298 0-2.173-.009-2.445-.047-3.298-.04-.852-.174-1.434-.372-1.942a3.934 3.934 0 00-.923-1.417A3.914 3.914 0 0013.241.42C12.73.222 12.15.087 11.299.048 10.446.01 10.173 0 8 0 5.828 0 5.555.009 4.7.048z"
                      ></path>
                      <path
                        fill="url(#paint1_radial_2208_4510)"
                        d="M5.334 8a2.667 2.667 0 115.333 0 2.667 2.667 0 01-5.333 0zM3.892 8a4.108 4.108 0 108.216 0 4.108 4.108 0 00-8.216 0zm7.418-4.27a.96.96 0 10.96-.96.96.96 0 00-.96.96zM4.768 14.511c-.78-.036-1.204-.166-1.486-.275a2.486 2.486 0 01-.92-.599 2.468 2.468 0 01-.598-.92c-.11-.28-.24-.705-.275-1.485-.04-.843-.047-1.097-.047-3.233s.008-2.389.047-3.233c.035-.78.166-1.203.275-1.486.145-.373.318-.64.598-.92.28-.28.546-.453.92-.598.282-.11.706-.24 1.486-.275.843-.04 1.097-.047 3.232-.047 2.135 0 2.389.009 3.233.047.78.035 1.203.166 1.486.275.373.145.64.318.92.598.28.28.453.547.598.92.11.282.24.706.275 1.486.04.844.047 1.097.047 3.233s-.008 2.39-.047 3.233c-.035.78-.166 1.204-.275 1.486-.145.373-.318.64-.598.92-.28.279-.547.452-.92.598-.282.11-.706.24-1.486.275-.843.039-1.097.046-3.233.046s-2.389-.007-3.232-.046zM4.702.048C3.85.088 3.268.222 2.76.42a3.924 3.924 0 00-1.417.923c-.445.444-.719.89-.923 1.417-.198.508-.333 1.09-.372 1.942C.01 5.555 0 5.827 0 8c0 2.172.009 2.445.048 3.298.04.852.174 1.434.372 1.942.204.526.478.973.923 1.417.445.445.89.718 1.417.923.51.198 1.09.333 1.942.372C5.555 15.99 5.827 16 8 16c2.172 0 2.445-.009 3.298-.048.852-.04 1.434-.174 1.942-.372a3.933 3.933 0 001.417-.923c.445-.444.718-.89.923-1.417.198-.508.333-1.09.372-1.942.038-.853.047-1.126.047-3.298 0-2.173-.009-2.445-.047-3.298-.04-.852-.174-1.434-.372-1.942a3.934 3.934 0 00-.923-1.417A3.914 3.914 0 0013.241.42C12.73.222 12.15.087 11.299.048 10.446.01 10.173 0 8 0 5.828 0 5.555.009 4.7.048z"
                      ></path>
                    </g>
                    <defs>
                      <radialGradient
                        id="paint0_radial_2208_4510"
                        cx="0"
                        cy="0"
                        r="1"
                        gradientTransform="translate(2.126 16.076) scale(20.8867)"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop offset="0.09" stopColor="#FA8F21"></stop>
                        <stop offset="0.78" stopColor="#D82D7E"></stop>
                      </radialGradient>
                      <radialGradient
                        id="paint1_radial_2208_4510"
                        cx="0"
                        cy="0"
                        r="1"
                        gradientTransform="translate(9.703 16.792) scale(16.4616)"
                        gradientUnits="userSpaceOnUse"
                      >
                        <stop
                          offset="0.64"
                          stopColor="#8C3AAA"
                          stopOpacity="0"
                        ></stop>
                        <stop offset="1" stopColor="#8C3AAA"></stop>
                      </radialGradient>
                    </defs>
                  </svg>
                  <span>@karobarapp</span>
                </a>
              </li>
              <li className="w-[136px] h-[36px] border border-soft rounded-4 flex items-center justify-center px-3">
                <a href="#" className="flex gap-2 items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="14"
                    height="10"
                    fill="none"
                    viewBox="0 0 14 10"
                  >
                    <g>
                      <path
                        fill="red"
                        d="M13.712 1.633A1.755 1.755 0 0012.478.399C11.382.11 7 .11 7 .11s-4.382 0-5.478.289C.922.56.45 1.033.288 1.633 0 2.728 0 5 0 5s0 2.283.288 3.367c.162.6.635 1.073 1.234 1.234C2.618 9.89 7 9.89 7 9.89s4.382 0 5.478-.289a1.754 1.754 0 001.234-1.234C14 7.272 14 5 14 5s0-2.272-.288-3.367z"
                      ></path>
                      <path
                        fill="#fff"
                        d="M5.594 7.11l3.644-2.098-3.644-2.11V7.11z"
                      ></path>
                    </g>
                  </svg>
                  <span>@karobarapp</span>
                </a>
              </li>
              <li className="w-[136px] h-[36px] border border-soft rounded-4 flex items-center justify-center px-3">
                <a href="#" className="flex gap-2 items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 16 16"
                  >
                    <g clipPath="url(#clip0_2208_4102)">
                      <g>
                        <g>
                          <path
                            fill="#0B86CA"
                            d="M12.409 0H3.59A3.591 3.591 0 000 3.591v8.818A3.591 3.591 0 003.591 16h8.818A3.591 3.591 0 0016 12.409V3.59A3.591 3.591 0 0012.409 0z"
                          ></path>
                          <path
                            fill="#fff"
                            d="M4.434 6.65h1.662v5.365H4.434V6.65zm.848-2.665a.964.964 0 110 1.928.964.964 0 010-1.928zM7.16 6.65h1.602v.732a1.751 1.751 0 011.58-.865c1.662 0 2 1.109 2 2.555v2.943H10.68V9.422c0-.621 0-1.425-.865-1.425-.864 0-.997.676-.997 1.375v2.654H7.155L7.16 6.65z"
                          ></path>
                        </g>
                      </g>
                    </g>
                    <defs>
                      <clipPath id="clip0_2208_4102">
                        <path fill="#fff" d="M0 0H16V16H0z"></path>
                      </clipPath>
                    </defs>
                  </svg>
                  <span>@karobarapp</span>
                </a>
              </li>
              <li className="w-[136px] h-[36px] border border-soft rounded-4 flex items-center justify-center px-3">
                <a href="#" className="flex gap-2 items-center">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="16"
                    height="16"
                    fill="none"
                    viewBox="0 0 16 16"
                  >
                    <g clipPath="url(#clip0_2208_3811)">
                      <g>
                        <mask
                          id="mask0_2208_3811"
                          style={{ maskType: "luminance" }}
                          width="16"
                          height="16"
                          x="0"
                          y="0"
                          maskUnits="userSpaceOnUse"
                        >
                          <g>
                            <path fill="#fff" d="M16 0H0v16h16V0z"></path>
                          </g>
                        </mask>
                        <g mask="url(#mask0_2208_3811)">
                          <g>
                            <path
                              fill="#000"
                              d="M14.125 0H1.875C.839 0 0 .84 0 1.875v12.25C0 15.161.84 16 1.875 16h12.25C15.161 16 16 15.16 16 14.125V1.875C16 .839 15.16 0 14.125 0z"
                            ></path>
                            <path
                              fill="#fff"
                              d="M11.122 3.125h1.654l-3.614 4.13 4.251 5.62h-3.328L7.478 9.466l-2.983 3.409H2.84l3.865-4.418-4.078-5.332H6.04L8.396 6.24l2.726-3.115zm-.58 8.76h.916L5.542 4.063h-.984l5.983 7.822z"
                            ></path>
                          </g>
                        </g>
                      </g>
                    </g>
                    <defs>
                      <clipPath id="clip0_2208_3811">
                        <path fill="#fff" d="M0 0H16V16H0z"></path>
                      </clipPath>
                    </defs>
                  </svg>
                  <span>@karobarapp</span>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}
