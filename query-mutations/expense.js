import { useBusiness } from "@/context/business";
import {
  createExpense,
  createExpenseCategory,
  deleteExpense,
  deleteExpenseCategory,
  getExpenseCategories,
  getExpenseCategoriesDetail,
  updateExpense,
  updateExpenseCategory,
} from "@/services/expense";
import {
  keepPreviousData,
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

function useExpenseCategories({ params } = {}) {
  const {
    business: { business },
  } = useBusiness();
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["expense-categories", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getExpenseCategories(params),
  });
}
function useExpenseCategoriesDetail(idx) {
  return useQuery({
    queryKey: ["expense-category-detail", idx],
    enabled: idx ? true : false,
    queryFn: getExpenseCategoriesDetail(idx),
  });
}
// mutations
function useCreateExpenseCategory({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: createExpenseCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expense-categories"],
      });
      queryClient.invalidateQueries({
        queryKey: ["expense-category-detail"],
      });
      onSuccess?.(data);
    },

    onError: (error) => {
      onError?.(error);
    },
  });
}

function useUpdateExpenseCategory({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateExpenseCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expense-categories"],
      });
      queryClient.invalidateQueries({
        queryKey: ["expense-category-detail"],
      });
      onSuccess?.(data);
    },

    onError: (error) => {
      onError?.(error);
    },
  });
}
function useDeleteExpenseCategory({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteExpenseCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] });
      onSuccess?.(data);
    },
  });
}
function useCreateExpense({ onSuccess, onError }) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: createExpense,
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transactions"],
      });
      queryClient.invalidateQueries({
        queryKey: ["expense-categories"],
      });
      queryClient.invalidateQueries({
        queryKey: ["expense-category-detail"],
      });
      queryClient.invalidateQueries({
        queryKey: ["detail"],
      });
      queryClient.invalidateQueries({
        queryKey: ["serial", "numbers", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError(errorResponse);
    },
  });
}
function useUpdateExpense(expenseId, { onSuccess, onError } = {}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: updateExpense(expenseId),
    onSuccess(data) {
      queryClient.invalidateQueries({
        queryKey: ["transactions"],
      });
      queryClient.invalidateQueries({
        queryKey: ["expense-categories"],
      });
      queryClient.invalidateQueries({
        queryKey: ["expense-category-detail"],
      });
      queryClient.invalidateQueries({
        queryKey: ["detail"],
      });
      queryClient.invalidateQueries({
        queryKey: ["serial", "numbers", business.idx],
      });
      onSuccess?.(data);
    },
    onError(errorResponse) {
      onError?.(errorResponse);
    },
  });
}
function useDeleteExpense({ onSuccess }) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteExpense,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["expense-categories"] });
      queryClient.invalidateQueries({
        queryKey: ["transactions", "list"],
      });
      queryClient.invalidateQueries({ queryKey: ["expense-category-detail"] });
      onSuccess?.(data);
    },
  });
}
export {
  useExpenseCategories,
  useExpenseCategoriesDetail,
  useCreateExpenseCategory,
  useUpdateExpenseCategory,
  useDeleteExpenseCategory,
  useCreateExpense,
  useUpdateExpense,
  useDeleteExpense,
};
