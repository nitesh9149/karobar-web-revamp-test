"use client";
import { Fragment } from "react";
import { FollowUsSection } from "./follow-us-section";
import { ContactInformationSection } from "./contact-information-section";
import { useContactInfo } from "@/features/support/queries-mutations";

function ContactFollowGroupSection() {
  const { data } = useContactInfo();
  return (
    <Fragment>
      {data?.contacts?.length > 0 && (
        <ContactInformationSection contacts={data?.contacts} />
      )}
      {data?.about?.length > 0 && <FollowUsSection about={data?.about} />}
    </Fragment>
  );
}
export { ContactFollowGroupSection };
