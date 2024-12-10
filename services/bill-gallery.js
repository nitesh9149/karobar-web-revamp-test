import { authAxios } from "@/lib/axios";

function getBillGallery(params) {
  return async ({ pageParam }) => {
    const response = await authAxios.get("/core/bill-galleries/", {
      params: { page: pageParam, ...params },
    });
    return response.data;
  };
}

function getBillGalleryDetail(idx) {
  return async () => {
    const response = await authAxios.get(`/core/bill-galleries/${idx}/`);
    return response.data;
  };
}
export { getBillGallery, getBillGalleryDetail };
