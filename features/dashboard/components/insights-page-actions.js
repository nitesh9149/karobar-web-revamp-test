import React from "react";
import { PageActions } from "@/components/ui/page";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { useTranslation } from "next-i18next";

const INSIGHT_DURATIONS = {
  daily: "daily",
  weekly: "weekly",
  monthly: "monthly",
  quarterly: "quarterly",
  // yearly: "yearly",
};

// It maps duration with title translation key
const DURATION_TITLE_MAPPING = {
  [INSIGHT_DURATIONS.daily]: "today",
  [INSIGHT_DURATIONS.monthly]: "thisMonth",
  [INSIGHT_DURATIONS.quarterly]: "thisQuarter",
  [INSIGHT_DURATIONS.weekly]: "thisWeek",
  // [INSIGHT_DURATIONS.yearly]: "This Year",
};

const durations = [
  {
    label: "daily",
    value: INSIGHT_DURATIONS.daily,
  },

  {
    label: "weekly",
    value: INSIGHT_DURATIONS.weekly,
  },

  {
    label: "monthly",
    value: INSIGHT_DURATIONS.monthly,
  },

  // {
  //   label: "Quarterly",
  //   value: INSIGHT_DURATIONS.quarterly,
  // },

  // {
  //   label: "Yearly",
  //   value: INSIGHT_DURATIONS.yearly,
  // },
];

function InsightsPageActions({ value, onValueChange, activeIntent }) {
  const { t } = useTranslation();
  return (
    <PageActions>
      <ButtonRadioGroup value={value} onValueChange={onValueChange}>
        {durations.map((duration) => (
          <ButtonRadioItem
            size="2"
            key={duration.value}
            value={duration.value}
            intent={duration.value === value ? activeIntent : "outline"}
          >
            {t(duration.label)}
          </ButtonRadioItem>
        ))}
      </ButtonRadioGroup>
    </PageActions>
  );
}

export { INSIGHT_DURATIONS, DURATION_TITLE_MAPPING, InsightsPageActions };
