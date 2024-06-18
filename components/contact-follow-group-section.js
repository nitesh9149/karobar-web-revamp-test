"use client";
import { Fragment } from "react";
import { FollowUsSection } from "./follow-us-section";
import { ContactInformationSection } from "./contact-information-section";
import { useContactInfo } from "@/query-mutations/support";

function ContactFollowGroupSection() {
  const { data } = useContactInfo();
  return (
    <Fragment>
      <ContactInformationSection contacts={data?.contacts} />
      <FollowUsSection about={data?.about} />
    </Fragment>
  );
}
export { ContactFollowGroupSection };
