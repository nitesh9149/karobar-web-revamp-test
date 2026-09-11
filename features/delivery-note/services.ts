import { authAxios } from "@/lib/axios";

/**
 * Shape accepted by the `/delivery-notes/` endpoints. The invoice form submits
 * a `FormData` (it can carry images), so both representations are allowed.
 */
type DeliveryNotePayload = {
  type: "delivery-note";
  number: string;
  manual_number?: string;
  date: string;
  party?: string;
  note?: string;
  billing_total?: string;
  total_amount: string;
  used_amount?: string;
  balance_amount?: string;
  meta?: Record<string, any>;
  created_on?: string;
  modified_on?: string;
  deleted_items?: string[];
};

type DeliveryNoteRequestBody = FormData | DeliveryNotePayload;

async function createDeliveryNote(formData: DeliveryNoteRequestBody) {
  const response = await authAxios.post("/delivery-notes/", formData);
  return response.data;
}

function updateDeliveryNote(idx: string) {
  return async (formData: DeliveryNoteRequestBody) => {
    const response = await authAxios.patch(`/delivery-notes/${idx}/`, formData);
    return response.data;
  };
}

async function deleteDeliveryNote(idx: string) {
  const response = await authAxios.delete(`/delivery-notes/${idx}/`);
  return response.data;
}

export { createDeliveryNote, updateDeliveryNote, deleteDeliveryNote };
export type { DeliveryNotePayload, DeliveryNoteRequestBody };
