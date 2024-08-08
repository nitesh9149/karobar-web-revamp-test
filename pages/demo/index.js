import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";

export default function DemoPage() {
  const radius = 40;
  const circumeference = 2 * Math.PI * radius;
  return (
    <Page>
      <div>
        <svg
          width="100"
          height="100"
          viewBox="0 0 100 100"
          transform="rotate(-90)"
        >
          <circle
            stroke="orange"
            fill="transparent"
            cx="50"
            cy="50"
            r={radius}
          ></circle>
          <circle
            stroke="pink"
            strokeDasharray={circumeference}
            fill="transparent"
            strokeDashoffset={100}
            cx="50"
            cy="50"
            r={radius}
          ></circle>
          <text
            x="71"
            y="115"
            fill="#6bdba7"
            fontSize="18"
            fontWeight="bold"
            transform="rotate(90 98 98)"
          >
            79%
          </text>
        </svg>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(DemoPage);
