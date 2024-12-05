import { CardBody } from "@/components/ui/card";
import { BodyMd, HeadingMd } from "@/components/ui/typography";

function SubscriptionProcessingCard() {
  return (
    <CardBody className="flex-row gap-6 items-center">
      <span className="animate-spin w-fit">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="42"
          height="42"
          fill="none"
          viewBox="0 0 42 42"
        >
          <path
            fill="#65636D"
            fillRule="evenodd"
            d="M16.781 1.048a1.5 1.5 0 01-.971 1.878 18.336 18.336 0 00-7.951 5.069 18.505 18.505 0 00-4.408 8.37 18.58 18.58 0 00.295 9.466 18.487 18.487 0 004.92 8.075 18.318 18.318 0 008.25 4.558c3.098.772 6.342.717 9.412-.158 3.07-.875 5.86-2.54 8.095-4.832a18.496 18.496 0 004.65-8.236 1.487 1.487 0 011.817-1.067c.795.21 1.27 1.03 1.06 1.83a21.494 21.494 0 01-5.403 9.57 21.299 21.299 0 01-9.408 5.616 21.196 21.196 0 01-10.937.184 21.288 21.288 0 01-9.59-5.297A21.485 21.485 0 01.896 26.69a21.593 21.593 0 01-.343-11.003 21.506 21.506 0 015.123-9.726A21.31 21.31 0 0114.915.07c.784-.249 1.62.189 1.866.978z"
            clipRule="evenodd"
          ></path>
        </svg>
      </span>
      <div>
        <HeadingMd>Your subscription is being processed</HeadingMd>
        <BodyMd>Please wait for a moment while we verify the payment.</BodyMd>
      </div>
    </CardBody>
  );
}

export { SubscriptionProcessingCard };
