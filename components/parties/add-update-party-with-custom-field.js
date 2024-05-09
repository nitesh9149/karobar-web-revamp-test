import { useForm } from "react-hook-form";
import { Dialog, DialogContentBordered } from "../ui/dialog";
import { AddEditPartyForm, AddPartyForm } from "./add-update-party-form";
import { CustomFieldDialogContent, CustomFieldForm } from "./custom-field-form";
import { Fragment, useState } from "react";
import { ChevronLeft } from "../icons";
import { IconButton } from "../ui/icon-button";
import { usePartyDetail } from "@/query-mutations/parties";
import { useRouter } from "next/router";

function AddEditPartyFlowWithCustomField({
  mode,
  isPartyModalOpen,
  setPartyModelOpen,
}) {
  const router = useRouter();
  const partyId = router.query.id;
  const [isCustomFieldModalOpen, setCustomFieldModalOpen] = useState(false);

  const { data: partyDetail } = usePartyDetail(partyId, {
    enabled: mode === "edit",
  });

  const customFields = partyDetail?.meta?.custom_fields;
  console.log({ customFields, partyDetail });

  const openCustomFieldModal = () => {
    setPartyModelOpen(false);
    setCustomFieldModalOpen(true);
  };

  const closeCustomFieldModal = () => {
    setPartyModelOpen(true);
    setCustomFieldModalOpen(false);
  };

  const form = useForm({
    defaultValues: {
      fullName: partyDetail?.name || "",
      phoneNumber: partyDetail?.phone_number || "",
      partyType: partyDetail?.party_type ?? "customer",
      paymentType: +partyDetail?.opening_balance > 0 ? "toRecieve" : "toGive",
      partyAddress: partyDetail?.meta?.partyAddress ?? "",
      partyEmail: partyDetail?.meta?.partyEmail ?? "",
      asOfDate: partyDetail?.opening_date
        ? new Date(partyDetail?.opening_date)
        : "",
      openingBalance: partyDetail?.opening_balance
        ? partyDetail.opening_balance < 0
          ? +partyDetail.opening_balance.toString().slice(1)
          : +partyDetail.opening_balance
        : 0,
      ...(mode === "edit"
        ? customFields?.reduce((acc, curr) => {
            acc[curr.field_name] = curr.field_value;
            return acc;
          }, {})
        : {}),
    },
  });

  const onSuccessfullPartyCreate = () => setPartyModelOpen(false);

  return (
    <Fragment>
      <Dialog open={isPartyModalOpen} onOpenChange={setPartyModelOpen}>
        <DialogContentBordered className="max-w-[850px]" title="Add New Party">
          <AddEditPartyForm
            form={form}
            mode={mode}
            openCustomFieldModal={openCustomFieldModal}
            onSuccessfullPartyCreate={onSuccessfullPartyCreate}
          />
        </DialogContentBordered>
      </Dialog>

      <Dialog
        open={isCustomFieldModalOpen}
        onOpenChange={
          isCustomFieldModalOpen ? closeCustomFieldModal : openCustomFieldModal
        }
      >
        <CustomFieldDialogContent
          title="Add Custom Field"
          leadingNode={
            <IconButton
              intent="ghost"
              label="Back to Add Parties"
              onClick={closeCustomFieldModal}
            >
              <ChevronLeft />
            </IconButton>
          }
        >
          <CustomFieldForm
            openCustomFieldModal={openCustomFieldModal}
            closeCustomFieldModal={closeCustomFieldModal}
          />
        </CustomFieldDialogContent>
      </Dialog>
    </Fragment>
  );
}

export { AddEditPartyFlowWithCustomField };
