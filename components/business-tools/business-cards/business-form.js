import { BusinessPhotoUpload } from "@/components/business-photo-upload";
import {
  CallIcon,
  LocationIcon,
  MailIcon,
  PersonIcon,
  StoreIcon,
} from "@/components/icons";
import { InputwithIcons } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/context/auth";
import { useBusinessDetail } from "@/query-mutations/business";
import { useEffect } from "react";

function BusinessForm({
  handleValueChange,
  formValues,
  setFormValues,
  removeFile,
}) {
  const { user } = useAuth();
  const { data: businessData } = useBusinessDetail();
  useEffect(() => {
    if (businessData) {
      setFormValues({
        yourName: user.fullName,
        businessName: businessData?.name,
        businessAddress: businessData?.address,
        contactNumber: businessData?.phone_number,
        businessEmail: businessData?.email,
        businessImage: businessData?.photo,
      });
    }
  }, [businessData, user]);

  let { businessImage } = formValues;
  return (
    <form>
      <div className="w-full md:max-w-[400px] 2xl:w-[400px] flex flex-col gap-y-6">
        <div className="flex flex-col gap-1">
          <Label htmlFor="yourName">Your Name</Label>
          <InputwithIcons
            id="yourName"
            name="yourName"
            startIcon={<PersonIcon />}
            placeholder="Enter your name"
            value={formValues?.yourName}
            onChange={handleValueChange}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessName">Business Name</Label>
          <InputwithIcons
            id="businessName"
            name="businessName"
            startIcon={<StoreIcon />}
            placeholder="Enter business name"
            value={formValues?.businessName}
            onChange={handleValueChange}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessAddress">Business Address</Label>
          <InputwithIcons
            id="businessAddress"
            name="businessAddress"
            value={formValues?.businessAddress}
            startIcon={<LocationIcon />}
            placeholder="Enter business address"
            onChange={handleValueChange}
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="contactNumber">Your Contact Number</Label>
          <InputwithIcons
            id="contactNumber"
            name="contactNumber"
            value={formValues?.contactNumber}
            onChange={handleValueChange}
            startIcon={<CallIcon />}
            placeholder="Enter your contact number"
            maxLength="15"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessEmail">Business Email</Label>
          <InputwithIcons
            id="businessEmail"
            name="businessEmail"
            value={formValues?.businessEmail}
            onChange={handleValueChange}
            startIcon={<MailIcon />}
            placeholder="Enter business email"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessImage">Business Logo</Label>
          <BusinessPhotoUpload
            id="businessImage"
            name="businessImage"
            value={businessImage}
            onChange={handleValueChange}
            removeFile={removeFile}
            type="file"
            accept="image/*"
          />
        </div>
      </div>
    </form>
  );
}

export { BusinessForm };
