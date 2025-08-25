import { PROFILE_TYPES } from "@/data/constants";
import {
  ButtonRadioGroup,
  ButtonRadioIndicator,
  ButtonRadioItem,
} from "./ui/button-radio-group";
import { BodyMd, BodySm } from "./ui/typography";
import { useTranslation } from "@/lib/next-i18next";

function ProfileTypeRadioGroup({ value, onValueChange }) {
  const profileTypes = useProfileTypes();
  return (
    <ButtonRadioGroup
      value={value}
      className="flex-col gap-4"
      onValueChange={onValueChange}
    >
      {profileTypes.map(({ title, description, id, type, Icon }) => (
        <ButtonRadioItem
          key={id}
          value={type}
          className="p-4 rounded-5 justify-start gap-x-4"
          intent={type === value ? "primaryAccentBordered" : "outline"}
        >
          <div className="flex flex-grow items-center gap-x-3">
            <div className="flex-shrink-0 flex items-center justify-center size-14 rounded-full bg-fill-primary text-icon-primary-on-bg-fill">
              <Icon />
            </div>
            <div className="text-left space-y-1">
              <BodyMd className="font-medium">{title}</BodyMd>
              <BodySm>{description}</BodySm>
            </div>
          </div>
          <span className="flex-shrink-0 size-4 rounded-full border border-hover">
            <ButtonRadioIndicator />
          </span>
        </ButtonRadioItem>
      ))}
    </ButtonRadioGroup>
  );
}

function useProfileTypes() {
  const { t } = useTranslation();

  return [
    {
      id: 1,
      type: PROFILE_TYPES.BUSINESS,
      title: t("businessManagement"),
      description: t("manageYourBusinessAccountAndInventoryEasily"),

      Icon() {
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="36"
            height="36"
            fill="none"
            viewBox="0 0 36 36"
          >
            <mask
              id="mask0_7236_9378"
              style={{ maskType: "alpha" }}
              width="36"
              height="36"
              x="0"
              y="0"
              maskUnits="userSpaceOnUse"
            >
              <path fill="#D9D9D9" d="M0 0H36V36H0z"></path>
            </mask>
            <g mask="url(#mask0_7236_9378)">
              <path
                fill="currentColor"
                d="M7.5 6h21c.425 0 .781.144 1.069.431.287.288.43.644.43 1.069 0 .425-.143.781-.43 1.069a1.451 1.451 0 01-1.07.431h-21c-.424 0-.78-.144-1.068-.431A1.451 1.451 0 016 7.5c0-.425.144-.781.431-1.069A1.451 1.451 0 017.5 6zm0 24c-.425 0-.781-.144-1.069-.431A1.452 1.452 0 016 28.5V21h-.263a1.44 1.44 0 01-1.162-.544c-.3-.362-.4-.781-.3-1.256l1.5-7.5c.075-.35.25-.637.525-.862a1.44 1.44 0 01.937-.338h21.525c.35 0 .663.113.938.338.275.225.45.512.525.862l1.5 7.5c.1.475 0 .894-.3 1.256a1.44 1.44 0 01-1.163.544H30v7.5c0 .425-.144.781-.431 1.069a1.451 1.451 0 01-1.07.431c-.424 0-.78-.144-1.068-.431A1.452 1.452 0 0127 28.5V21h-6v7.5c0 .425-.144.781-.431 1.069a1.451 1.451 0 01-1.07.431h-12zM9 27h9v-6H9v6z"
              ></path>
            </g>
          </svg>
        );
      },
    },
    {
      id: 2,
      title: t("personalFinance"),
      type: PROFILE_TYPES.PERSONAL,
      description: t("trackYourExpensesAndMaintainCredits"),
      Icon() {
        return (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="36"
            height="36"
            fill="none"
            viewBox="0 0 36 36"
          >
            <path
              fill="currentColor"
              d="M18 17.962c-1.65 0-3-.525-4.05-1.575-1.05-1.05-1.575-2.4-1.575-4.05s.525-3 1.575-4.05C15 7.237 16.35 6.712 18 6.712s3 .525 4.05 1.575c1.05 1.05 1.575 2.4 1.575 4.05s-.525 3-1.575 4.05c-1.05 1.05-2.4 1.575-4.05 1.575zM8.25 30a2.17 2.17 0 01-1.594-.656A2.17 2.17 0 016 27.75v-1.275c0-.95.237-1.763.713-2.438A4.574 4.574 0 018.55 22.5c1.675-.75 3.281-1.313 4.819-1.688A19.479 19.479 0 0118 20.25c1.55 0 3.087.194 4.613.581 1.524.388 3.125.944 4.8 1.669.774.35 1.4.862 1.875 1.537.474.675.712 1.488.712 2.438v1.275a2.17 2.17 0 01-.656 1.594A2.17 2.17 0 0127.75 30H8.25z"
            ></path>
          </svg>
        );
      },
    },
  ];
}

export { ProfileTypeRadioGroup };
