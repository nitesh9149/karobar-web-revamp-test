"use client";

import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import React, { useState } from "react";
import { DashboardCard, DashboardContent, DashboardHeader } from "../page";
import {
  BodyMd,
  BodySm,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import Avatar from "@/components/avatar";
import { cn } from "@/utils";
import { EyeIcon } from "@/components/icons";
import { InsightsCalloutCard } from "@/components/insights-callout-card";
import VisuallyHidden from "@/components/ui/visually-hidden";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { LineChart } from "@/components/line-chart";

const filterOptions = [
  { label: "Daily", value: "daily" },
  { label: "Monthly", value: "monthly" },
  { label: "Quarterly", value: "quarterly" },
  { label: "Yearly", value: "yearly" },
];

export default function SaleInsightsPage() {
  const [filter, setFilter] = useState(filterOptions[0].value);
  const [index, setIndex] = useState(0);
  const [saleInsightCallouts, setSaleInsightCallouts] = useState([
    {
      id: 1,
      title: "Item Restock Recommendation 📦",
      description:
        "Icecream is running low with only 10 units left. Consider restocking to avoid running out and meeting parties needs.",
    },

    {
      id: 2,
      title: "Customer Loyalty Recognition 🏆",
      description:
        "Ram karki has been a loyal customer for over a month and has made 10 purchases.",
    },

    {
      id: 3,
      title: "Payments Reminder ⏳",
      description:
        "You have 5 unpaid invoices. Send gentle reminders to parties to help speed up payments and keep cash flow healthy.",
    },

    {
      id: 4,
      title: "Due Payments Alert 💰",
      description:
        "You have 3 invoices due for payment within the next 7 days. Stay on top of your receivables by following up with parties to ensure timely payments.",
    },
  ]);

  return (
    <Page>
      <PageHeader back title="Sales Insights">
        <PageActions>
          <ButtonRadioGroup value={filter} onValueChange={setFilter}>
            {filterOptions.map(({ label, value }) => (
              <ButtonRadioItem
                intent={filter === value ? "primary" : "outline"}
                size="2"
                key={label}
                value={value}
              >
                {label}
              </ButtonRadioItem>
            ))}
          </ButtonRadioGroup>
        </PageActions>
      </PageHeader>
      <div className="mt-6 space-y-6">
        <DashboardCard>
          <DashboardHeader className="items-start">
            <div className="flex flex-col gap-y-2">
              <BodySm>Total Sales (Falgun)</BodySm>
              <HeadingXl>Rs. 25,000</HeadingXl>
            </div>
            <p className="flex gap-x-1 items-center">
              <BodySm
                as="span"
                className="flex items-center gap-0.5 font-medium text-success"
              >
                <ArrowUpwardIcon />
                20%
              </BodySm>
              <BodySm as="span">This Month</BodySm>
            </p>
          </DashboardHeader>
          <DashboardContent>
            <LineChart height="80" />
          </DashboardContent>
        </DashboardCard>

        <div className="grid grid-cols-2 gap-6">
          <div className="space-y-6">
            {!!saleInsightCallouts.length && (
              <div className="space-y-3">
                <div className="border border-soft rounded-5 overflow-hidden">
                  <motion.ul
                    transition={{
                      duration: 0.7,
                      ease: [0.32, 0.72, 0, 1],
                    }}
                    animate={{ x: `${-index * 100}%` }}
                    className="flex"
                  >
                    {saleInsightCallouts.map(
                      ({ id, title, description }, idx) => (
                        <InsightsCalloutCard
                          key={id}
                          title={title}
                          description={description}
                          onClose={() => {
                            let newSaleInsightCallouts =
                              saleInsightCallouts.filter(
                                (obj) => obj.id !== id
                              );

                            setIndex(
                              idx >= newSaleInsightCallouts.length - 1
                                ? 0
                                : idx + 1
                            );
                            setSaleInsightCallouts(newSaleInsightCallouts);
                          }}
                        >
                          <Button intent="plain" className="p-0 mt-4">
                            View Report
                          </Button>
                        </InsightsCalloutCard>
                      )
                    )}
                  </motion.ul>
                </div>

                <div className="flex gap-x-2">
                  {saleInsightCallouts.map(({ id }, idx) => {
                    const isActive = idx === index;
                    return (
                      <button
                        key={id}
                        onClick={() => setIndex(idx)}
                        className={cn(
                          "transition-all duration-200 w-2 h-2 rounded-full bg-surface",
                          isActive && "bg-fill-primary-hover w-6"
                        )}
                      >
                        <VisuallyHidden>
                          Activate {id + 1} Slider
                        </VisuallyHidden>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <DashboardCard>
              <DashboardHeader>
                <HeadingMd>Top Customers of the Month</HeadingMd>
              </DashboardHeader>
              <DashboardContent>
                <ul>
                  {[...Array(5).keys()].map((id) => (
                    <li key={id} className="flex py-4">
                      <div className="flex-grow flex items-center gap-x-3">
                        <Avatar fallback="R" size="2" />
                        <div className="flex flex-col space-y-1">
                          <BodyMd>Rakesh Sahi</BodyMd>
                          <BodySm>200 Transactions</BodySm>
                        </div>
                      </div>
                      <BodyMd className="font-semibold">Rs. 150</BodyMd>
                    </li>
                  ))}
                </ul>
              </DashboardContent>
            </DashboardCard>
          </div>

          <div className="space-y-6">
            <DashboardCard>
              <DashboardHeader>
                <HeadingMd>Sales Breakdown of the Month</HeadingMd>
              </DashboardHeader>
              <DashboardContent>
                <ul>
                  {salesBreakDownOfTheMonth.map(
                    ({ title, transactions, className, Icon }) => (
                      <li key={title} className="py-4 flex">
                        <div className="flex gap-x-3 flex-grow">
                          <div
                            className={cn(
                              "flex items-center justify-center w-12 h-12 rounded-full bg-surface",
                              className
                            )}
                          >
                            {Icon && <Icon />}
                          </div>
                          <div>
                            <BodyMd className="font-medium">{title}</BodyMd>
                            <BodySm>{transactions} transactions</BodySm>
                          </div>
                        </div>
                        <BodyMd as="p" className="font-semibold">
                          Rs. 45,000
                        </BodyMd>
                      </li>
                    )
                  )}
                </ul>
              </DashboardContent>
            </DashboardCard>
            <DashboardCard>
              <DashboardHeader>
                <HeadingMd>Top Selling Items of the Month</HeadingMd>
              </DashboardHeader>
              <DashboardContent>
                <ul>
                  {[...Array(5).keys()].map((id) => (
                    <li key={id} className="py-4 flex">
                      <div className="flex gap-x-3 flex-grow">
                        <Avatar size="2" fallback="T" />
                        <div>
                          <BodyMd className="font-medium">Coke</BodyMd>
                          <BodySm>200 pcs sold</BodySm>
                        </div>
                      </div>
                      <BodyMd as="p" className="font-semibold">
                        Rs. 9,000
                      </BodyMd>
                    </li>
                  ))}
                </ul>
              </DashboardContent>
            </DashboardCard>
          </div>
        </div>
      </div>
    </Page>
  );
}

const salesBreakDownOfTheMonth = [
  {
    className: "bg-surface-primary",
    title: "Cash on Hand",
    transactions: 200,
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 20 20"
        >
          <path
            fill="#3AB98D"
            d="M2.5 16.667c-.458 0-.85-.163-1.177-.49A1.605 1.605 0 01.833 15V5.834H2.5V15h14.167v1.667H2.5zm3.333-3.334c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.176V5c0-.458.164-.85.49-1.177.327-.326.719-.49 1.177-.49H17.5c.458 0 .85.164 1.177.49.326.326.49.719.49 1.177v6.667c0 .458-.164.85-.49 1.177-.326.326-.719.49-1.177.49H5.833zM7.5 11.668c0-.458-.163-.85-.49-1.177A1.605 1.605 0 005.833 10v1.667H7.5zm8.333 0H17.5V10c-.458 0-.85.163-1.177.49-.327.326-.49.719-.49 1.177zm-4.166-.833c.694 0 1.284-.244 1.77-.73a2.41 2.41 0 00.73-1.77c0-.695-.243-1.285-.73-1.771a2.41 2.41 0 00-1.77-.73 2.41 2.41 0 00-1.771.73 2.41 2.41 0 00-.73 1.77c0 .695.244 1.285.73 1.771s1.076.73 1.77.73zM5.833 6.667c.459 0 .851-.163 1.177-.49.327-.326.49-.718.49-1.177H5.833v1.667zm11.667 0V5h-1.667c0 .458.163.85.49 1.177.326.327.719.49 1.177.49z"
          ></path>
        </svg>
      );
    },
  },
  {
    className: "bg-surface-secondary",
    title: "Wallets",
    transactions: 43,
    Icon: () => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="20"
        height="20"
        fill="none"
        viewBox="0 0 20 20"
      >
        <path
          fill="#E54666"
          d="M4.167 17.5c-.459 0-.851-.163-1.177-.49a1.605 1.605 0 01-.49-1.177V4.167c0-.459.163-.851.49-1.177.326-.327.718-.49 1.177-.49h11.666c.459 0 .851.163 1.177.49.327.326.49.718.49 1.177h-6.667c-.986 0-1.788.309-2.406.927C7.81 5.712 7.5 6.514 7.5 7.5v5c0 .986.309 1.788.927 2.406.618.618 1.42.927 2.406.927H17.5c0 .459-.163.851-.49 1.177-.326.327-.718.49-1.177.49H4.167zm6.666-3.333c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.177v-5c0-.458.164-.85.49-1.177.327-.326.719-.49 1.177-.49h5.834c.458 0 .85.164 1.177.49.326.326.49.719.49 1.177v5c0 .458-.164.85-.49 1.177-.327.327-.719.49-1.177.49h-5.834zm2.5-2.917c.361 0 .66-.118.896-.354s.354-.535.354-.896-.118-.66-.354-.896a1.214 1.214 0 00-.896-.354c-.36 0-.66.118-.896.354a1.214 1.214 0 00-.354.896c0 .361.118.66.354.896.237.236.535.354.896.354z"
        ></path>
      </svg>
    ),
  },
  {
    className: "bg-surface-blue",
    title: "Bank",
    transactions: 20,
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 20 20"
        >
          <path
            fill="#3E63DD"
            d="M4.167 14.167V8.334h1.666v5.833H4.167zm5 0V8.334h1.666v5.833H9.167zm-7.5 3.333v-1.666h16.666V17.5H1.667zm12.5-3.333V8.334h1.666v5.833h-1.666zm-12.5-7.5V5L10 .833 18.333 5v1.667H1.667z"
          ></path>
        </svg>
      );
    },
  },
  {
    className: "bg-surface",
    title: "NIC Asia",
    transactions: 1,
    Icon: EyeIcon,
  },
];

export function ArrowUpwardIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
      className="text-icon-success"
    >
      <mask
        id="mask0_6985_12895"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_6985_12895)">
        <path
          fill="currentColor"
          d="M7.333 5.217L4.067 8.484a.61.61 0 01-.467.191.671.671 0 01-.467-.208A.703.703 0 012.942 8a.61.61 0 01.191-.466l4.4-4.4a.585.585 0 01.217-.142A.738.738 0 018 2.95c.089 0 .172.014.25.042.078.028.15.075.217.142l4.4 4.4a.622.622 0 01.183.458.679.679 0 01-.183.475.649.649 0 01-.475.2.649.649 0 01-.475-.2l-3.25-3.25v7.45a.645.645 0 01-.192.475.645.645 0 01-.475.192.645.645 0 01-.475-.192.645.645 0 01-.192-.475v-7.45z"
        ></path>
      </g>
    </svg>
  );
}
