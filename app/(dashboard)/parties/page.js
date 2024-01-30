"use client";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import React, { useState } from "react";
import { BodyMd, HeadingLg } from "@/components/ui/typography";
import PartiesCard from "@/components/ui/parties-card";
import AddPartyBtnGroup from "@/components/add-party-btn-group";
import PartySearchWithFilter from "@/components/party-search-with-filter";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { cn, formatDate, formatNumber } from "@/lib/utils";
import Image from "next/image";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  CrossIcon,
  GiftIcon,
  ManagePartyIcon,
  PdfIcon,
  PlusIcon,
  SearchIcon,
  SendNotificationIcon,
  UnfoldIcon,
} from "@/components/icons";
import { IconButton } from "@/components/ui/icon-button";
import { Badge } from "@/components/ui/badge";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function PartiesPage() {
  const [activePartyId, setActivePartyId] = useState(1);

  function handleActiveParty(id) {
    setActivePartyId(id);
  }

  const isPartySelected = Boolean(activePartyId);
  return (
    <section className="h-full  grid grid-cols-[420px_1fr]">
      <div className="flex flex-col bg-background border-r border-border">
        <div className="px-6 pb-6 pt-7">
          <div className="flex items-center justify-between">
            <HeadingLg>Parties (42)</HeadingLg>
            <AddPartyBtnGroup />
          </div>
          <PartySearchWithFilter />
        </div>
        <ul className="h-[calc(100dvh-4rem-204px)] overflow-auto flex-grow">
          {[...Array(20).keys()].map((id) => (
            <PartiesCard
              key={id + 1}
              id={id + 1}
              active={activePartyId === id + 1}
              handleActiveParty={handleActiveParty}
            />
          ))}
        </ul>
      </div>

      <div
        className={cn(
          "p-6 h-[calc(100dvh-4rem)] overflow-auto",
          isPartySelected
            ? "bg-background"
            : "bg-secondary grid place-content-center"
        )}
      >
        {isPartySelected ? (
          <div>
            <div className="border-b border-border pb-6">
              <div className="flex justify-between">
                <div className="flex gap-x-3">
                  <Avatar size="3">
                    <AvatarImage alt="Shadcn" />
                    <AvatarFallback>NG</AvatarFallback>
                  </Avatar>
                  <div className="space-y-1.5">
                    <HeadingLg as="h3">Nisha Gautam</HeadingLg>
                    <BodyMd className="text-default-secondary">
                      9812345678
                    </BodyMd>
                  </div>
                </div>
                <div className="space-y-1.5">
                  <BodyMd className="text-default-secondary">Receivable</BodyMd>
                  <HeadingLg as="h4" className="text-primary-hover">
                    Rs. 67,890
                  </HeadingLg>
                </div>
              </div>
              <div className="mt-4 flex gap-2.5">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button intent="outline" size="2">
                      <span aria-hidden>
                        <ManagePartyIcon />
                      </span>
                      <span>Manage Party</span>
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>
                        Cannot Delete This Party
                      </AlertDialogTitle>
                      <AlertDialogDescription>
                        You can&apos;t delete this party because there are
                        transactions linked to it. Please remove or settle the
                        transactions before deleting the party.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel asChild>
                        <Button size="2" intent="outline">
                          Okay, Got It
                        </Button>
                      </AlertDialogCancel>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                  {/* 
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>Delete Party?</AlertDialogTitle>
                    </AlertDialogHeader>
                    <AlertDialogDescription>
                      Are you sure you want to delete this party?
                    </AlertDialogDescription>
                    <AlertDialogFooter>
                      <AlertDialogCancel asChild>
                        <Button size="2" intent="outline">
                          No, Keep
                        </Button>
                      </AlertDialogCancel>
                      <Button size="2" intent="secondary">
                        Yes, Delete
                      </Button>
                    </AlertDialogFooter>
                  </AlertDialogContent> */}
                </AlertDialog>

                <Button intent="outline" size="2">
                  <span aria-hidden>
                    <GiftIcon />
                  </span>
                  <span>Invite Nisha</span>
                </Button>
                <IconButton intent="neutralOutline" label="Pdf File">
                  <PdfIcon />
                </IconButton>
                <div className="flex-grow" />
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button intent="outline" size="2">
                      <span aria-hidden>
                        <SendNotificationIcon />
                      </span>
                      <span>Send Reminder</span>
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    {reminderOptions.map(({ title, highlight, Icon }) => (
                      <DropdownMenuItem
                        className={cn(highlight && "text-primary font-medium")}
                        key={title}
                      >
                        <DropdownMenuIcon
                          className={cn(highlight && "text-icon-primary")}
                        >
                          <Icon />
                        </DropdownMenuIcon>
                        {title}
                      </DropdownMenuItem>
                    ))}
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            </div>
            <div className="pt-7">
              <div className="space-y-6">
                <div className="flex gap-3">
                  <HeadingLg>Transactions (13)</HeadingLg>
                  <div className="flex-grow" />
                  <ExpandableSearch />
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button size="2" intent="outline">
                        <span aria-hidden>
                          <UnfoldIcon />
                        </span>
                        <span>Sort</span>
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent>
                      {sortByOptions.map(({ label, value, Icon }) => (
                        <DropdownMenuItem key={value}>
                          <DropdownMenuIcon>
                            <Icon />
                          </DropdownMenuIcon>
                          {label}
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>

                  <Button size="2">
                    <span aria-hidden>
                      <PlusIcon />
                    </span>
                    <span>Add Transaction</span>
                  </Button>
                </div>

                <div>
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Type</TableHead>
                        <TableHead>Date</TableHead>
                        <TableHead>Total</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Balance</TableHead>
                        <TableHead>Remarks</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {new Array(20).fill().map((_, idx) => (
                        <TableRow key={idx}>
                          <TableCell>Payment In #1</TableCell>
                          <TableCell>{formatDate(new Date())}</TableCell>
                          <TableCell>Rs. {formatNumber(50000)}</TableCell>
                          <TableCell>
                            <Badge
                              intent={idx % 2 ? "primarySoft" : "secondarySoft"}
                              size="2"
                            >
                              {idx % 2 ? "PAID" : "UNPAID"}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <p className="text-primary">
                              Rs. {formatNumber(40000)}
                            </p>
                          </TableCell>
                          <TableCell>
                            <p className="truncate max-w-[120px]">
                              Lorem, ipsum dolor sit amet consectetur
                              adipisicing elit. Asperiores non possimus fugit
                              minus, harum maxime in sit similique!
                            </p>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <PartyNotSelectedView />
        )}
      </div>
    </section>
  );
}

function PartyNotSelectedView() {
  return (
    <Empty>
      <figure className="w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>Party Not Selected!</EmptyTitle>
        <EmptyDescription>
          Click any party to view their transactions.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}

const reminderOptions = [
  {
    title: "Send SMS",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2159_22258"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2159_22258)">
            <path
              fill="currentcolor"
              d="M5.333 7.333a.645.645 0 00.476-.191A.645.645 0 006 6.667a.645.645 0 00-.191-.475A.645.645 0 005.333 6a.645.645 0 00-.474.192.645.645 0 00-.192.475c0 .189.064.347.192.475a.645.645 0 00.474.191zm2.667 0a.645.645 0 00.475-.191.645.645 0 00.192-.475.645.645 0 00-.192-.475A.645.645 0 008 6a.645.645 0 00-.475.192.645.645 0 00-.192.475c0 .189.064.347.192.475A.645.645 0 008 7.333zm2.667 0a.645.645 0 00.475-.191.645.645 0 00.192-.475.645.645 0 00-.192-.475.645.645 0 00-.475-.192.645.645 0 00-.475.192.645.645 0 00-.192.475c0 .189.064.347.192.475a.645.645 0 00.475.191zM4 12l-1.533 1.533c-.211.211-.453.259-.725.142-.272-.117-.409-.325-.409-.625V2.667c0-.367.131-.68.392-.942.261-.261.575-.392.942-.392h10.666c.367 0 .681.13.942.392.261.261.392.575.392.942v8c0 .366-.13.68-.392.941a1.284 1.284 0 01-.941.392H4zm-.567-1.333h9.9v-8H2.668v8.75l.767-.75z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    title: "WhatsApp",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="12"
          fill="none"
          viewBox="0 0 12 12"
        >
          <path
            fill="#65636D"
            d="M3 4.19c0 .63.12 1.255.358 1.839a4.809 4.809 0 001.023 1.56c.44.446.96.8 1.534 1.043.574.242 1.19.367 1.81.368h.154c.303-.015.589-.148.798-.372.208-.223.324-.52.323-.828 0-.077-.007-.155-.02-.23a1.603 1.603 0 00-.068-.229l-1.991-.32c-.146.173-.24.385-.272.61a3.544 3.544 0 01-1.398-.854 3.614 3.614 0 01-.875-1.397c.224-.035.434-.134.605-.287L4.64 3.09a1.11 1.11 0 00-.275-.086 1.22 1.22 0 00-.194 0c-.31.003-.605.128-.825.35-.219.222-.343.522-.347.836z"
          ></path>
          <path
            fill="currentcolor"
            d="M.66 11.998a.662.662 0 01-.652-.564.668.668 0 01.025-.31L.77 8.87a6.014 6.014 0 011.56-7.59 5.967 5.967 0 017.718.286 6.013 6.013 0 01.998 7.684 5.981 5.981 0 01-3.282 2.487 5.962 5.962 0 01-4.107-.228l-2.887.49a.608.608 0 01-.11 0zm3.083-1.85c.1 0 .197.024.286.067a4.638 4.638 0 005.862-1.638 4.676 4.676 0 00-.772-6.055 4.643 4.643 0 00-6.084-.105 4.677 4.677 0 00-.979 6.025.668.668 0 01.066.556l-.488 1.493 1.993-.333.116-.01z"
          ></path>
        </svg>
      );
    },
  },

  {
    title: "Set Reminder",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2159_22277"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2159_22277)">
            <path
              fill="currentcolor"
              d="M8.666 8.4V6a.645.645 0 00-.191-.475A.645.645 0 008 5.333a.645.645 0 00-.475.192.645.645 0 00-.192.475v2.65a.69.69 0 00.2.483L9.4 11a.632.632 0 00.466.183.632.632 0 00.467-.183.632.632 0 00.183-.467.632.632 0 00-.183-.466L8.666 8.4zM8 14.667a5.806 5.806 0 01-2.342-.475 6.1 6.1 0 01-1.9-1.284 6.099 6.099 0 01-1.283-1.9A5.804 5.804 0 012 8.667c0-.834.158-1.614.475-2.342a6.099 6.099 0 011.283-1.9 6.098 6.098 0 011.9-1.283A5.805 5.805 0 018 2.667c.833 0 1.614.158 2.341.475a6.098 6.098 0 011.9 1.283 6.1 6.1 0 011.284 1.9c.316.728.475 1.508.475 2.342 0 .833-.159 1.614-.475 2.341a6.1 6.1 0 01-1.284 1.9 6.1 6.1 0 01-1.9 1.284A5.806 5.806 0 018 14.667zm-6.634-9.8a.632.632 0 01-.183-.467c0-.189.061-.344.183-.467l1.9-1.9a.632.632 0 01.467-.183c.189 0 .345.061.467.183a.632.632 0 01.183.467.632.632 0 01-.183.467l-1.9 1.9a.632.632 0 01-.467.183.632.632 0 01-.467-.183zm13.267 0a.632.632 0 01-.467.183.632.632 0 01-.466-.183l-1.9-1.9a.632.632 0 01-.184-.467c0-.189.062-.344.184-.467a.632.632 0 01.466-.183c.19 0 .345.061.467.183l1.9 1.9a.632.632 0 01.183.467.632.632 0 01-.183.467zM8 13.333c1.3 0 2.402-.452 3.308-1.358.906-.906 1.358-2.008 1.358-3.308 0-1.3-.452-2.403-1.358-3.309C10.403 4.453 9.3 4 8 4c-1.3 0-2.403.453-3.309 1.358-.905.906-1.358 2.009-1.358 3.309 0 1.3.453 2.402 1.358 3.308.906.906 2.009 1.358 3.309 1.358z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    title: "Share Transaction Link",
    highlight: true,
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2159_22286"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2159_22286)">
            <path
              fill="currentcolor"
              d="M12 14.667a1.929 1.929 0 01-1.417-.584A1.929 1.929 0 0110 12.667c0-.078.006-.159.017-.242.01-.083.027-.158.05-.225l-4.7-2.733c-.19.166-.4.297-.634.391A1.936 1.936 0 014 10a1.929 1.929 0 01-1.417-.583A1.929 1.929 0 012 8c0-.556.194-1.028.583-1.417A1.929 1.929 0 014 6c.256 0 .5.047.733.142.234.094.445.225.634.391l4.7-2.733a1.217 1.217 0 01-.05-.225A1.831 1.831 0 0110 3.333c0-.555.194-1.027.583-1.416A1.929 1.929 0 0112 1.333c.556 0 1.028.195 1.417.584.389.389.583.86.583 1.416 0 .556-.194 1.028-.583 1.417A1.929 1.929 0 0112 5.333c-.256 0-.5-.047-.733-.141a2.195 2.195 0 01-.634-.392l-4.7 2.733c.023.067.04.142.05.225a1.829 1.829 0 010 .484 1.224 1.224 0 01-.05.225l4.7 2.733c.19-.167.4-.297.634-.392.233-.094.477-.141.733-.141.556 0 1.028.194 1.417.583.389.389.583.861.583 1.417 0 .555-.194 1.027-.583 1.416a1.929 1.929 0 01-1.417.584zM12 4a.645.645 0 00.475-.192.645.645 0 00.192-.475.645.645 0 00-.192-.475.645.645 0 00-.475-.191.645.645 0 00-.475.191.645.645 0 00-.192.475c0 .19.064.348.192.475A.645.645 0 0012 4zM4 8.667a.645.645 0 00.475-.192A.645.645 0 004.667 8a.645.645 0 00-.192-.475A.645.645 0 004 7.333a.645.645 0 00-.475.192.645.645 0 00-.192.475c0 .189.064.347.192.475A.645.645 0 004 8.667zm8 4.666a.645.645 0 00.475-.191.645.645 0 00.192-.475.645.645 0 00-.192-.475A.645.645 0 0012 12a.645.645 0 00-.475.192.645.645 0 00-.192.475c0 .189.064.347.192.475a.645.645 0 00.475.191z"
            ></path>
          </g>
        </svg>
      );
    },
  },
];

const sortByOptions = [
  {
    label: "Sales Invoice",
    value: "sales_invoice",

    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2159_25699"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2159_25699)">
            <path
              fill="currentcolor"
              d="M9.5 14.267a1.29 1.29 0 01-.95.383 1.29 1.29 0 01-.95-.383L1.734 8.4a1.384 1.384 0 01-.4-.967V2.667c0-.367.13-.68.391-.942.261-.261.575-.392.942-.392h4.767a1.384 1.384 0 01.967.4l5.866 5.884c.255.255.383.57.383.941 0 .373-.128.686-.383.942L9.5 14.267zm-.95-.934l4.767-4.766-5.883-5.9H2.667v4.766l5.883 5.9zm-4.217-8a.964.964 0 00.709-.291.964.964 0 00.292-.709.964.964 0 00-.292-.708.964.964 0 00-.708-.292.964.964 0 00-.709.292.964.964 0 00-.292.708c0 .278.098.514.292.709.195.194.43.291.708.291z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    label: "Purchase",
    value: "purchase",

    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2159_25708"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2159_25708)">
            <path
              fill="currentcolor"
              d="M4.667 14.667c-.367 0-.681-.13-.942-.392a1.284 1.284 0 01-.392-.942c0-.366.13-.68.392-.941.26-.261.575-.392.942-.392.366 0 .68.13.941.392.261.26.392.575.392.941 0 .367-.13.68-.392.942a1.284 1.284 0 01-.941.392zm6.666 0c-.367 0-.68-.13-.941-.392a1.284 1.284 0 01-.392-.942c0-.366.13-.68.392-.941.26-.261.575-.392.941-.392.367 0 .68.13.942.392.26.26.391.575.391.941 0 .367-.13.68-.391.942a1.284 1.284 0 01-.942.392zM4.1 4l1.6 3.333h4.667L12.2 4H4.1zm-.633-1.333H13.3c.255 0 .45.114.583.341a.672.672 0 01.017.692l-2.367 4.267a1.336 1.336 0 01-.492.516c-.205.123-.43.184-.675.184H5.4L4.666 10H12c.189 0 .347.064.475.192a.645.645 0 01.191.475.645.645 0 01-.191.475.645.645 0 01-.475.191H4.667c-.5 0-.878-.22-1.134-.658-.255-.439-.266-.875-.033-1.308l.9-1.634L2 2.667h-.667a.645.645 0 01-.475-.192A.645.645 0 01.667 2c0-.189.063-.347.191-.475a.645.645 0 01.475-.192h1.084a.67.67 0 01.35.1.621.621 0 01.25.284l.45.95z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    label: "Payment In",
    value: "payment_in",

    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path fill="#65636D" d="M11.84 1.87v5.12-5.12z"></path>
          <path
            stroke="#65636D"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M11.84 1.87v5.12M13.889 4.941L11.84 6.99 9.792 4.941"
          ></path>
          <path
            stroke="#65636D"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M7.091 2.541h-2.93a2.56 2.56 0 00-2.56 2.56v6.4a2.56 2.56 0 002.56 2.56h7.68a2.56 2.56 0 002.56-2.56V8.896"
          ></path>
          <path
            stroke="currentcolor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M1.6 6.38h2.157a1.92 1.92 0 110 3.84H1.6"
          ></path>
        </svg>
      );
    },
  },
  {
    label: "Payment Out",
    value: "payment_out",

    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path fill="#65636D" d="M11.84 6.99V1.87v5.12z"></path>
          <path
            stroke="#65636D"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M11.84 6.99V1.87M9.792 3.917l2.049-2.048 2.048 2.048M7.091 2.541h-2.93a2.56 2.56 0 00-2.56 2.56v6.4a2.56 2.56 0 002.56 2.56h7.68a2.56 2.56 0 002.56-2.56V8.896"
          ></path>
          <path
            stroke="currentcolor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M1.6 6.38h2.157a1.92 1.92 0 110 3.84H1.6"
          ></path>
        </svg>
      );
    },
  },
  {
    label: "Sales Return",
    value: "sales_return",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="14"
          viewBox="0 0 12 14"
          fill="none"
        >
          <path
            fillRule="evenodd"
            clipRule="evenodd"
            d="M7.21667 13.8167C7.59445 13.8167 7.91111 13.6889 8.16667 13.4333L11.1 10.5H9.21667L7.21667 12.5L1.33333 6.6V1.83333H6.1L8.75913 4.5H10.6565L7.06667 0.9C6.94445 0.777778 6.8 0.680556 6.63333 0.608333C6.46667 0.536111 6.28889 0.5 6.1 0.5H1.33333C0.966667 0.5 0.652778 0.630556 0.391667 0.891667C0.130556 1.15278 0 1.46667 0 1.83333V6.6C0 6.78889 0.0361111 6.96667 0.108333 7.13333C0.180556 7.3 0.277778 7.44445 0.4 7.56667L6.26667 13.4333C6.52222 13.6889 6.83889 13.8167 7.21667 13.8167ZM3.70833 4.20833C3.51389 4.40278 3.27778 4.5 3 4.5C2.72222 4.5 2.48611 4.40278 2.29167 4.20833C2.09722 4.01389 2 3.77778 2 3.5C2 3.22222 2.09722 2.98611 2.29167 2.79167C2.48611 2.59722 2.72222 2.5 3 2.5C3.27778 2.5 3.51389 2.59722 3.70833 2.79167C3.90278 2.98611 4 3.22222 4 3.5C4 3.77778 3.90278 4.01389 3.70833 4.20833Z"
            fill="currentcolor"
          />
        </svg>
      );
    },
  },
  {
    label: "Purchase Return",
    value: "purchase_return",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path
            fill="#65636D"
            fillRule="evenodd"
            d="M3.983 14.313c.234.236.516.354.847.354.33 0 .614-.117.85-.35.235-.234.353-.516.353-.847 0-.33-.116-.614-.35-.85a1.147 1.147 0 00-.846-.353c-.331 0-.615.116-.85.35a1.147 1.147 0 00-.354.846c0 .331.117.614.35.85zm6.733 0c.234.236.516.354.847.354.331 0 .614-.117.85-.35.236-.234.354-.516.354-.847 0-.33-.117-.614-.35-.85a1.147 1.147 0 00-.847-.353c-.33 0-.614.116-.85.35a1.147 1.147 0 00-.354.846c0 .331.117.614.35.85zM1.534 2.333h.8l2.467 5.4L3.733 9.7c-.189.344-.174.683.045 1.017.218.333.537.5.955.5h7.534a.487.487 0 00.5-.498.488.488 0 00-.144-.358.482.482 0 00-.356-.144H4.583l.934-1.734h5.05c.232 0 .445-.064.64-.191.195-.128.354-.298.476-.509L14 3.45a.459.459 0 00-.008-.483.469.469 0 00-.43-.234.481.481 0 00-.429.25L10.6 7.4H5.8L3.1 1.617a.456.456 0 00-.18-.21.504.504 0 00-.27-.074H1.533a.488.488 0 00-.5.497c0 .143.048.262.144.359a.482.482 0 00.356.144zM5.5 4.01v-.026a.603.603 0 000 .026z"
            clipRule="evenodd"
          ></path>
          <path fill="#65636D" d="M10 4H6h4z"></path>
          <path
            stroke="currentcolor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M10 4H6M7.5 5.5L6 4l1.5-1.5"
          ></path>
        </svg>
      );
    },
  },
  {
    label: "Quotation",
    value: "quotation",

    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_2159_25763"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_2159_25763)">
            <path
              fill="currentcolor"
              d="M11.333 13.333a.32.32 0 00.234-.1.32.32 0 00.1-.233v-2a.32.32 0 00-.1-.233.32.32 0 00-.467 0A.32.32 0 0011 11v2a.32.32 0 00.1.233.32.32 0 00.233.1zm0-3.333a.32.32 0 00.234-.1.32.32 0 000-.467.32.32 0 00-.467 0 .32.32 0 000 .467.32.32 0 00.233.1zm-6-.667h1.784c.122-.255.264-.494.425-.716.16-.223.341-.428.541-.617h-2.75a.645.645 0 00-.475.192.645.645 0 00-.191.475c0 .189.064.347.191.475a.645.645 0 00.475.191zm0 2.667h1.384a4.487 4.487 0 010-1.333H5.333a.645.645 0 00-.475.191.645.645 0 00-.191.475c0 .19.064.348.191.475a.645.645 0 00.475.192zm-2 2.667c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 13.333V2.667c0-.367.13-.68.392-.942.26-.261.575-.392.941-.392h4.784a1.316 1.316 0 01.933.384l3.233 3.233a1.318 1.318 0 01.383.933v.984a4.248 4.248 0 00-.65-.15 4.602 4.602 0 00-.683-.05V6H8.667a.645.645 0 01-.475-.192A.645.645 0 018 5.333V2.667H3.333v10.666h3.784a4.396 4.396 0 00.967 1.333h-4.75zm8-6.667c.923 0 1.709.325 2.359.975.65.65.975 1.436.975 2.358 0 .923-.325 1.709-.975 2.359-.65.65-1.436.975-2.359.975a3.213 3.213 0 01-2.358-.975A3.213 3.213 0 018 11.333c0-.922.325-1.708.975-2.358A3.213 3.213 0 0111.333 8z"
            ></path>
          </g>
        </svg>
      );
    },
  },
];

const ExpandableSearch = React.forwardRef(function (
  { className, placeholder = "Search", ...props },
  ref
) {
  const [showSearchInput, setShowSearchInput] = useState(false);
  return (
    <>
      {showSearchInput ? (
        <div className="relative flex items-stretch">
          <div className="pointer-events-none absolute inset-y-0  pl-3 left-0 flex items-center">
            <SearchIcon />
          </div>
          <Input
            ref={ref}
            className={cn("pl-10 h-auto pr-10", className)}
            placeholder="Search records..."
            {...props}
          />
          <button
            onClick={() => setShowSearchInput(false)}
            className="absolute inset-y-0  pr-3 right-0 flex items-center"
          >
            <CrossIcon />
          </button>
        </div>
      ) : (
        <IconButton
          label="Search"
          intent="neutralOutline"
          onClick={() => setShowSearchInput(!showSearchInput)}
        >
          <SearchIcon />
        </IconButton>
      )}
    </>
  );
});

ExpandableSearch.displayName = "ExpandableSearch";

function NoPartiesEmptyView() {
  return (
    <Empty className="max-w-[356px]">
      <figure className="w-full max-w-[226px] aspect-square  mx-auto relative">
        <Image
          fill
          className="object-cover"
          src="/img/empty-list.webp"
          alt="Image for Empty List"
        />
      </figure>
      <EmptyHeader>
        <EmptyTitle>No Parties Data Found</EmptyTitle>
        <EmptyDescription>
          Please search different party name or create new party.
        </EmptyDescription>
      </EmptyHeader>
    </Empty>
  );
}
