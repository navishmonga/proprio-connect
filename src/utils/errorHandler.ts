import { toast } from "sonner";
// Using global App.ApiError type - no import needed
type ApiError = App.ApiError;

export const handleApiError = (error: unknown): void => {
  if (typeof error === "object" && error !== null) {
    const apiError = error as ApiError;
    
    if ("data" in error && typeof error.data === "object" && error.data !== null) {
      const errorData = error.data as ApiError;
      const message = errorData.message || "An error occurred";
      const errors = errorData.errors;

      if (errors && Object.keys(errors).length > 0) {
        // Display validation errors
        Object.values(errors).forEach((errorMessages) => {
          errorMessages.forEach((msg) => toast.error(msg));
        });
      } else {
        toast.error(message);
      }
    } else if (apiError.message) {
      toast.error(apiError.message);
    } else {
      toast.error("An unexpected error occurred");
    }
  } else {
    toast.error("An unexpected error occurred");
  }
};

export const getErrorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null) {
    if ("data" in error && typeof error.data === "object" && error.data !== null) {
      const errorData = error.data as ApiError;
      return errorData.message || "An error occurred";
    }
    const apiError = error as ApiError;
    return apiError.message || "An error occurred";
  }
  return "An unexpected error occurred";
};

