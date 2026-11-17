import { authAxios } from "@/lib/axios";

/**
 * The invoice form submits a `FormData` (it can carry images). Converting an
 * order into a sale patches the order itself with `type: "sale"`.
 */
type SalesOrderRequestBody = FormData;

async function createSalesOrder(formData: SalesOrderRequestBody) {
  const response = await authAxios.post("/sales-order-v2/", formData);
  return response.data;
}

function updateSalesOrder(idx: string) {
  return async (formData: SalesOrderRequestBody) => {
    const response = await authAxios.patch(`/sales-order-v2/${idx}/`, formData);
    return response.data;
  };
}

async function deleteSalesOrder(idx: string) {
  const response = await authAxios.delete(`/sales-order-v2/${idx}/`);
  return response.data;
}

export { createSalesOrder, updateSalesOrder, deleteSalesOrder };
export type { SalesOrderRequestBody };
