import {
  ExceptionFilter,
  Catch,
  ArgumentsHost,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';
import { LoggerService } from '../../shared/services/logger/logger.service.js';
import { ERROR_CODES } from '../constants/index.js';

interface ErrorResponse {
  message: string;
  code: string;
  errors?: Record<string, string[]>;
  timestamp: string;
  path: string;
}

const FIELD_LABELS: Record<string, string> = {
  propertyId: 'property',
  unitId: 'unit',
  tenantId: 'tenant',
  buildingId: 'building',
  userId: 'user account',
  organizationId: 'organization',
  assignedTo: 'assigned manager',
  email: 'email address',
  password: 'password',
  firstName: 'first name',
  lastName: 'last name',
  phone: 'phone number',
  phoneNumber: 'phone number',
  role: 'user role',
  title: 'title',
  description: 'description',
  priority: 'priority level',
  category: 'maintenance category',
  status: 'status',
  rentAmount: 'rent amount',
  amount: 'amount',
  deposit: 'security deposit',
  startDate: 'start date',
  endDate: 'end date',
  dueDate: 'due date',
  leaseStart: 'lease start date',
  leaseEnd: 'lease end date',
  address: 'address',
  city: 'city',
  state: 'state or province',
  country: 'country',
  zipCode: 'postal code',
  postalCode: 'postal code',
  unitNumber: 'unit number',
  totalUnits: 'total units',
  type: 'type',
  name: 'name',
  slug: 'organization URL identifier',
};

function formatFieldName(field: string): string {
  if (FIELD_LABELS[field]) return FIELD_LABELS[field];
  return field
    .replace(/([A-Z])/g, ' $1')
    .replace(/[_-]/g, ' ')
    .trim()
    .toLowerCase();
}

function humanizeValidationMessage(rawMessage: string): { field: string; message: string } {
  const match = rawMessage.match(/^([a-zA-Z0-9_]+)\s+(.+)$/);
  if (!match) {
    return { field: 'general', message: rawMessage };
  }

  const rawField = match[1];
  const rest = match[2].trim();
  const label = formatFieldName(rawField);

  // MongoDB ObjectId check (e.g. "propertyId must be a mongodb id")
  if (rest.includes('must be a mongodb id') || rest.includes('must be a valid mongodb id')) {
    return {
      field: rawField,
      message: `Please select a valid ${label}.`,
    };
  }

  // Required / empty check
  if (rest.includes('should not be empty') || rest.includes('must not be empty')) {
    return {
      field: rawField,
      message: `Please enter a ${label}.`,
    };
  }

  // Email format check
  if (rest.includes('must be an email')) {
    return {
      field: rawField,
      message: 'Please enter a valid email address.',
    };
  }

  // Min length
  const minLengthMatch = rest.match(/must be longer than or equal to (\d+) characters/i);
  if (minLengthMatch) {
    return {
      field: rawField,
      message: `The ${label} must be at least ${minLengthMatch[1]} characters long.`,
    };
  }

  // Max length
  const maxLengthMatch = rest.match(/must be shorter than or equal to (\d+) characters/i);
  if (maxLengthMatch) {
    return {
      field: rawField,
      message: `The ${label} cannot be longer than ${maxLengthMatch[1]} characters.`,
    };
  }

  // Positive number check
  if (rest.includes('must be a positive number')) {
    return {
      field: rawField,
      message: `Please enter a ${label} greater than zero.`,
    };
  }

  // Number constraint check
  if (
    rest.includes('must be a number conforming to the specified constraints') ||
    rest.includes('must be a number')
  ) {
    return {
      field: rawField,
      message: `Please enter a valid number for ${label}.`,
    };
  }

  // Whole number
  if (rest.includes('must be an integer number')) {
    return {
      field: rawField,
      message: `Please enter a whole number for ${label}.`,
    };
  }

  // Boolean check
  if (rest.includes('must be a boolean value')) {
    return {
      field: rawField,
      message: `Please select yes or no for ${label}.`,
    };
  }

  // Date check
  if (
    rest.includes('must be a valid ISO 8601 date string') ||
    rest.includes('must be a Date instance')
  ) {
    return {
      field: rawField,
      message: `Please choose a valid date for ${label}.`,
    };
  }

  // Allowed options / enum check
  const enumMatch = rest.match(/must be one of the following values:?\s*(.*)/i);
  if (enumMatch) {
    const options = enumMatch[1]
      ? enumMatch[1]
          .split(',')
          .map((o) => o.trim())
          .filter(Boolean)
          .join(', ')
      : '';
    if (options) {
      return {
        field: rawField,
        message: `Please select a valid option for ${label} (${options}).`,
      };
    }
    return {
      field: rawField,
      message: `Please select a valid option for ${label}.`,
    };
  }

  // Password complexity
  if (
    rest.includes('must contain uppercase, lowercase') ||
    rest.includes('special character')
  ) {
    return {
      field: rawField,
      message:
        'Password must contain at least one uppercase letter, one lowercase letter, and one number or special symbol.',
    };
  }

  // String check
  if (rest.includes('must be a string')) {
    return {
      field: rawField,
      message: `Please enter valid text for ${label}.`,
    };
  }

  // Non-whitelisted field
  if (rawMessage.includes('should not exist')) {
    return {
      field: rawField,
      message: `Unrecognized field "${label}". Please check your submission.`,
    };
  }

  // Generic fallback with tech terms stripped
  const cleaned = rest
    .replace(/mongodb id/gi, 'selection')
    .replace(/uuid/gi, 'identifier')
    .replace(/iso 8601/gi, '')
    .replace(/boolean/gi, 'yes or no')
    .replace(/string/gi, 'text')
    .replace(/array/gi, 'list');

  return {
    field: rawField,
    message: `Please check the ${label}: ${cleaned}.`,
  };
}

@Catch()
export class GlobalExceptionFilter implements ExceptionFilter {
  constructor(private readonly logger: LoggerService) {
    this.logger.setContext('ExceptionFilter');
  }

  catch(exception: unknown, host: ArgumentsHost): void {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();

    let status = HttpStatus.INTERNAL_SERVER_ERROR;
    let message = 'Something went wrong on our end. Please try again in a few moments.';
    let code: string = ERROR_CODES.INTERNAL_ERROR;
    let errors: Record<string, string[]> | undefined;

    const errAny = exception as any;

    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const exceptionResponse = exception.getResponse();

      if (typeof exceptionResponse === 'string') {
        message = exceptionResponse;
      } else if (typeof exceptionResponse === 'object' && exceptionResponse !== null) {
        const resp = exceptionResponse as Record<string, unknown>;

        // Handle validation errors from class-validator
        if (Array.isArray(resp.message)) {
          const formatted = this.formatValidationErrors(resp.message as string[]);
          errors = formatted.errors;
          message = formatted.summaryMessage;
          code = ERROR_CODES.VALIDATION_ERROR;
        } else if (typeof resp.message === 'string') {
          message = resp.message;
        } else {
          message = exception.message;
        }
      }

      // Map HTTP status to error codes
      code = this.getErrorCode(status, code);
    } else if (
      errAny &&
      (errAny.code === 11000 ||
        (errAny.name === 'MongoServerError' && errAny.message?.includes('E11000')))
    ) {
      // MongoDB duplicate key error
      status = HttpStatus.CONFLICT;
      code = ERROR_CODES.DUPLICATE_ENTRY;
      const keyPattern = errAny.keyPattern || {};
      const fields = Object.keys(keyPattern);
      if (fields.includes('email') || (errAny.message && errAny.message.includes('email'))) {
        message = 'An account with this email address already exists. Please sign in or use a different email.';
      } else if (fields.includes('slug') || (errAny.message && errAny.message.includes('slug'))) {
        message = 'An organization with this web identifier or name already exists. Please pick a different name.';
      } else {
        const fieldName = fields[0] ? formatFieldName(fields[0]) : 'record';
        message = `A ${fieldName} with this information already exists.`;
      }
    } else if (errAny && (errAny.name === 'CastError' || errAny.name === 'BSONError')) {
      // Mongoose invalid ObjectId / cast failure
      status = HttpStatus.NOT_FOUND;
      code = ERROR_CODES.NOT_FOUND;
      const path = errAny.path ? formatFieldName(errAny.path) : 'item';
      message = `We couldn't find the requested ${path}. The link or ID appears to be invalid.`;
    } else if (exception instanceof Error) {
      this.logger.error(`Unhandled error: ${exception.message}`, exception.stack);
      message = 'Something went wrong on our end. Please try again in a few moments.';
    }

    // Humanize common technical HTTP error messages
    if (status === HttpStatus.UNAUTHORIZED) {
      if (
        message === 'Unauthorized' ||
        message === 'User not found or inactive' ||
        message.toLowerCase().includes('jwt') ||
        message.toLowerCase().includes('token')
      ) {
        message = 'Your session has expired or you are not signed in. Please log in again to continue.';
      } else if (message === 'Invalid email or password') {
        message = 'Incorrect email or password. Please verify your details and try again.';
      }
    } else if (status === HttpStatus.FORBIDDEN) {
      if (message === 'Forbidden resource' || message === 'Forbidden') {
        message = 'You do not have permission to perform this action.';
      }
    } else if (status === HttpStatus.NOT_FOUND) {
      if (message.startsWith('Cannot GET') || message.startsWith('Cannot POST')) {
        message = 'The requested page or feature could not be found.';
      }
    } else if (status === HttpStatus.TOO_MANY_REQUESTS) {
      message = "You're sending requests a bit too fast. Please pause for a few seconds and try again.";
    }

    const errorResponse: ErrorResponse = {
      message,
      code,
      timestamp: new Date().toISOString(),
      path: request.url,
    };

    if (errors) {
      errorResponse.errors = errors;
    }

    // Log the error
    if (status >= 500) {
      this.logger.error(
        `${request.method} ${request.url} - ${status} - ${message}`,
        exception instanceof Error ? exception.stack : undefined,
      );
    } else {
      this.logger.warn(
        `${request.method} ${request.url} - ${status} - ${message}`,
      );
    }

    response.status(status).json(errorResponse);
  }

  private getErrorCode(status: number, defaultCode: string): string {
    const statusCodeMap: Record<number, string> = {
      400: ERROR_CODES.VALIDATION_ERROR,
      401: ERROR_CODES.UNAUTHORIZED,
      403: ERROR_CODES.FORBIDDEN,
      404: ERROR_CODES.NOT_FOUND,
      409: ERROR_CODES.DUPLICATE_ENTRY,
    };

    return statusCodeMap[status] || defaultCode;
  }

  private formatValidationErrors(messages: string[]): {
    errors: Record<string, string[]>;
    summaryMessage: string;
  } {
    const errors: Record<string, string[]> = {};
    const friendlyList: string[] = [];

    messages.forEach((rawMessage) => {
      const { field, message } = humanizeValidationMessage(rawMessage);
      if (!errors[field]) {
        errors[field] = [];
      }
      errors[field].push(message);
      if (!friendlyList.includes(message)) {
        friendlyList.push(message);
      }
    });

    let summaryMessage = 'Please check the required information and try again.';
    if (friendlyList.length === 1) {
      summaryMessage = friendlyList[0];
    } else if (friendlyList.length === 2) {
      summaryMessage = `${friendlyList[0]} ${friendlyList[1]}`;
    } else if (friendlyList.length > 2) {
      summaryMessage = `${friendlyList[0]} (and ${friendlyList.length - 1} other required fields need attention)`;
    }

    return { errors, summaryMessage };
  }
}

