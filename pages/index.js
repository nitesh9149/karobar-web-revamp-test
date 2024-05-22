import { PersonalCallOutCardSlider } from "@/components/dashboard/personal-call-out-card-slider";
import {
  CalendarIcon,
  ChevronDown,
  ChevronRight,
  EyeIcon,
  PlusIcon,
} from "@/components/icons";
import { LineChart } from "@/components/line-chart";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import { Page, PageActions } from "@/components/ui/page";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  BodyMd,
  BodySm,
  HeadingLg,
  HeadingMd,
  HeadingXl,
} from "@/components/ui/typography";
import { useAuth } from "@/context/auth";
import { useBusiness } from "@/context/business";
import { useSelectedCountry } from "@/context/country";
import { usePreferences } from "@/context/preference";
import { useToggle } from "@/hooks/use-toggle";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { cn } from "@/utils";
import { DropdownMenu } from "@radix-ui/react-dropdown-menu";
import { Slot } from "@radix-ui/react-slot";
import Image from "next/image";

// export default function DashboardPage() {
//   const { user } = useAuth();
//   const [showAmount, toggleShowAmount] = useToggle(true);

//   return (
//     <Page>
//       <div className="gap-3 flex md:flex-row flex-col md:items-center">
//         <HeadingXl>Welcome {user?.name?.split(" ")[0]}!</HeadingXl>
//         <PageActions className="flex-row sm:ml-0 md:ml-auto">
//           <Tooltip>
//             <TooltipTrigger asChild>
//               <IconButton onClick={toggleShowAmount} intent="neutralOutline">
//                 {showAmount ? <EyeIcon /> : <EyeSlashIcon />}
//               </IconButton>
//             </TooltipTrigger>
//             <TooltipContent
//               title={showAmount ? "Hide Amount" : "Show Amount"}
//             />
//           </Tooltip>

//           <Button size="2" iconStart={PlusIcon}>
//             Add Sales
//           </Button>
//           <Button size="2" iconStart={PlusIcon}>
//             Add Purchase
//           </Button>
//           <DropdownMenu>
//             <DropdownMenuTrigger asChild>
//               <Button size="2" intent="outline" iconEnd={ChevronDown}>
//                 Add More
//               </Button>
//             </DropdownMenuTrigger>
//             <DropdownMenuContent>
//               {addMoreOptions.map(({ label, Icon }) => (
//                 <DropdownMenuItem key={label}>
//                   <DropdownMenuIcon>
//                     <Icon />
//                   </DropdownMenuIcon>
//                   {label}
//                 </DropdownMenuItem>
//               ))}
//             </DropdownMenuContent>
//           </DropdownMenu>
//         </PageActions>
//       </div>
//       <ul className="mt-8 grid lg:grid-cols-5 gap-6">
//         {stats.map(({ label, value, Icon, className }) => (
//           <li
//             key={label}
//             className="flex items-center gap-x-3 rounded-5 px-4 py-5  border border-soft"
//           >
//             <div
//               className={cn(
//                 "flex items-center justify-center w-12 h-12 rounded-full bg-fill-primary flex-shrink-0",
//                 className
//               )}
//             >
//               <Icon />
//             </div>

//             {/* here goes the symbol */}
//             {/* here goes the actual stat's and it's corresosponding label */}
//             <p className="flex flex-col gap-y-2">
//               <BodySm as="span">{label}</BodySm>
//               <HeadingLg as="span">Rs. {value}</HeadingLg>
//             </p>
//           </li>
//         ))}
//       </ul>
//       <div className="mt-6 grid  grid-cols-1  md:grid-cols-[1.6fr_1fr] gap-6">
//         {/* left side of the grid */}
//         <div className="space-y-6 ">
//           <DashboardCard>
//             <DashboardHeader>
//               <HeadingMd>Sales Insights</HeadingMd>
//               <ButtonLink
//                 href="/sales-insights"
//                 intent="outline"
//                 size="2"
//                 iconEnd={OpenInNewIcon}
//               >
//                 View Full Stats
//               </ButtonLink>
//             </DashboardHeader>
//             <DashboardContent>
//               <LineChart />
//             </DashboardContent>
//           </DashboardCard>

//           <DashboardCard>
//             <DashboardHeader>
//               <HeadingMd>Recent Transaction</HeadingMd>
//               <Button size="2" iconEnd={OpenInNewIcon} intent="outline">
//                 View all transactions
//               </Button>
//             </DashboardHeader>
//             <Table className="rounded-none border-0 rounded-br-5 rounded-bl-5 ">
//               <TableHeader>
//                 <TableRow>
//                   <TableHead>Date</TableHead>
//                   <TableHead>Transaction Type</TableHead>
//                   <TableHead>Party Name</TableHead>
//                   <TableHead>Total Amount</TableHead>
//                 </TableRow>
//               </TableHeader>
//               <TableBody>
//                 {[...Array(10).keys()].map((id) => {
//                   return (
//                     <TableRow key={id}>
//                       <TableCell>Oct24, 2018</TableCell>
//                       <TableCell>Sales #1</TableCell>
//                       <TableCell>Sabin Thapa</TableCell>
//                       <TableCell>Rs. 70,000</TableCell>
//                     </TableRow>
//                   );
//                 })}
//               </TableBody>
//             </Table>
//           </DashboardCard>

//           {/* banner */}
//           <DashboardBanner />
//         </div>
//         {/* right side of the grid */}
//         <div className="space-y-6">
//           <PersonalCallOutCardSlider />
//           <DashboardCard>
//             <DashboardHeader asChild>
//               <HeadingMd>
//                 <span>Total Balance</span>
//                 <span>Rs. 10,000</span>
//               </HeadingMd>
//             </DashboardHeader>
//             <DashboardContent>
//               <ul className="grid grid-cols-2">
//                 {balanceOptions.map(({ id, label, value, Icon, className }) => (
//                   <li key={id} className="flex items-center gap-x-3 py-6">
//                     {/* here goes the icon */}
//                     <div
//                       className={cn(
//                         "flex items-center justify-center bg-surface-secondary w-10 h-10 rounded-4",
//                         className
//                       )}
//                     >
//                       <Icon />
//                     </div>
//                     <p className="flex flex-col space-y-2">
//                       <BodySm as="span">{label}</BodySm>
//                       <BodyMd as="span">Rs. {value}</BodyMd>
//                     </p>
//                   </li>
//                 ))}
//               </ul>
//             </DashboardContent>
//           </DashboardCard>

//           <DashboardCard>
//             <DashboardHeader>
//               <HeadingMd>Inventory Stats</HeadingMd>
//             </DashboardHeader>
//             <DashboardContent>
//               <ul className="grid grid-cols-2">
//                 {inventoryStatOptions.map(
//                   ({ label, value, Icon, className }) => (
//                     <li key={label} className="flex items-center gap-x-3 py-6">
//                       {/* here goes the icon */}
//                       <div
//                         className={cn(
//                           "flex items-center justify-center w-10 h-10 rounded-4 bg-surface-primary",
//                           className
//                         )}
//                       >
//                         <Icon />
//                       </div>
//                       <p className="flex flex-col space-y-2">
//                         <BodySm as="span">{label}</BodySm>
//                         <BodyMd as="span">{value}</BodyMd>
//                       </p>
//                     </li>
//                   )
//                 )}
//               </ul>
//             </DashboardContent>
//           </DashboardCard>

//           {/* This is a banner */}
//           <DashboardBanner />

//           <DashboardCard>
//             <DashboardHeader>
//               <HeadingMd>Upcoming Reminders (06)</HeadingMd>
//               <Tooltip>
//                 <TooltipTrigger asChild>
//                   <IconButton intent="neutralOutline">
//                     <PlusIcon />
//                   </IconButton>
//                 </TooltipTrigger>
//                 <TooltipContent title="Add New Reminder" />
//               </Tooltip>
//             </DashboardHeader>
//             <DashboardContent>
//               <ul className="max-h-80 overflow-y-auto scrollbar-none grid grid-cols-1">
//                 {[...Array(4).keys()].map((id) => (
//                   <li key={id} className="flex py-6 gap-x-2">
//                     {/*here goes the icon */}
//                     <div className="flex items-center text-icon-active justify-center flex-shrink-0 w-12 h-12 rounded-full bg-surface">
//                       <CalendarIcon />
//                     </div>
//                     <div>
//                       <BodyMd>Task Reminder</BodyMd>
//                       <BodySm className="max-w-[90%]">
//                         Reminder title will be here Reminder title will be here
//                       </BodySm>
//                     </div>
//                     <BodySm className="flex-shrink-0">15 May 2020</BodySm>
//                   </li>
//                 ))}
//               </ul>
//               <div className="py-4">
//                 <ButtonLink
//                   intent="plain"
//                   className="px-0 py-0"
//                   iconEnd={ChevronRight}
//                   href="/"
//                 >
//                   View all Reminders
//                 </ButtonLink>
//               </div>
//             </DashboardContent>
//           </DashboardCard>
//         </div>
//       </div>
//     </Page>
//   );
// }

export default function DashboardPage() {
  const { user } = useAuth();
  const preferences = usePreferences();
  const { count } = useBusiness();
  const country = useSelectedCountry();
  console.log({ preferences, country });
  return (
    <Page>
      <p>The count is {count}</p>
      <HeadingXl>{user.fullName}</HeadingXl>
      <p>{JSON.stringify(country)}</p>
    </Page>
  );
}

DashboardLayoutWrapper(DashboardPage);

const stats = [
  {
    label: "To Recieve",
    value: "157,367",
    Icon: () => (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        fill="none"
        viewBox="0 0 24 24"
      >
        <mask
          id="mask0_7131_4928"
          style={{ maskType: "alpha" }}
          width="24"
          height="24"
          x="0"
          y="0"
          maskUnits="userSpaceOnUse"
        >
          <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
        </mask>
        <g mask="url(#mask0_7131_4928)">
          <path
            fill="#fff"
            d="M10.664 15.39V5.239c0-.35.119-.645.356-.882.238-.237.532-.356.882-.356.351 0 .645.119.883.356.237.237.355.531.355.882V15.39l3.59-3.59c.228-.227.517-.34.868-.34.35 0 .64.113.866.34.227.227.34.516.34.867 0 .35-.113.64-.34.866L12.77 19.23a1.188 1.188 0 01-.867.371c-.33 0-.619-.124-.866-.371L5.34 13.533c-.227-.227-.34-.515-.34-.866s.113-.64.34-.867c.227-.227.516-.34.867-.34.35 0 .64.113.867.34l3.59 3.59z"
          ></path>
        </g>
      </svg>
    ),
  },

  {
    label: "To Give",
    value: "157,367",
    className: "bg-fill-error",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          fill="none"
          viewBox="0 0 24 24"
        >
          <mask
            id="mask0_7131_4936"
            style={{ maskType: "alpha" }}
            width="24"
            height="24"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
          </mask>
          <g mask="url(#mask0_7131_4936)">
            <path
              fill="#fff"
              d="M10.664 8.21l-3.59 3.59c-.227.227-.516.34-.867.34-.35 0-.64-.113-.867-.34-.227-.227-.34-.516-.34-.867 0-.35.113-.64.34-.866l5.696-5.696c.247-.247.536-.371.866-.371.33 0 .62.124.867.371l5.695 5.696c.227.227.34.515.34.866s-.113.64-.34.867c-.227.227-.516.34-.866.34-.351 0-.64-.113-.867-.34l-3.59-3.59v10.152c0 .35-.12.645-.357.882a1.198 1.198 0 01-.882.356c-.35 0-.644-.119-.882-.356a1.198 1.198 0 01-.356-.882V8.21z"
            ></path>
          </g>
        </svg>
      );
    },
  },

  {
    label: "Sales (Month)",
    value: "157,367",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          fill="none"
          viewBox="0 0 24 24"
        >
          <mask
            id="mask0_7131_4848"
            style={{ maskType: "alpha" }}
            width="24"
            height="24"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
          </mask>
          <g mask="url(#mask0_7131_4848)">
            <path
              fill="#fff"
              d="M14.25 21.4c-.383.383-.858.575-1.425.575-.567 0-1.042-.192-1.425-.575l-8.8-8.8c-.183-.183-.33-.4-.438-.65a1.99 1.99 0 01-.162-.8V4c0-.55.196-1.02.587-1.413A1.926 1.926 0 014 2h7.15c.283 0 .55.054.8.163.25.108.467.254.65.437l8.8 8.825c.383.383.575.854.575 1.412a1.92 1.92 0 01-.575 1.413l-7.15 7.15zM6.5 8c.417 0 .77-.146 1.063-.438C7.854 7.271 8 6.918 8 6.5c0-.417-.146-.77-.438-1.063A1.447 1.447 0 006.5 5c-.417 0-.77.146-1.063.438A1.447 1.447 0 005 6.5c0 .417.146.77.438 1.063.291.291.645.437 1.062.437z"
            ></path>
          </g>
        </svg>
      );
    },
  },

  {
    label: "Purchase (Month)",
    value: "157,367",
    className: "bg-fill-blue",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          fill="none"
          viewBox="0 0 24 24"
        >
          <mask
            id="mask0_7131_4856"
            style={{ maskType: "alpha" }}
            width="24"
            height="24"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
          </mask>
          <g mask="url(#mask0_7131_4856)">
            <path
              fill="#fff"
              d="M7 22c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 015 20c0-.55.196-1.02.588-1.413A1.926 1.926 0 017 18c.55 0 1.02.196 1.412.587C8.804 18.98 9 19.45 9 20s-.196 1.02-.588 1.413A1.926 1.926 0 017 22zm10 0c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 0115 20c0-.55.196-1.02.588-1.413A1.926 1.926 0 0117 18c.55 0 1.02.196 1.413.587.391.392.587.863.587 1.413s-.196 1.02-.587 1.413A1.926 1.926 0 0117 22zM5.2 4h14.75c.383 0 .675.17.875.513.2.341.208.687.025 1.037l-3.55 6.4c-.183.333-.43.592-.738.775A1.945 1.945 0 0115.55 13H8.1L7 15h11c.283 0 .52.096.712.287.192.192.288.43.288.713s-.096.52-.288.712A.968.968 0 0118 17H7c-.75 0-1.317-.33-1.7-.988-.383-.658-.4-1.312-.05-1.962L6.6 11.6 3 4H2a.968.968 0 01-.712-.288A.968.968 0 011 3c0-.283.096-.52.288-.712A.968.968 0 012 2h1.625c.183 0 .358.05.525.15.167.1.292.242.375.425L5.2 4z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    label: "Expense (Month)",
    value: "157,367",
    className: "bg-fill-error",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          fill="none"
          viewBox="0 0 24 24"
        >
          <mask
            id="mask0_7131_4872"
            style={{ maskType: "alpha" }}
            width="24"
            height="24"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
          </mask>
          <g mask="url(#mask0_7131_4872)">
            <path
              fill="#fff"
              d="M5 21c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 013 19V5c0-.55.196-1.02.587-1.413A1.926 1.926 0 015 3h14c.55 0 1.02.196 1.413.587C20.803 3.98 21 4.45 21 5h-8c-1.183 0-2.146.37-2.887 1.112C9.37 6.854 9 7.817 9 9v6c0 1.183.37 2.146 1.113 2.887C10.854 18.63 11.817 19 13 19h8c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0119 21H5zm8-4c-.55 0-1.02-.196-1.412-.587A1.926 1.926 0 0111 15V9c0-.55.196-1.02.588-1.412A1.926 1.926 0 0113 7h7c.55 0 1.02.196 1.413.588.391.391.587.862.587 1.412v6c0 .55-.196 1.02-.587 1.413A1.926 1.926 0 0120 17h-7zm3-3.5c.433 0 .792-.142 1.075-.425.283-.283.425-.642.425-1.075 0-.433-.142-.792-.425-1.075-.283-.283-.642-.425-1.075-.425-.433 0-.792.142-1.075.425-.283.283-.425.642-.425 1.075 0 .433.142.792.425 1.075.283.283.642.425 1.075.425z"
            ></path>
          </g>
        </svg>
      );
    },
  },
];

const addMoreOptions = [
  {
    label: "Payment In",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path fill="currentColor" d="M11.84 1.87v5.12-5.12z"></path>
          <path
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M11.84 1.87v5.12M13.888 4.941L11.84 6.99 9.792 4.941"
          ></path>
          <path
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M7.091 2.541h-2.93a2.56 2.56 0 00-2.56 2.56v6.4a2.56 2.56 0 002.56 2.56h7.68a2.56 2.56 0 002.56-2.56V8.896"
          ></path>
          <path
            stroke="currentColor"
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
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path fill="currentColor" d="M11.84 6.99V1.87v5.12z"></path>
          <path
            stroke="currentColor"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth="1.5"
            d="M11.84 6.99V1.87M9.792 3.917l2.049-2.048 2.048 2.048M7.091 2.541h-2.93a2.56 2.56 0 00-2.56 2.56v6.4a2.56 2.56 0 002.56 2.56h7.68a2.56 2.56 0 002.56-2.56V8.896"
          ></path>
          <path
            stroke="currentColor"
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
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="12"
          height="14"
          fill="none"
          viewBox="0 0 12 14"
        >
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M7.217 13.817c.377 0 .694-.128.95-.384L11.1 10.5H9.217l-2 2-5.884-5.9V1.833H6.1L8.76 4.5h1.896L7.066.9A1.384 1.384 0 006.1.5H1.333C.967.5.653.63.392.892A1.284 1.284 0 000 1.833V6.6c0 .189.036.367.108.533.073.167.17.311.292.434l5.867 5.866c.255.256.572.384.95.384zM3.708 4.208A.964.964 0 013 4.5a.964.964 0 01-.708-.292A.964.964 0 012 3.5c0-.278.097-.514.292-.708A.964.964 0 013 2.5c.278 0 .514.097.708.292.195.194.292.43.292.708a.964.964 0 01-.292.708z"
            clipRule="evenodd"
          ></path>
        </svg>
      );
    },
  },
  {
    label: "Purchase Return",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path
            fill="currentColor"
            fillRule="evenodd"
            d="M3.983 14.313c.234.236.516.353.847.353.33 0 .614-.116.85-.35.235-.233.353-.515.353-.846 0-.331-.116-.614-.35-.85a1.147 1.147 0 00-.846-.354c-.331 0-.615.117-.85.35a1.147 1.147 0 00-.354.847c0 .33.117.614.35.85zm6.733 0c.234.236.516.353.847.353.331 0 .614-.116.85-.35.236-.233.354-.515.354-.846 0-.331-.117-.614-.35-.85a1.147 1.147 0 00-.847-.354c-.33 0-.614.117-.85.35a1.147 1.147 0 00-.354.847c0 .33.117.614.35.85zM1.534 2.333h.8l2.467 5.4L3.733 9.7c-.189.344-.174.683.045 1.016.218.334.537.5.955.5h7.534a.488.488 0 00.5-.497.488.488 0 00-.144-.358.482.482 0 00-.356-.145H4.583l.934-1.733h5.05c.232 0 .445-.064.64-.192.195-.127.354-.297.476-.508L14 3.45a.459.459 0 00-.008-.484.469.469 0 00-.43-.233.481.481 0 00-.429.25L10.6 7.4H5.8L3.1 1.616a.456.456 0 00-.18-.21.504.504 0 00-.27-.073H1.533a.488.488 0 00-.5.497c0 .143.048.262.144.358a.482.482 0 00.356.145zM5.5 4.01v-.026a.604.604 0 000 .026z"
            clipRule="evenodd"
          ></path>
          <path fill="currentColor" d="M10 4H6h4z"></path>
          <path
            stroke="currentColor"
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
    label: "Expense",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_7131_7930"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_7131_7930)">
            <path
              fill="currentColor"
              d="M3.333 14c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 12.667V3.333c0-.366.13-.68.392-.941.26-.261.575-.392.941-.392h9.334c.366 0 .68.13.941.392.261.26.392.575.392.941V5h-1.333V3.333H3.333v9.334h9.334V11H14v1.667c0 .366-.13.68-.392.941a1.284 1.284 0 01-.941.392H3.333zm5.334-2.667c-.367 0-.68-.13-.942-.391A1.284 1.284 0 017.333 10V6c0-.367.13-.68.392-.942.261-.26.575-.391.942-.391h4.666c.367 0 .68.13.942.391.261.261.392.575.392.942v4c0 .367-.13.68-.392.942a1.284 1.284 0 01-.942.391H8.667zM13.333 10V6H8.667v4h4.666zm-2.666-1a.964.964 0 00.708-.292.965.965 0 00.292-.708.965.965 0 00-.292-.708.964.964 0 00-.708-.292.964.964 0 00-.709.292.964.964 0 00-.291.708c0 .278.097.514.291.708.195.195.43.292.709.292z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    label: "Quotation",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <mask
            id="mask0_6985_13030"
            style={{ maskType: "alpha" }}
            width="16"
            height="16"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
          </mask>
          <g mask="url(#mask0_6985_13030)">
            <path
              fill="currentColor"
              d="M11.333 13.334a.32.32 0 00.234-.1.32.32 0 00.1-.234v-2a.32.32 0 00-.1-.233.32.32 0 00-.467 0A.32.32 0 0011 11v2a.32.32 0 00.1.233.32.32 0 00.233.1zm0-3.334a.32.32 0 00.234-.1.32.32 0 000-.466.32.32 0 00-.467 0 .32.32 0 00-.1.233.32.32 0 00.1.233.32.32 0 00.233.1zm-6-.666h1.784A4.394 4.394 0 018.084 8h-2.75a.645.645 0 00-.476.19.645.645 0 00-.191.476c0 .189.064.347.191.475a.645.645 0 00.475.192zm0 2.666h1.384a4.489 4.489 0 010-1.333H5.333a.645.645 0 00-.475.191.645.645 0 00-.191.476c0 .188.064.347.191.475a.645.645 0 00.475.191zm-2 2.667c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 13.334V2.667c0-.367.13-.68.392-.942.26-.261.575-.392.941-.392h4.784a1.316 1.316 0 01.933.384l3.233 3.233a1.318 1.318 0 01.383.933v.984a4.247 4.247 0 00-.65-.15 4.602 4.602 0 00-.683-.05V6H8.667a.645.645 0 01-.475-.191A.645.645 0 018 5.333V2.667H3.333v10.666h3.784a4.395 4.395 0 00.967 1.333h-4.75zm8-6.667c.923 0 1.709.325 2.359.975.65.65.975 1.436.975 2.359 0 .922-.325 1.708-.975 2.358-.65.65-1.436.975-2.359.975a3.213 3.213 0 01-2.358-.975A3.213 3.213 0 018 11.334c0-.923.325-1.709.975-2.359A3.213 3.213 0 0111.333 8z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    label: "Income",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="16"
          height="16"
          fill="none"
          viewBox="0 0 16 16"
        >
          <path
            fill="currentColor"
            d="M9 9a1.929 1.929 0 01-1.417-.584A1.929 1.929 0 017 7c0-.556.194-1.028.583-1.417A1.929 1.929 0 019 5c.556 0 1.028.194 1.417.583.389.39.583.861.583 1.417 0 .555-.194 1.028-.583 1.416A1.929 1.929 0 019 9zm-5.333 2.333a.963.963 0 01-.707-.294.963.963 0 01-.293-.706V3.666c0-.274.098-.51.293-.706a.963.963 0 01.707-.293h10.666c.275 0 .51.097.707.293a.963.963 0 01.293.707v6.666c0 .275-.098.51-.293.706a.963.963 0 01-.707.294H3.667zm1.666-1h7.334c0-.466.16-.86.483-1.183a1.61 1.61 0 011.183-.484V5.333a1.61 1.61 0 01-1.183-.483 1.61 1.61 0 01-.483-1.183H5.333c0 .466-.16.86-.483 1.183a1.61 1.61 0 01-1.183.483v3.333c.466 0 .86.162 1.183.484.322.322.483.716.483 1.183zm8 3H1.667a.963.963 0 01-.707-.294.963.963 0 01-.293-.706V4.666h1v7.667h11.666v1z"
          ></path>
        </svg>
      );
    },
  },
];

const balanceOptions = [
  {
    id: 1,
    label: "Cash",
    value: "5,000",
    className: "bg-surface-primary",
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
    id: 2,
    label: "Bank",
    value: "4,000",
    className: "bg-surface-info",
    Icon: () => (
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
    ),
  },

  {
    id: 3,
    label: "Wallet",
    value: "4,000",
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
    id: 4,
    label: "Wallet",
    value: "4,000",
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
];

const inventoryStatOptions = [
  {
    label: "Total Item",
    value: "400",
    className: "bg-surface-primary",
    Icon: () => {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 20 20"
          className="text-icon-primary"
        >
          <mask
            id="mask0_6985_12437"
            style={{ maskType: "alpha" }}
            width="20"
            height="20"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
          </mask>
          <g mask="url(#mask0_6985_12437)">
            <path
              fill="currentColor"
              d="M9.167 18.104v-7.625L2.5 6.625v6.687a1.624 1.624 0 00.833 1.438l5.834 3.354zm1.666 0l5.834-3.354a1.624 1.624 0 00.833-1.438V6.625l-6.667 3.854v7.625zm3.313-11.458l2.458-1.438-5.77-3.312a1.638 1.638 0 00-.834-.23c-.292 0-.57.077-.833.23l-1.646.937 6.625 3.813zM10 9.04l2.48-1.416-6.605-3.833-2.5 1.437L10 9.041z"
            ></path>
          </g>
        </svg>
      );
    },
  },
  {
    label: "Stock Value",
    value: "Rs. 50,000",
    className: "bg-surface",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 20 20"
          className="text-icon-active"
        >
          <mask
            id="mask0_6985_12445"
            style={{ maskType: "alpha" }}
            width="20"
            height="20"
            x="0"
            y="0"
            maskUnits="userSpaceOnUse"
          >
            <path fill="#D9D9D9" d="M0 0H20V20H0z"></path>
          </mask>
          <g mask="url(#mask0_6985_12445)">
            <path
              fill="currentColor"
              d="M10 9.167c2.083 0 3.854-.327 5.313-.98C16.77 7.535 17.5 6.75 17.5 5.833c0-.916-.73-1.701-2.188-2.354C13.854 2.826 12.084 2.5 10 2.5s-3.854.326-5.313.98C3.23 4.131 2.5 4.916 2.5 5.832c0 .917.73 1.702 2.188 2.354 1.458.653 3.229.98 5.312.98zm0 2.083c.57 0 1.281-.059 2.135-.177a13.731 13.731 0 002.47-.573c.79-.264 1.471-.608 2.04-1.031.57-.424.855-.941.855-1.552V10c0 .611-.285 1.129-.854 1.552-.57.424-1.25.767-2.042 1.031-.791.264-1.614.455-2.469.573-.854.118-1.566.177-2.135.177-.57 0-1.281-.059-2.135-.177a13.73 13.73 0 01-2.47-.573c-.79-.264-1.471-.607-2.04-1.03-.57-.425-.855-.942-.855-1.553V7.917c0 .61.285 1.128.854 1.552.57.423 1.25.767 2.042 1.031a13.73 13.73 0 002.469.573c.854.118 1.566.177 2.135.177zm0 4.167c.57 0 1.281-.06 2.135-.177a13.74 13.74 0 002.47-.573c.79-.264 1.471-.608 2.04-1.032.57-.423.855-.94.855-1.552v2.084c0 .61-.285 1.128-.854 1.552-.57.423-1.25.767-2.042 1.031-.791.264-1.614.455-2.469.573-.854.118-1.566.177-2.135.177-.57 0-1.281-.059-2.135-.177a13.73 13.73 0 01-2.47-.573c-.79-.264-1.471-.608-2.04-1.031-.57-.424-.855-.941-.855-1.552v-2.084c0 .611.285 1.129.854 1.552.57.424 1.25.768 2.042 1.032a13.74 13.74 0 002.469.573c.854.118 1.566.177 2.135.177z"
            ></path>
          </g>
        </svg>
      );
    },
  },

  {
    label: "Low Stock Item",
    value: "40",
    className: "bg-surface-orange",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          className="text-icon-orange"
          viewBox="0 0 20 20"
        >
          <g>
            <path
              fill="currentColor"
              d="M11.174 2.094a3.125 3.125 0 00-2.348 0l-1.825.74 7.993 3.109 2.812-1.087a1.456 1.456 0 00-.383-.229l-6.249-2.533zm7.16 3.899l-7.71 2.978v1.916a5.402 5.402 0 013.96-1.72c1.455 0 2.776.575 3.75 1.508V5.993zM9.373 8.97v4.12a5.42 5.42 0 00-.207 1.493c0 .518.072 1.018.208 1.492v1.997a3.125 3.125 0 01-.549-.165l-6.249-2.534a1.458 1.458 0 01-.91-1.351v-8.03L9.375 8.97zm-7.18-4.115L10 7.872l3.264-1.26-7.952-3.093-2.735 1.108c-.141.058-.27.135-.383.23z"
            ></path>
            <g clipPath="url(#clip0_6985_12453)">
              <path
                fill="currentColor"
                d="M14.583 16.875c.13 0 .239-.044.327-.132a.444.444 0 00.132-.326.444.444 0 00-.132-.327.444.444 0 00-.327-.132.444.444 0 00-.326.132.443.443 0 00-.132.327c0 .13.044.238.132.326a.443.443 0 00.326.132zm0-1.833c.13 0 .239-.044.327-.132a.444.444 0 00.132-.327V12.75a.444.444 0 00-.132-.327.444.444 0 00-.327-.131.443.443 0 00-.326.131.443.443 0 00-.132.327v1.833c0 .13.044.239.132.327a.444.444 0 00.326.132zm0 4.125c-.634 0-1.23-.12-1.787-.361a4.629 4.629 0 01-1.455-.98 4.63 4.63 0 01-.98-1.455A4.463 4.463 0 0110 14.583c0-.634.12-1.23.36-1.787a4.63 4.63 0 01.98-1.455 4.63 4.63 0 011.456-.98A4.464 4.464 0 0114.583 10c.634 0 1.23.12 1.788.36a4.63 4.63 0 011.455.98c.412.413.74.898.98 1.456.24.558.36 1.153.36 1.787 0 .634-.12 1.23-.36 1.788a4.627 4.627 0 01-.98 1.455c-.413.412-.898.74-1.455.98a4.461 4.461 0 01-1.788.36z"
              ></path>
            </g>
          </g>
          <defs>
            <clipPath id="clip0_6985_12453">
              <path
                fill="#fff"
                d="M0 0H9.167V9.167H0z"
                transform="translate(10 10)"
              ></path>
            </clipPath>
          </defs>
        </svg>
      );
    },
  },

  {
    label: "Out of Stock Items",
    value: "10",
    className: "bg-surface-error",
    Icon() {
      return (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="20"
          height="20"
          fill="none"
          viewBox="0 0 20 20"
          className="text-icon-error"
        >
          <path
            fill="currentColor"
            d="M11.174 2.094a3.125 3.125 0 00-2.348 0l-1.825.74 7.993 3.109 2.812-1.087a1.456 1.456 0 00-.383-.229l-6.249-2.533zm7.16 3.899l-7.71 2.978v1.916a5.402 5.402 0 013.96-1.72c1.455 0 2.776.575 3.75 1.508V5.993zM9.373 8.97v4.12a5.42 5.42 0 00-.207 1.493c0 .518.072 1.018.208 1.492v1.997a3.125 3.125 0 01-.549-.165l-6.249-2.534a1.458 1.458 0 01-.91-1.351v-8.03L9.375 8.97zm-7.18-4.115L10 7.872l3.264-1.26-7.952-3.093-2.735 1.108c-.141.058-.27.135-.383.23zm16.973 9.728a4.583 4.583 0 11-9.167 0 4.583 4.583 0 019.167 0zm-5.956-1.961a.417.417 0 00-.589.59l1.372 1.371-1.372 1.372a.417.417 0 10.59.59l1.371-1.373 1.372 1.372a.417.417 0 10.59-.589l-1.372-1.372 1.372-1.372a.417.417 0 00-.59-.59l-1.372 1.373-1.372-1.372z"
          ></path>
        </svg>
      );
    },
  },
];

function EyeSlashIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_7131_5300"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_7131_5300)">
        <path
          fill="currentColor"
          d="M10.117 5.55c.322.322.558.689.708 1.1.15.411.203.833.158 1.267a.565.565 0 01-.183.425.606.606 0 01-.433.175.579.579 0 01-.425-.175.579.579 0 01-.175-.425 1.624 1.624 0 00-.05-.834A1.72 1.72 0 009.3 6.4a1.891 1.891 0 00-.683-.433c-.267-.1-.55-.123-.85-.067a.566.566 0 01-.425-.183.607.607 0 01-.175-.434c0-.166.058-.308.175-.425a.579.579 0 01.425-.175 2.76 2.76 0 011.25.159c.41.15.777.386 1.1.708zM8 4c-.211 0-.417.008-.617.025s-.4.047-.6.092a.72.72 0 01-.508-.084.683.683 0 01-.308-.4.628.628 0 01.058-.516.575.575 0 01.408-.3c.256-.056.514-.095.775-.117.261-.022.525-.033.792-.033 1.522 0 2.914.4 4.175 1.2A7.863 7.863 0 0115.067 7.1a1.253 1.253 0 01.133.567c0 .1-.008.197-.025.291a1 1 0 01-.092.275c-.2.445-.447.861-.741 1.25-.295.39-.62.745-.975 1.067a.558.558 0 01-.467.15.609.609 0 01-.433-.267.736.736 0 01-.142-.508.685.685 0 01.225-.458c.267-.256.511-.534.733-.834.223-.3.417-.622.584-.966a6.515 6.515 0 00-2.409-2.675A6.363 6.363 0 008 4zm0 8.667a7.312 7.312 0 01-4.083-1.209A8.663 8.663 0 011 8.283a1.052 1.052 0 01-.125-.291 1.272 1.272 0 01-.042-.325c0-.112.011-.217.034-.317.022-.1.06-.2.116-.3.223-.445.48-.87.775-1.275a6.81 6.81 0 011.009-1.108l-1.384-1.4a.648.648 0 01-.175-.475.651.651 0 01.192-.459.632.632 0 01.467-.183c.189 0 .344.061.466.183l11.334 11.334a.652.652 0 01.191.458.62.62 0 01-.191.475.632.632 0 01-.467.183.632.632 0 01-.467-.183L10.4 12.3a7.94 7.94 0 01-2.4.367zM3.7 5.6a7.159 7.159 0 00-.883.95 6.01 6.01 0 00-.684 1.117 6.516 6.516 0 002.409 2.675A6.363 6.363 0 008 11.333c.222 0 .439-.014.65-.041.211-.028.428-.059.65-.092l-.6-.633a3.072 3.072 0 01-.35.075 2.368 2.368 0 01-.35.025 2.893 2.893 0 01-2.125-.875A2.893 2.893 0 015 7.667c0-.123.008-.24.025-.35.017-.112.042-.228.075-.35L3.7 5.6z"
        ></path>
      </g>
    </svg>
  );
}

function OpenInNewIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_7131_7925"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_7131_7925)">
        <path
          fill="currentColor"
          d="M3.333 14c-.366 0-.68-.13-.941-.392A1.284 1.284 0 012 12.667V3.333c0-.366.13-.68.392-.941.26-.261.575-.392.941-.392h4c.19 0 .348.064.475.192A.645.645 0 018 2.667a.645.645 0 01-.192.475.645.645 0 01-.475.191h-4v9.334h9.334v-4c0-.19.064-.348.191-.475A.645.645 0 0113.333 8c.19 0 .348.064.475.192a.645.645 0 01.192.475v4c0 .366-.13.68-.392.941a1.284 1.284 0 01-.941.392H3.333zm9.334-9.733L6.933 10a.632.632 0 01-.466.183A.632.632 0 016 10a.632.632 0 01-.183-.467c0-.189.06-.344.183-.466l5.733-5.734H10a.645.645 0 01-.475-.191.645.645 0 01-.192-.475c0-.19.064-.348.192-.475A.645.645 0 0110 2h3.333c.19 0 .348.064.475.192a.645.645 0 01.192.475V6a.645.645 0 01-.192.475.645.645 0 01-.475.192.645.645 0 01-.475-.192.645.645 0 01-.191-.475V4.267z"
        ></path>
      </g>
    </svg>
  );
}

export function DashboardCard({ className, ...props }) {
  return (
    <div className={cn("border-soft border rounded-5", className)} {...props} />
  );
}

export function DashboardHeader({ asChild = false, className, ...props }) {
  const Comp = asChild ? Slot : "div";
  return (
    <Comp
      className={cn("px-4 py-5 flex items-center justify-between", className)}
      {...props}
    />
  );
}

export function DashboardContent(props) {
  return <div className="px-4" {...props} />;
}

function DashboardBanner() {
  return (
    <div className="relative h-[150px] overflow-hidden bg-surface rounded-5 shadow-2">
      <Image
        fill
        alt="Banner"
        className="object-cover"
        src="https://images.unsplash.com/photo-1622611404296-6d9bca423567?q=80&w=1470&auto=format&fit=crop&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D"
      />
    </div>
  );
}
