import React from "react";
import { PageActions } from "@/components/ui/page";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";

const INSIGHT_DURATIONS = {
  daily: "daily",
  weekly: "weekly",
  monthly: "monthly",
  quarterly: "quarterly",
  // yearly: "yearly",
};

const DURATION_TITLE_MAPPING = {
  [INSIGHT_DURATIONS.daily]: "Today",
  [INSIGHT_DURATIONS.monthly]: "This Month",
  [INSIGHT_DURATIONS.quarterly]: "This Quarter",
  [INSIGHT_DURATIONS.weekly]: "This Week",
  // [INSIGHT_DURATIONS.yearly]: "This Year",
};

const durations = [
  {
    label: "Daily",
    value: INSIGHT_DURATIONS.daily,
  },

  {
    label: "Weekly",
    value: INSIGHT_DURATIONS.weekly,
  },

  {
    label: "Monthly",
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
            {duration.label}
          </ButtonRadioItem>
        ))}
      </ButtonRadioGroup>
    </PageActions>
  );
}

export { INSIGHT_DURATIONS, DURATION_TITLE_MAPPING, InsightsPageActions };
