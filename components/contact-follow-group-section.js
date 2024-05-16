"use client"
import { Fragment } from "react";
import { FollowUsSection } from "./follow-us-section";
import { ContactInformationSection } from "./contact-information-section";
import { useQuery } from "@tanstack/react-query";
import { axios } from "@/lib/axios";

function ContactFollowGroupSection() {
  const { data } = useQuery({
    queryKey: ["contact-info"],
    queryFn: async function () {
      const response = await axios.get("/support/contact-info/?country=np");
      return response.data;
    },
  });
  return (
    <Fragment>
      <ContactInformationSection contacts={data?.contacts} />
      <FollowUsSection about={data?.about} />
    </Fragment>
  );
}
export { ContactFollowGroupSection };
