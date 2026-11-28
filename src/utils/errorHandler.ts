import { toast } from "sonner";

// Using global App.ApiError type - no import needed
type ApiError = App.ApiError;

export function humanizeErrorMessage(rawMsg: string | undefined | null): string {
  if (!rawMsg || typeof rawMsg !== 'string') {
    return 'Something went wrong. Please try again.';
  }

  let msg = rawMsg.trim();

  // Network & server connection issues
  if (
    msg.includes('Failed to fetch') ||
    msg.includes('NetworkError') ||
    msg.includes('Network request failed')
  ) {
    return 'Unable to reach the server. Please check your internet connection and try again.';
  }

  // MongoDB ObjectId class-validator messages
  if (/must be a mongodb id/i.test(msg)) {
    return msg
      .replace(/propertyId must be a mongodb id/gi, 'Please select a valid property')
      .replace(/unitId must be a mongodb id/gi, 'Please select a valid unit')
      .replace(/tenantId must be a mongodb id/gi, 'Please select a valid tenant')
      .replace(/buildingId must be a mongodb id/gi, 'Please select a valid building')
      .replace(/(\w+Id|\w+)\s+must be a mongodb id/gi, 'Please make a valid selection');
  }

  // MongoDB duplicate key
  if (msg.includes('E11000') || msg.toLowerCase().includes('duplicate key')) {
    if (msg.includes('email')) {
      return 'An account with this email address already exists. Please sign in instead.';
    }
    return 'A record with this information already exists.';
  }

  // Mongoose CastError
  if (msg.includes('Cast to ObjectId failed') || msg.includes('BSONError')) {
    return 'We could not find the requested item. The link appears to be invalid.';
  }

  // Raw JS crashes
  if (
    msg.includes('Cannot read properties') ||
    msg.includes('is not defined') ||
    msg.includes('undefined is not')
  ) {
    return 'Something unexpected happened. Please refresh the page and try again.';
  }

  // Generic internal server error
  if (
    msg.toLowerCase() === 'an internal server error occurred' ||
    msg.toLowerCase() === 'internal server error'
  ) {
    return 'Something went wrong on our end. Please try again in a few moments.';
  }

  // Auth / JWT issues
  if (
    msg.toLowerCase() === 'unauthorized' ||
    msg.toLowerCase().includes('jwt expired') ||
    msg.toLowerCase().includes('invalid token')
  ) {
    return 'Your session has expired. Please sign in again to continue.';
  }

  if (msg.toLowerCase() === 'forbidden resource' || msg.toLowerCase() === 'forbidden') {
    return 'You do not have permission to perform this action.';
  }

  if (msg.toLowerCase() === 'validation failed') {
    return 'Please check the form and fill in the required fields.';
  }

  if (
    msg.toLowerCase() === 'throttlerexception: too many requests' ||
    msg.toLowerCase() === 'too many requests'
  ) {
    return "You're doing that a bit too fast. Please pause for a moment and try again.";
  }

  return msg;
}

export const handleApiError = (error: unknown): void => {
  if (typeof error === "object" && error !== null) {
    const apiError = error as any;

    if ("data" in error && typeof error.data === "object" && error.data !== null) {
      const errorData = error.data;
      const message = errorData.message || "An error occurred";
      const errors = errorData.errors;

      if (errors && Object.keys(errors).length > 0) {
        // Collect friendly error messages and show a clean toast
        const messages: string[] = [];
        Object.values(errors).forEach((val: any) => {
          if (Array.isArray(val)) messages.push(...val);
          else if (typeof val === 'string') messages.push(val);
        });
        const combined = messages.slice(0, 2).map((m) => humanizeErrorMessage(m)).join(" ");
        toast.error(combined || humanizeErrorMessage(message));
      } else {
        toast.error(humanizeErrorMessage(message));
      }
    } else if (apiError.message) {
      toast.error(humanizeErrorMessage(apiError.message));
    } else {
      toast.error("Something went wrong. Please try again.");
    }
  } else {
    toast.error("Something went wrong. Please try again.");
  }
};

export const getErrorMessage = (error: unknown): string => {
  if (typeof error === "object" && error !== null) {
    if ("data" in error && typeof error.data === "object" && error.data !== null) {
      const errorData = error.data as any;
      return humanizeErrorMessage(errorData.message || "An error occurred");
    }
    const apiError = error as any;
    return humanizeErrorMessage(apiError.message || "An error occurred");
  }
  return "Something went wrong. Please try again.";
};


