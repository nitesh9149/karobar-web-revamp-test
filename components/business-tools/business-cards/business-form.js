"use client";
import {
  CallIcon,
  LocationIcon,
  MailIcon,
  PersonIcon,
  StoreIcon,
} from "@/components/icons";
import { InputwithIcons } from "@/components/ui/input";
import { BusinessPhotoUpload } from "./business-photo-upload";
import { useEffect, useState } from "react";
import { BodySm } from "@/components/ui/typography";

function BusinessForm({ handleValuePass }) {
  let defaultValues = {
    yourName: "Ram Karki",
    businessName: "Hamro Pasal",
    businessAddress: "Itahari, Morang",
    contactNumber: "+977 9812345678",
    businessEmail: "contact@hamropasal.com",
    businessImage: null,
  };
  const [formValues, setFormValues] = useState(defaultValues);
  const [selectedFile, setSelectedFile] = useState(null);
  function handleValueChange(e) {
    setFormValues((v) => ({ ...v, [e.target.id]: e.target.value }));
  }
  useEffect(() => {
    handleValuePass(formValues);
  }, [formValues]);

  return (
    <form>
      <div className="w-full md:max-w-[400px] flex flex-col gap-y-6">
        <div>
          <BodySm className="text-default font-medium pb-1">Your Name</BodySm>
          <InputwithIcons
            id="yourName"
            startIcon={<PersonIcon />}
            placeholder="Enter your name"
            value={formValues?.yourName}
            onChange={handleValueChange}
          />
        </div>
        <div>
          <BodySm className="text-default font-medium pb-1">
            Business Name
          </BodySm>
          <InputwithIcons
            id="businessName"
            startIcon={<StoreIcon />}
            placeholder="Enter business name"
            value={formValues?.businessName}
            onChange={handleValueChange}
          />
        </div>
        <div>
          <BodySm className="text-default font-medium pb-1">
            Business Address
          </BodySm>
          <InputwithIcons
            id="businessAddress"
            value={formValues?.businessAddress}
            startIcon={<LocationIcon />}
            placeholder="Enter business address"
            onChange={handleValueChange}
          />
        </div>
        <div>
          <BodySm className="text-default font-medium pb-1">
            Your Contact Number
          </BodySm>
          <InputwithIcons
            id="contactNumber"
            value={formValues?.contactNumber}
            onChange={handleValueChange}
            startIcon={<CallIcon />}
            placeholder="Enter your contact number"
            maxLength="15"
          />
        </div>
        <div>
          <BodySm className="text-default font-medium pb-1">
            Business Email
          </BodySm>
          <InputwithIcons
            id="businessEmail"
            value={formValues?.businessEmail}
            onChange={handleValueChange}
            startIcon={<MailIcon />}
            placeholder="Enter business email"
          />
        </div>
        <div>
          <BusinessPhotoUpload
            id="businessImage"
            value={selectedFile}
            onChange={(e) => {
              if (!e.target?.files?.length > 0) return;
              setSelectedFile(e.target.files[0]);
              setFormValues((v) => ({
                ...v,
                businessImage: e.target.files[0],
              }));
            }}
            removeFile={() => {
              setSelectedFile(null);
              setFormValues((v) => ({
                ...v,
                businessImage: null,
              }));
            }}
            type="file"
            accept="image/*"
          />
        </div>
      </div>
    </form>
  );
}

export { BusinessForm };
