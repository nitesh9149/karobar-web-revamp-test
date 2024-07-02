"use client";
import { Fragment } from "react";
import { FollowUsSection } from "./follow-us-section";
import { ContactInformationSection } from "./contact-information-section";
import { useContactInfo } from "@/query-mutations/support";

function ContactFollowGroupSection() {
  const { data } = useContactInfo();
  console.log("Data", data);
  return (
    <Fragment>
      {data?.contacts.length > 0 && (
        <ContactInformationSection contacts={data?.contacts} />
      )}
      {data?.about.length > 0 && <FollowUsSection about={data?.about} />}
    </Fragment>
  );
}
export { ContactFollowGroupSection };
