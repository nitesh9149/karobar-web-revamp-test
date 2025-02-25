import React from "react";
import { useTranslation } from "next-i18next";
import { Empty, EmptyDescription, EmptyTitle } from "../ui/empty-state";

const TransactionNotFoundSection = ({ title, description }) => {
  const { t } = useTranslation();
  const defaultTitle = t("noTransactionsFound");
  const defaultDescription = t("trySearchingForOtherKeywords");

  return (
    <Empty className="w-full pt-[88px] flex flex-col items-center justify-center gap-4">
      <span aria-hidden className="py-3">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="226"
          height="200"
          fill="none"
          viewBox="0 0 226 200"
        >
          <path
            fill="#DAE0E6"
            fillRule="evenodd"
            d="M69.683 33.385a4.206 4.206 0 00-4.206 4.206v100.147c12.142-2.964 25.96-4.705 41.439-4.705 21.273 0 38.96 2.092 53.608 5.534V37.591a4.206 4.206 0 00-4.206-4.206H69.683z"
            clipRule="evenodd"
          ></path>
          <rect
            width="83.166"
            height="104.532"
            x="71.416"
            y="39.324"
            fill="url(#paint0_linear_8389_14509)"
            opacity="0.801"
            rx="4.206"
          ></rect>
          <path fill="#EAEBF0" d="M77.093 47.507H148.378V93.834H77.093z"></path>
          <path
            fill="url(#paint1_linear_8389_14509)"
            d="M77.357 101.093H148.642V108.22H77.357z"
          ></path>
          <path
            fill="url(#paint2_linear_8389_14509)"
            d="M77.357 117.723H148.642V124.85H77.357z"
          ></path>
          <path
            fill="#DAE0E6"
            d="M85.674 32.198H140.32600000000002V41.701H85.674z"
          ></path>
          <path
            fill="#DAE0E6"
            d="M100.116 27.445h25.77l3.748 4.752H96.368l3.748-4.752z"
          ></path>
          <path
            fill="#6B7B8F"
            fillRule="evenodd"
            d="M130.516 103.468c1.44.034 2.756-.795 3.323-2.092a3.395 3.395 0 00-.753-3.797l-8.997-8.834a3.579 3.579 0 00-4.986 0 3.401 3.401 0 000 4.882l9.022 8.809a3.537 3.537 0 002.391 1.032z"
            clipRule="evenodd"
          ></path>
          <path
            fill="#6B7B8F"
            fillRule="evenodd"
            d="M96.862 90.127c-5.798-5.767-6.634-14.744-1.997-21.445 4.636-6.7 13.455-9.259 21.065-6.111 7.61 3.147 11.894 11.125 10.232 19.056-1.662 7.93-8.806 13.607-17.066 13.56-4.601-.03-9.002-1.85-12.234-5.06z"
            clipRule="evenodd"
          ></path>
          <path
            fill="#fff"
            fillRule="evenodd"
            d="M99.16 68.395a13.571 13.571 0 00.01 19.458c5.484 5.371 14.369 5.371 19.852 0a13.572 13.572 0 00.011-19.458c-5.491-5.372-14.383-5.372-19.874 0z"
            clipRule="evenodd"
          ></path>
          <mask
            id="mask0_8389_14509"
            style={{ maskType: "luminance" }}
            width="29"
            height="28"
            x="95"
            y="64"
            maskUnits="userSpaceOnUse"
          >
            <path
              fill="#fff"
              fillRule="evenodd"
              d="M99.16 68.395a13.571 13.571 0 00.01 19.458c5.484 5.371 14.369 5.371 19.852 0a13.572 13.572 0 00.011-19.458c-5.491-5.372-14.383-5.372-19.874 0z"
              clipRule="evenodd"
            ></path>
          </mask>
          <g mask="url(#mask0_8389_14509)">
            <path
              fill="url(#paint3_linear_8389_14509)"
              d="M121.824 68.124c0 13.345-6.501 23.653-15.798 29.475-9.297 5.821 17.1-3.765 17.1-3.765l5.217-18.366s-6.519-20.689-6.519-7.344z"
            ></path>
          </g>
          <path
            fill="url(#paint4_radial_8389_14509)"
            d="M225.06 197.755c5.451-10.787-10.128-64.722-118.145-64.722-77.966 0-113.75 44.147-105.84 66.52l223.985-1.798z"
          ></path>
          <mask
            id="mask1_8389_14509"
            style={{ maskType: "luminance" }}
            width="226"
            height="67"
            x="0"
            y="133"
            maskUnits="userSpaceOnUse"
          >
            <path
              fill="#fff"
              d="M225.06 197.755c5.451-10.787-10.128-64.722-118.145-64.722-77.966 0-113.75 44.147-105.84 66.52l223.985-1.798z"
            ></path>
          </mask>
          <g mask="url(#mask1_8389_14509)">
            <ellipse
              cx="99.93"
              cy="145.835"
              fill="url(#paint5_linear_8389_14509)"
              opacity="0.672"
              rx="5.94"
              ry="3.3"
            ></ellipse>
            <ellipse
              cx="150.886"
              cy="158.242"
              fill="url(#paint6_linear_8389_14509)"
              opacity="0.73"
              rx="9.373"
              ry="5.147"
            ></ellipse>
            <ellipse
              cx="44.223"
              cy="144.515"
              fill="url(#paint7_linear_8389_14509)"
              opacity="0.73"
              rx="9.373"
              ry="5.147"
            ></ellipse>
          </g>
          <path
            fill="url(#paint8_linear_8389_14509)"
            d="M150.716 143.388l20.249 7.914 4.65-6.653-20.372-4.737-4.527 3.476z"
          ></path>
          <path
            fill="url(#paint9_linear_8389_14509)"
            d="M149.614 109.501l13.912 1.097-3.09 30.259s-.27.303-.927.185c-.656-.117-1.344-.482-1.344-.482l-2.069-24.056s-1.197 8.506-1.113 10.899c.063 1.803.679 4.003 1.009 5.884.284 1.619.881 5.489.881 5.489s-.706.322-1.081.395c-.375.073-.857-.327-.857-.327s-4.877-9.468-4.94-11.266c-.063-1.799-.381-18.077-.381-18.077z"
          ></path>
          <path
            fill="#677285"
            d="M154.718 138.799s-.619 1.116-1.389 1.796c-.77.681-2.288 1.493-2.635 1.862-.346.369.032.913.032.913l3.723-.13 2.974-2.517-.415-2.398-2.29.474z"
          ></path>
          <path
            fill="#677285"
            d="M160.785 140.091l.87 2.41s-1.428 1.106-3.399 1.413c-1.972.308-3.331-.165-3.331-.165s-.356-.717.315-1.024c.308-.14.999-.726 1.605-1.475.274-.339 1.305-1.067 1.305-1.067l2.635-.092z"
          ></path>
          <path
            fill="#FDE7E6"
            d="M167.016 93.724s1.14 1.735 1.839 1.27c.699-.463 5.064-4.937 5.064-4.937s1.298-1 1.538-.762c.241.237-.433.762-.433.762s1.417.139 1.86.139c.443 0 1.374.707.765.945-.609.237-2.971.296-2.971.296s-3.586 6.781-5.454 7.262c-1.869.48-4.443-2.239-4.443-2.239l2.235-2.736zM148.8 93.85s-.747 1.53-1.425 1.163c-.677-.367-4.478-4.376-4.478-4.376s-1.266-.775-1.576-.636c-.309.14.454.636.454.636s-1.862.151-2.213.292c-.35.14-.758.572-.229.769.53.196 2.558.336 2.558.336s2.819 5.57 4.954 6.221c2.136.652 3.956-1.915 3.956-1.915l-2.001-2.49zM155.715 89.161v-2.737s-1.419.072-1.996-.878-.732-3.646-.732-3.646l.434-1.25 4.274-.181 2.245 1.913-1.045 1.847-.199.355.996 4.196-3.977.381z"
          ></path>
          <mask
            id="mask2_8389_14509"
            style={{ maskType: "luminance" }}
            width="8"
            height="10"
            x="152"
            y="80"
            maskUnits="userSpaceOnUse"
          >
            <path
              fill="#fff"
              d="M155.715 89.161v-2.737s-1.419.072-1.996-.878-.732-3.646-.732-3.646l.434-1.25 4.274-.181 2.245 1.913-1.045 1.847-.199.355.996 4.196-3.977.381z"
            ></path>
          </mask>
          <g mask="url(#mask2_8389_14509)">
            <path
              fill="url(#paint10_linear_8389_14509)"
              d="M158.495 83.824c-1.263 1.57-3.447 2.669-3.732 2.669-.284 0 1.589 1.97 1.589 1.97l1.523.699 2.163-.459.772-2.21-1.363-2.508s.311-1.732-.952-.16z"
            ></path>
          </g>
          <path
            fill="url(#paint11_linear_8389_14509)"
            d="M147.891 94.949l2.1 2.829 1.34-1.415s-1.019 5.586-1.34 8.265c-.321 2.679-.38 5.347-.38 5.347s3.363 1.248 5.87 1.459c2.507.21 8.343-.331 8.343-.331l-.753-15.724 2.186 2.03 2.566-2.964s-4.418-6.79-5.254-7.185c-.835-.396-3.158 0-3.158 0s-1.648 1.95-2.316 1.977c-.668.028-2.151-1.977-2.151-1.977s-2.368-.378-3.057.395c-.689.774-3.996 7.294-3.996 7.294z"
          ></path>
          <path
            fill="#4D364F"
            d="M152.987 81.93s.504-1.27 1.161-1.05c.622.21 1.161.709 1.935.943.775.234.86-.818 1.386-.64.526.177.179 1.724.55 2.012.37.289.37-2.012 1.161-1.393.79.62-.825 2.363-.825 2.363s.207 1.072.274 1.144c.066.073.058-.78.058-.78s.755-.289 1.077-1.596c.322-1.307.461-1.827 0-2.777-.461-.95-.592-1.693-1.745-2.14-1.154-.449-2.028-.274-2.834 0a3.54 3.54 0 00-1.763 1.353c-.87 1.28-.435 2.561-.435 2.561z"
          ></path>
          <defs>
            <linearGradient
              id="paint0_linear_8389_14509"
              x1="71.416"
              x2="71.416"
              y1="39.324"
              y2="143.856"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#fff"></stop>
              <stop offset="0.746" stopColor="#fff"></stop>
              <stop offset="1" stopColor="#fff" stopOpacity="0.698"></stop>
            </linearGradient>
            <linearGradient
              id="paint1_linear_8389_14509"
              x1="77.357"
              x2="77.357"
              y1="101.093"
              y2="108.22"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#EAECEC"></stop>
              <stop offset="1" stopColor="#F0F1F1"></stop>
            </linearGradient>
            <linearGradient
              id="paint2_linear_8389_14509"
              x1="77.357"
              x2="77.357"
              y1="117.723"
              y2="124.85"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#EAECEC"></stop>
              <stop offset="1" stopColor="#F0F1F1"></stop>
            </linearGradient>
            <linearGradient
              id="paint3_linear_8389_14509"
              x1="117.77"
              x2="106.76"
              y1="70.419"
              y2="83.196"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#EEE" stopOpacity="0.367"></stop>
              <stop offset="1" stopColor="#D8D8D8" stopOpacity="0.01"></stop>
            </linearGradient>
            <radialGradient
              id="paint4_radial_8389_14509"
              cx="0"
              cy="0"
              r="1"
              gradientTransform="matrix(0 -38.6763 403.936 0 98.017 156.102)"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#EBEDF0" stopOpacity="0.24"></stop>
              <stop
                offset="0.537"
                stopColor="#EBEDF0"
                stopOpacity="0.846"
              ></stop>
              <stop offset="1" stopColor="#E0E4E7" stopOpacity="0.01"></stop>
            </radialGradient>
            <linearGradient
              id="paint5_linear_8389_14509"
              x1="95.149"
              x2="96.959"
              y1="144.96"
              y2="148.831"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#E1E7EA"></stop>
              <stop offset="1" stopColor="#D0D6DC"></stop>
            </linearGradient>
            <linearGradient
              id="paint6_linear_8389_14509"
              x1="143.016"
              x2="146.328"
              y1="157.761"
              y2="164.668"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#E1E7EA"></stop>
              <stop offset="1" stopColor="#D0D6DC"></stop>
            </linearGradient>
            <linearGradient
              id="paint7_linear_8389_14509"
              x1="38.246"
              x2="40.12"
              y1="144.598"
              y2="152.063"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#FBFBFB"></stop>
              <stop offset="1" stopColor="#D9DFE3"></stop>
            </linearGradient>
            <linearGradient
              id="paint8_linear_8389_14509"
              x1="145.2"
              x2="153.709"
              y1="146.519"
              y2="160.449"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#B7BFC3"></stop>
              <stop offset="0.487" stopColor="#D9E2E6"></stop>
              <stop offset="1" stopColor="#E6EDF3" stopOpacity="0.01"></stop>
            </linearGradient>
            <linearGradient
              id="paint9_linear_8389_14509"
              x1="164.531"
              x2="163.426"
              y1="140.912"
              y2="109.258"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#A1A7B8"></stop>
              <stop offset="1" stopColor="#7B8195"></stop>
            </linearGradient>
            <linearGradient
              id="paint10_linear_8389_14509"
              x1="159.094"
              x2="159.094"
              y1="87.324"
              y2="84.672"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#FBD8D6"></stop>
              <stop offset="1" stopColor="#EAC0BE" stopOpacity="0.7"></stop>
            </linearGradient>
            <linearGradient
              id="paint11_linear_8389_14509"
              x1="137.808"
              x2="158.764"
              y1="98.217"
              y2="120.323"
              gradientUnits="userSpaceOnUse"
            >
              <stop stopColor="#E5E9F0"></stop>
              <stop offset="1" stopColor="#D2DAE8"></stop>
            </linearGradient>
          </defs>
        </svg>
      </span>
      <div className="max-w-96 space-y-2">
        <EmptyTitle className="text-20 font-semibold">
          {title ?? defaultTitle}
        </EmptyTitle>
        <EmptyDescription>{description ?? defaultDescription}</EmptyDescription>
      </div>
    </Empty>
  );
};

export { TransactionNotFoundSection };
