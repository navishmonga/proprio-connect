import { humanizeErrorMessage } from '@/utils/errorHandler';

const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:3000/api/v1';

export function sanitizePayload(data: any): any {
  if (data === null || data === undefined) return data;
  if (typeof data === 'string') {
    if (data === '[object Object]') return undefined;
    return data;
  }
  if (Array.isArray(data)) {
    return data.map(sanitizePayload).filter((v) => v !== undefined);
  }
  if (typeof data === 'object') {
    const cleaned: Record<string, any> = {};
    for (const [key, val] of Object.entries(data)) {
      if (val === '[object Object]') {
        continue;
      }
      // If a relation ID field is passed as a populated object (e.g. { id: '...', ... } or { _id: '...' })
      if (
        (key.endsWith('Id') || key === 'property' || key === 'unit' || key === 'tenant') &&
        val &&
        typeof val === 'object' &&
        !Array.isArray(val)
      ) {
        cleaned[key] = (val as any).id || (val as any)._id || undefined;
      } else {
        const sanitizedVal = sanitizePayload(val);
        if (sanitizedVal !== undefined) {
          cleaned[key] = sanitizedVal;
        }
      }
    }
    return cleaned;
  }
  return data;
}

export function buildQueryString(params?: Record<string, any>): string {
  if (!params) return '';
  const cleanParams: Record<string, string> = {};
  for (const [key, val] of Object.entries(params)) {
    if (val === null || val === undefined || val === '' || val === '[object Object]') {
      continue;
    }
    if (typeof val === 'object') {
      const id = (val as any).id || (val as any)._id;
      if (id && id !== '[object Object]') cleanParams[key] = String(id);
    } else {
      cleanParams[key] = String(val);
    }
  }
  const qs = new URLSearchParams(cleanParams).toString();
  return qs ? '?' + qs : '';
}

export async function apiRequest<T = any>(
  endpoint: string,
  options: RequestInit = {},
): Promise<T> {
  const token = localStorage.getItem('auth_token');
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...(options.headers as Record<string, string>),
  };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let body = options.body;
  if (body && typeof body === 'string') {
    try {
      const parsed = JSON.parse(body);
      const sanitized = sanitizePayload(parsed);
      body = JSON.stringify(sanitized);
    } catch {
      // not a JSON string
    }
  }

  const url = endpoint.startsWith('http') ? endpoint : `${API_BASE_URL}${endpoint}`;

  const res = await fetch(url, {
    ...options,
    headers,
    body,
  });

  const data = await res.json().catch(() => null);

  if (!res.ok) {
    let rawError = '';

    // Check if errors object exists (e.g. { errors: { propertyId: ["..."] } })
    if (data?.errors && typeof data.errors === 'object') {
      const fieldErrors: string[] = [];
      Object.values(data.errors).forEach((val: any) => {
        if (Array.isArray(val)) fieldErrors.push(...val);
        else if (typeof val === 'string') fieldErrors.push(val);
      });
      if (fieldErrors.length > 0) {
        rawError = fieldErrors.slice(0, 2).join(' ');
      }
    }

    if (!rawError) {
      if (
        typeof data?.message === 'string' &&
        data.message.trim() &&
        data.message !== 'Validation failed'
      ) {
        rawError = data.message;
      } else if (Array.isArray(data?.message) && data.message.length > 0) {
        rawError = data.message.join('. ');
      }
    }

    // Status code friendly fallbacks
    if (!rawError || rawError === 'Request failed') {
      if (res.status === 400) rawError = 'Please verify the entered information and try again.';
      else if (res.status === 401) rawError = 'Your session has expired. Please sign in again.';
      else if (res.status === 403) rawError = 'You do not have permission to perform this action.';
      else if (res.status === 404) rawError = 'The requested item could not be found.';
      else if (res.status === 409) rawError = 'A record with this information already exists.';
      else if (res.status === 429) rawError = "You're doing that a bit too fast. Please pause for a moment.";
      else if (res.status >= 500) rawError = 'Something went wrong on our end. Please try again shortly.';
      else rawError = 'Unable to complete your request. Please try again.';
    }

    const friendlyMessage = humanizeErrorMessage(rawError);
    const err = new Error(friendlyMessage);
    (err as any).status = res.status;
    (err as any).data = data;
    throw err;
  }

  return data as T;
}

let cachedUser: any = null;
let inFlightMePromise: Promise<any> | null = null;
let cachedOrgs: any = null;
let inFlightOrgsPromise: Promise<any> | null = null;

export function getCachedUser(): any {
  if (cachedUser) return cachedUser;
  try {
    const raw = localStorage.getItem('auth_user');
    if (raw) {
      cachedUser = JSON.parse(raw);
      return cachedUser;
    }
  } catch {
    // ignore
  }
  return null;
}

export function setCachedUser(user: any) {
  cachedUser = user;
  if (user) {
    localStorage.setItem('auth_user', JSON.stringify(user));
  } else {
    localStorage.removeItem('auth_user');
  }
}

export function clearOrgCache() {
  cachedOrgs = null;
}

export const apiClient = {
  // AUTH
  auth: {
    login: async (body: any) => {
      const res = await apiRequest('/auth/login', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (res?.user) {
        setCachedUser(res.user);
      }
      return res;
    },
    register: async (body: any) => {
      const res = await apiRequest('/auth/register', {
        method: 'POST',
        body: JSON.stringify(body),
      });
      if (res?.user) {
        setCachedUser(res.user);
      }
      return res;
    },
    forgotPassword: (email: string) =>
      apiRequest('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
    resetPassword: (body: any) =>
      apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    simulateGoogle: async (profile: any) => {
      const res = await apiRequest('/auth/google/simulate', {
        method: 'POST',
        body: JSON.stringify(profile),
      });
      if (res?.user) {
        setCachedUser(res.user);
      }
      return res;
    },
    me: (forceRefresh = false) => {
      const token = localStorage.getItem('auth_token');
      if (!token) {
        setCachedUser(null);
        return Promise.reject(new Error('No auth token'));
      }
      if (!forceRefresh && cachedUser) {
        return Promise.resolve(cachedUser);
      }
      if (!forceRefresh && inFlightMePromise) {
        return inFlightMePromise;
      }
      inFlightMePromise = apiRequest('/auth/me')
        .then((user) => {
          setCachedUser(user);
          inFlightMePromise = null;
          return user;
        })
        .catch((err) => {
          inFlightMePromise = null;
          throw err;
        });
      return inFlightMePromise;
    },
    logout: async () => {
      setCachedUser(null);
      clearOrgCache();
      localStorage.removeItem('auth_token');
      try {
        await apiRequest('/auth/logout', { method: 'POST' });
      } catch {
        // ignore
      }
    },
  },

  // ORGANIZATIONS
  organizations: {
    list: (forceRefresh = false) => {
      if (!forceRefresh && cachedOrgs) {
        return Promise.resolve(cachedOrgs);
      }
      if (!forceRefresh && inFlightOrgsPromise) {
        return inFlightOrgsPromise;
      }
      inFlightOrgsPromise = apiRequest('/organizations')
        .then((data) => {
          cachedOrgs = data;
          inFlightOrgsPromise = null;
          return data;
        })
        .catch((err) => {
          inFlightOrgsPromise = null;
          throw err;
        });
      return inFlightOrgsPromise;
    },
    get: (id: string) => apiRequest(`/organizations/${id}`),
    create: async (body: any) => {
      clearOrgCache();
      return apiRequest('/organizations', { method: 'POST', body: JSON.stringify(body) });
    },
    switch: async (id: string) => {
      clearOrgCache();
      const res = await apiRequest(`/organizations/${id}/switch`, { method: 'POST' });
      if (cachedUser) {
        cachedUser.currentOrganizationId = id;
        setCachedUser(cachedUser);
      }
      return res;
    },
    addMember: async (id: string, body: any) => {
      clearOrgCache();
      return apiRequest(`/organizations/${id}/members`, {
        method: 'POST',
        body: JSON.stringify(body),
      });
    },
    removeMember: async (orgId: string, userId: string) => {
      clearOrgCache();
      return apiRequest(`/organizations/${orgId}/members/${userId}`, {
        method: 'DELETE',
      });
    },
  },


  // PROPERTIES
  properties: {
    list: (params?: Record<string, any>) => {
      const qs = buildQueryString(params);
      return apiRequest(`/properties${qs}`);
    },
    get: (id: string) => apiRequest(`/properties/${id}`),
    create: (body: any) =>
      apiRequest('/properties', { method: 'POST', body: JSON.stringify(body) }),
    update: (id: string, body: any) =>
      apiRequest(`/properties/${id}`, { method: 'PATCH', body: JSON.stringify(body) }),
    archive: (id: string) =>
      apiRequest(`/properties/${id}/archive`, { method: 'PATCH' }),
    // Buildings
    createBuilding: (propId: string, body: any) =>
      apiRequest(`/properties/${propId}/buildings`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    listBuildings: (propId: string) =>
      apiRequest(`/properties/${propId}/buildings`),
    // Units
    createUnit: (propId: string, body: any) =>
      apiRequest(`/properties/${propId}/units`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    listUnits: (propId: string, params?: Record<string, any>) => {
      const qs = buildQueryString(params);
      return apiRequest(`/properties/${propId}/units${qs}`);
    },
    getUnit: (unitId: string) => apiRequest(`/properties/units/${unitId}`),
    updateUnit: (unitId: string, body: any) =>
      apiRequest(`/properties/units/${unitId}`, {
        method: 'PATCH',
        body: JSON.stringify(body),
      }),
  },

  // TENANTS & LEASES
  tenants: {
    getProfile: (id?: string) =>
      apiRequest(id ? `/tenants/profile/${id}` : '/tenants/profile'),
    updateProfile: (body: any) =>
      apiRequest('/tenants/profile', { method: 'PATCH', body: JSON.stringify(body) }),
    assign: (body: any) =>
      apiRequest('/tenants/assign', { method: 'POST', body: JSON.stringify(body) }),
    move: (tenantId: string, unitId: string, body: any) =>
      apiRequest(`/tenants/move/${tenantId}/${unitId}`, {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    assignments: (params?: Record<string, any>) => {
      const qs = buildQueryString(params);
      return apiRequest(`/tenants/assignments${qs}`);
    },
    createLease: (body: any) =>
      apiRequest('/tenants/leases', { method: 'POST', body: JSON.stringify(body) }),
    getLeases: (params?: Record<string, any>) => {
      const qs = buildQueryString(params);
      return apiRequest(`/tenants/leases${qs}`);
    },
    uploadLeaseDoc: (leaseId: string, doc: { name: string; url: string }) =>
      apiRequest(`/tenants/leases/${leaseId}/documents`, {
        method: 'POST',
        body: JSON.stringify(doc),
      }),
  },

  // PAYMENTS & RENT SCHEDULES
  payments: {
    getSchedules: (params?: Record<string, any>) => {
      const qs = buildQueryString(params);
      return apiRequest(`/payments/schedules${qs}`);
    },
    getBalance: (params?: Record<string, any>) => {
      const qs = buildQueryString(params);
      return apiRequest(`/payments/balance${qs}`);
    },
    record: (body: any) =>
      apiRequest('/payments/record', { method: 'POST', body: JSON.stringify(body) }),
    createStripeSession: (rentScheduleId: string) =>
      apiRequest('/payments/stripe/create-checkout-session', {
        method: 'POST',
        body: JSON.stringify({ rentScheduleId }),
      }),
    triggerWebhook: (body: any) =>
      apiRequest('/payments/webhook', {
        method: 'POST',
        body: JSON.stringify(body),
      }),
    getHistory: (params?: Record<string, any>) => {
      const qs = buildQueryString(params);
      return apiRequest(`/payments/history${qs}`);
    },
  },

  // MAINTENANCE
  maintenance: {
    list: (params?: Record<string, any>) => {
      const qs = buildQueryString(params);
      return apiRequest(`/maintenance${qs}`);
    },
    get: (id: string) => apiRequest(`/maintenance/${id}`),
    create: (body: any) =>
      apiRequest('/maintenance', { method: 'POST', body: JSON.stringify(body) }),
    updateStatus: (id: string, status: string) =>
      apiRequest(`/maintenance/${id}/status`, {
        method: 'PATCH',
        body: JSON.stringify({ status }),
      }),
    assignManager: (id: string, managerId: string) =>
      apiRequest(`/maintenance/${id}/assign`, {
        method: 'POST',
        body: JSON.stringify({ managerId }),
      }),
    addNote: (id: string, text: string) =>
      apiRequest(`/maintenance/${id}/notes`, {
        method: 'POST',
        body: JSON.stringify({ text }),
      }),
  },

  // NOTIFICATIONS
  notifications: {
    list: (params?: Record<string, any>) => {
      const qs = buildQueryString(params);
      return apiRequest(`/notifications${qs}`);
    },
    markRead: (id: string) =>
      apiRequest(`/notifications/${id}/read`, { method: 'PATCH' }),
    markAllRead: () =>
      apiRequest('/notifications/read-all', { method: 'PATCH' }),
    triggerDailyJobs: () =>
      apiRequest('/notifications/trigger-daily-jobs', { method: 'POST' }),
  },

  // REPORTS & DASHBOARDS
  reports: {
    getOwnerDashboard: (organizationId: any) => {
      const id = typeof organizationId === 'object' ? (organizationId?.id || organizationId?._id) : organizationId;
      return apiRequest(`/reports/dashboard/owner?organizationId=${id}`);
    },
    getManagerDashboard: (organizationId: any) => {
      const id = typeof organizationId === 'object' ? (organizationId?.id || organizationId?._id) : organizationId;
      return apiRequest(`/reports/dashboard/manager?organizationId=${id}`);
    },
    getRentCollection: (organizationId: any) => {
      const id = typeof organizationId === 'object' ? (organizationId?.id || organizationId?._id) : organizationId;
      return apiRequest(`/reports/rent-collection?organizationId=${id}`);
    },
    getOccupancy: (organizationId: any) => {
      const id = typeof organizationId === 'object' ? (organizationId?.id || organizationId?._id) : organizationId;
      return apiRequest(`/reports/occupancy?organizationId=${id}`);
    },
    getMaintenanceSummary: (organizationId: any) => {
      const id = typeof organizationId === 'object' ? (organizationId?.id || organizationId?._id) : organizationId;
      return apiRequest(`/reports/maintenance-summary?organizationId=${id}`);
    },
  },
};
