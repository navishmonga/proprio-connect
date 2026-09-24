import { baseApi } from "./baseApi";
// Using global App namespace types
type MaintenanceRequest = App.MaintenanceRequest;
type MaintenanceCreateRequest = App.MaintenanceCreateRequest;
type MaintenanceUpdateRequest = App.MaintenanceUpdateRequest;

export const maintenanceApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMaintenanceRequests: builder.query<MaintenanceRequest[], { propertyId?: string }>({
      query: (params) => ({
        url: "/maintenance",
        params,
      }),
      providesTags: ["Maintenance"],
    }),
    getMaintenanceRequest: builder.query<MaintenanceRequest, string>({
      query: (id) => `/maintenance/${id}`,
      providesTags: (result, error, id) => [{ type: "Maintenance", id }],
    }),
    createMaintenanceRequest: builder.mutation<
      MaintenanceRequest,
      MaintenanceCreateRequest
    >({
      query: (data) => ({
        url: "/maintenance",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Maintenance"],
    }),
    updateMaintenanceRequest: builder.mutation<
      MaintenanceRequest,
      { id: string; data: MaintenanceUpdateRequest }
    >({
      query: ({ id, data }) => ({
        url: `/maintenance/${id}`,
        method: "PATCH",
        body: data,
      }),
      invalidatesTags: (result, error, { id }) => [{ type: "Maintenance", id }],
    }),
    deleteMaintenanceRequest: builder.mutation<void, string>({
      query: (id) => ({
        url: `/maintenance/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Maintenance"],
    }),
  }),
});

export const {
  useGetMaintenanceRequestsQuery,
  useGetMaintenanceRequestQuery,
  useCreateMaintenanceRequestMutation,
  useUpdateMaintenanceRequestMutation,
  useDeleteMaintenanceRequestMutation,
} = maintenanceApi;

