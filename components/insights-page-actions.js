import React from "react";
import { PageActions } from "./ui/page";
import { ButtonRadioGroup, ButtonRadioItem } from "./ui/button-radio-group";

export function InsightsPageActions({ activeIntent }) {
  return (
    <PageActions>
      <ButtonRadioGroup>
        <ButtonRadioItem size="2" intent={activeIntent}>
          Daily
        </ButtonRadioItem>
        <ButtonRadioItem size="2" intent="outline">
          Monthly
        </ButtonRadioItem>
        <ButtonRadioItem size="2" intent="outline">
          Quarterly
        </ButtonRadioItem>
        <ButtonRadioItem size="2" intent="outline">
          Yearly
        </ButtonRadioItem>
      </ButtonRadioGroup>
    </PageActions>
  );
}
