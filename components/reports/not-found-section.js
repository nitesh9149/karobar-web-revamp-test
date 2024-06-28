import React from "react";
import { Empty, EmptyTitle } from "../ui/empty-state";

const NotFoundSection = ({ title = "No Transaction Found!" }) => {
  return (
    <Empty className="w-full mt-[77px] flex flex-col items-center justify-center gap-6">
      <span aria-hidden>
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="200"
          height="226"
          fill="none"
          viewBox="0 0 200 226"
        >
          <path
            fill="url(#paint0_linear_3081_35597)"
            d="M100 213.302c55.228 0 100-44.907 100-100.302 0-55.394-44.772-100.3-100-100.3S0 57.605 0 113c0 55.395 44.772 100.302 100 100.302z"
          ></path>
          <g filter="url(#filter0_d_3081_35597)">
            <path
              fill="#fff"
              d="M157.333 70.205H42.667C38.985 70.205 36 73.2 36 76.892v140.422c0 3.693 2.985 6.686 6.667 6.686h114.666c3.682 0 6.667-2.993 6.667-6.686V76.892c0-3.693-2.985-6.687-6.667-6.687z"
            ></path>
          </g>
          <path
            fill="#D0D5DD"
            d="M86.667 90.266H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h34.667c2.209 0 4-1.797 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#EAECF0"
            d="M110.667 107.65H52c-2.21 0-4 1.797-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.007 4.007 0 00-4-4.012z"
          ></path>
          <path
            fill="#D0D5DD"
            d="M86.667 126.375H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h34.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#EAECF0"
            d="M110.667 143.76H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#D0D5DD"
            d="M86.667 162.482H52c-2.21 0-4 1.797-4 4.012a4.007 4.007 0 004 4.013h34.667c2.209 0 4-1.797 4-4.013a4.007 4.007 0 00-4-4.012z"
          ></path>
          <path
            fill="#EAECF0"
            d="M110.667 179.867H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <g filter="url(#filter1_d_3081_35597)">
            <path
              fill="#98A2B3"
              d="M157.333 2H42.667C38.985 2 36 4.994 36 8.687v40.12c0 3.693 2.985 6.687 6.667 6.687h114.666c3.682 0 6.667-2.994 6.667-6.687V8.687C164 4.994 161.015 2 157.333 2z"
            ></path>
          </g>
          <path
            fill="#EAECF0"
            d="M86.667 16.71H52c-2.21 0-4 1.797-4 4.013a4.006 4.006 0 004 4.012h34.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <path
            fill="#fff"
            d="M110.667 34.096H52c-2.21 0-4 1.796-4 4.012a4.006 4.006 0 004 4.012h58.667c2.209 0 4-1.796 4-4.012a4.006 4.006 0 00-4-4.012z"
          ></path>
          <defs>
            <filter
              id="filter0_d_3081_35597"
              width="140"
              height="165.795"
              x="30"
              y="61.205"
              colorInterpolationFilters="sRGB"
              filterUnits="userSpaceOnUse"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
              <feColorMatrix
                in="SourceAlpha"
                result="hardAlpha"
                values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              ></feColorMatrix>
              <feOffset dy="-3"></feOffset>
              <feGaussianBlur stdDeviation="3"></feGaussianBlur>
              <feColorMatrix values="0 0 0 0 0.788235 0 0 0 0 0.803922 0 0 0 0 0.85098 0 0 0 0.349 0"></feColorMatrix>
              <feBlend
                in2="BackgroundImageFix"
                result="effect1_dropShadow_3081_35597"
              ></feBlend>
              <feBlend
                in="SourceGraphic"
                in2="effect1_dropShadow_3081_35597"
                result="shape"
              ></feBlend>
            </filter>
            <filter
              id="filter1_d_3081_35597"
              width="140"
              height="65.494"
              x="30"
              y="-7"
              colorInterpolationFilters="sRGB"
              filterUnits="userSpaceOnUse"
            >
              <feFlood floodOpacity="0" result="BackgroundImageFix"></feFlood>
              <feColorMatrix
                in="SourceAlpha"
                result="hardAlpha"
                values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
              ></feColorMatrix>
              <feOffset dy="-3"></feOffset>
              <feGaussianBlur stdDeviation="3"></feGaussianBlur>
              <feColorMatrix values="0 0 0 0 0.788235 0 0 0 0 0.803922 0 0 0 0 0.85098 0 0 0 0.349 0"></feColorMatrix>
              <feBlend
                in2="BackgroundImageFix"
                result="effect1_dropShadow_3081_35597"
              ></feBlend>
              <feBlend
                in="SourceGraphic"
                in2="effect1_dropShadow_3081_35597"
                result="shape"
              ></feBlend>
            </filter>
            <linearGradient
              id="paint0_linear_3081_35597"
              x1="100"
              x2="100"
              y1="12.699"
              y2="213.302"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#EAECF0"></stop>
              <stop offset="1" stopColor="#EAECF0"></stop>
            </linearGradient>
          </defs>
        </svg>
      </span>
      <div className="max-w-96">
        <EmptyTitle>{title}</EmptyTitle>
      </div>
    </Empty>
  );
};

export { NotFoundSection };
