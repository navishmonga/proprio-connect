import { baseApi } from "./baseApi";
// Using global App namespace types
type Message = App.Message;
type MessageCreateRequest = App.MessageCreateRequest;

export const messageApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getMessages: builder.query<Message[], { conversationId?: string }>({
      query: (params) => ({
        url: "/messages",
        params,
      }),
      providesTags: ["Message"],
    }),
    getConversations: builder.query<Message[], void>({
      query: () => "/messages/conversations",
      providesTags: ["Message"],
    }),
    sendMessage: builder.mutation<Message, MessageCreateRequest>({
      query: (data) => ({
        url: "/messages",
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Message"],
    }),
    markAsRead: builder.mutation<void, string>({
      query: (id) => ({
        url: `/messages/${id}/read`,
        method: "PATCH",
      }),
      invalidatesTags: ["Message"],
    }),
  }),
});

export const {
  useGetMessagesQuery,
  useGetConversationsQuery,
  useSendMessageMutation,
  useMarkAsReadMutation,
} = messageApi;

