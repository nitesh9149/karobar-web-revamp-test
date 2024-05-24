import { useBusiness } from "@/context/business";
import {
  createExpense,
  createExpenseCategory,
  deleteExpense,
  deleteExpenseCategory,
  getExpenseCategoriesDetail,
  getIncomeExpenseCategories,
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

function useIncomeExpenseCategories({ params } = {}) {
  const {
    business: { business },
  } = useBusiness();
  params.type = "expense";
  return useInfiniteQuery({
    initialPageParam: 1,
    queryKey: ["expense-categories", "list", business.idx, params],
    getNextPageParam(lastPage, allPages) {
      return lastPage.next ? allPages.length + 1 : undefined;
    },
    placeholderData: keepPreviousData,
    queryFn: getIncomeExpenseCategories(params),
  });
}
function useExpenseCategoriesDetail(idx) {
  const {
    business: { business },
  } = useBusiness();
  return useQuery({
    queryKey: ["expense-category-detail", business.idx, idx],
    enabled: idx ? true : false,
    queryFn: getExpenseCategoriesDetail(idx),
  });
}
// mutations
function useCreateOrUpdateExpenseCategory({
  mode = "add",
  onSuccess,
  onError,
}) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: mode === "edit" ? updateExpenseCategory : createExpenseCategory,
    onSuccess: (data) => {
      queryClient.invalidateQueries({
        queryKey: ["expense-categories"],
      });
      mode === "edit" &&
        queryClient.invalidateQueries({
          queryKey: ["expense-category-detail", business.idx, data.idx],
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
function useCreateOrUpdateExpense(
  expenseId,
  { mode = "Add", onSuccess, onError }
) {
  const queryClient = useQueryClient();
  const {
    business: { business },
  } = useBusiness();
  return useMutation({
    mutationFn: mode === "Edit" ? updateExpense(expenseId) : createExpense,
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
// function useUpdateExpense(expenseId, { onSuccess, onError } = {}) {
//   const queryClient = useQueryClient();
//   const {
//     business: { business },
//   } = useBusiness();
//   return useMutation({
//     mutationFn: updateExpense(expenseId),
//     onSuccess(data) {
//       queryClient.invalidateQueries({
//         queryKey: ["transactions"],
//       });
//       queryClient.invalidateQueries({
//         queryKey: ["expense-categories"],
//       });
//       queryClient.invalidateQueries({
//         queryKey: ["expense-category-detail"],
//       });
//       queryClient.invalidateQueries({
//         queryKey: ["detail"],
//       });
//       queryClient.invalidateQueries({
//         queryKey: ["serial", "numbers", business.idx],
//       });
//       onSuccess?.(data);
//     },
//     onError(errorResponse) {
//       onError?.(errorResponse);
//     },
//   });
// }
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
  useIncomeExpenseCategories,
  useExpenseCategoriesDetail,
  useCreateOrUpdateExpenseCategory,
  useDeleteExpenseCategory,
  useCreateOrUpdateExpense,
  useDeleteExpense,
};
