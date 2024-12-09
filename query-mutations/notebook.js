import {
  createNotebook,
  deleteNotebook,
  getNotebook,
  getNotebookDetail,
  updateNotebook,
} from "@/services/notebook";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function useInfiniteNotebook(params = {}) {
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["notebook", "list", "infinite", params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getNotebook(params),
  });
}

function useNotebookDetail(idx) {
  return useQuery({
    queryKey: ["notebook", "detail", idx],
    queryFn: getNotebookDetail(idx),
  });
}

function useCreateOrUpdateNoteBook({ idx, onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: idx ? updateNotebook(idx) : createNotebook,
    onSuccess: (data) => {
      onSuccess?.(data);
      queryClient.invalidateQueries({
        queryKey: ["notebook", "list", "infinite"],
      });
      queryClient.invalidateQueries({
        queryKey: ["notebook", "detail"],
      });
    },
    onError: (error) => {
      onError?.(error);
    },
  });
}

function useDeleteNotebook({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteNotebook,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["notebook", "list", "infinite"],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}
export {
  useInfiniteNotebook,
  useCreateOrUpdateNoteBook,
  useNotebookDetail,
  useDeleteNotebook,
};
