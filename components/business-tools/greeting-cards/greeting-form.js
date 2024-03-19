"use client";
import { BusinessPhotoUpload } from "@/components/business-photo-upload";
import { CallIcon, LocationIcon, StoreIcon } from "@/components/icons";
import { InputwithIcons } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

function GreetingForm() {
  return (
    <form>
      <div className="w-full md:max-w-[400px] flex flex-col gap-y-6">
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessName">Business Name</Label>
          <InputwithIcons
            id="businessName"
            name="businessName"
            startIcon={<StoreIcon />}
            placeholder="Enter business name"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessAddress">Business Address</Label>
          <InputwithIcons
            id="businessAddress"
            name="businessAddress"
            startIcon={<LocationIcon />}
            placeholder="Enter business address"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="contactNumber">Your Contact Number</Label>
          <InputwithIcons
            id="contactNumber"
            name="contactNumber"
            startIcon={<CallIcon />}
            placeholder="Enter your contact number"
            maxLength="15"
          />
        </div>
        <div className="flex flex-col gap-1">
          <Label htmlFor="businessImage">Business Logo</Label>
          <BusinessPhotoUpload
            id="businessImage"
            name="businessImage"
            type="file"
            accept="image/*"
          />
        </div>
      </div>
    </form>
  );
}
export { GreetingForm };
