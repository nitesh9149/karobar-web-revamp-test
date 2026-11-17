import { authAxios } from "@/lib/axios";

/**
 * The invoice form submits a `FormData` (it can carry images). Converting an
 * order into a purchase patches the order itself with `type: "purchase"`.
 */
type PurchaseOrderRequestBody = FormData;

async function createPurchaseOrder(formData: PurchaseOrderRequestBody) {
  const response = await authAxios.post("/purchase-order-v2/", formData);
  return response.data;
}

function updatePurchaseOrder(idx: string) {
  return async (formData: PurchaseOrderRequestBody) => {
    const response = await authAxios.patch(
      `/purchase-order-v2/${idx}/`,
      formData,
    );
    return response.data;
  };
}

async function deletePurchaseOrder(idx: string) {
  const response = await authAxios.delete(`/purchase-order-v2/${idx}/`);
  return response.data;
}

export { createPurchaseOrder, updatePurchaseOrder, deletePurchaseOrder };
export type { PurchaseOrderRequestBody };
