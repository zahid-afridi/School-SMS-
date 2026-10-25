import { rootApi } from "../../rootApi";
import { setStudents } from "./studentSlice";
import type {
  AddStudentResponse,
  BulkPromoteRequest,
  BulkPromoteResponse,
  GetPromotionsParams,
  GetStudentsParams,
  ParentRecord,
  ParentsListResponse,
  ParentSingleResponse,
  ParentsSearchResponse,
  ParentSearchResult,
  PromoteResponse,
  PromoteStudentRequest,
  PromotionsListData,
  PromotionsListResponse,
  SearchParentsParams,
  Student,
  StudentResponse,
  StudentsListData,
  StudentsListResponse,
} from "./studentTypes";

function toQueryString(
  params?: GetStudentsParams | SearchParentsParams | GetPromotionsParams | { search?: string }
): string {
  if (!params) return "";
  const search = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== "") {
      search.set(key, String(value));
    }
  });
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export const studentApi = rootApi.injectEndpoints({
  endpoints: (builder) => ({
    getAllStudents: builder.query<StudentsListData, GetStudentsParams | void>({
      query: (params) => `/student/get-all${toQueryString(params ?? undefined)}`,
      transformResponse: (res: StudentsListResponse) => res.data,
      async onQueryStarted(_arg, { dispatch, queryFulfilled }) {
        try {
          const { data } = await queryFulfilled;
          dispatch(setStudents(data.students));
        } catch {
          // keep previous slice state on error
        }
      },
      providesTags: ["Students"],
    }),

    getNextRegistrationNo: builder.query<{ nextRegistrationNo: string }, void>({
      query: () => "/student/next-registration-no",
      transformResponse: (res: { data: { nextRegistrationNo: string } }) =>
        res.data,
      providesTags: ["Students"],
    }),

    getStudentById: builder.query<Student, string>({
      query: (id) => `/student/get/${id}`,
      transformResponse: (res: StudentResponse) => res.data,
      providesTags: (_result, _error, id) => [{ type: "Students", id }],
    }),

    searchParents: builder.query<ParentSearchResult[], SearchParentsParams>({
      query: (params) => `/student/parents/search${toQueryString(params)}`,
      transformResponse: (res: ParentsSearchResponse) => res.data,
    }),

    getPromotions: builder.query<PromotionsListData, GetPromotionsParams | void>({
      query: (params) =>
        `/student/promotions${toQueryString(params ?? undefined)}`,
      transformResponse: (res: PromotionsListResponse) => res.data,
      providesTags: ["Students"],
    }),

    addStudent: builder.mutation<AddStudentResponse, FormData>({
      query: (formData) => ({
        url: "/student/add",
        method: "POST",
        body: formData,
      }),
      invalidatesTags: ["Students"],
    }),

    updateStudent: builder.mutation<
      StudentResponse,
      { id: string; data: FormData }
    >({
      query: ({ id, data }) => ({
        url: `/student/update/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Students"],
    }),

    deleteStudent: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/student/delete/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Students"],
    }),

    promoteStudent: builder.mutation<
      PromoteResponse,
      { id: string; data: PromoteStudentRequest }
    >({
      query: ({ id, data }) => ({
        url: `/student/promote/${id}`,
        method: "POST",
        body: data,
      }),
      invalidatesTags: ["Students"],
    }),

    bulkPromoteStudents: builder.mutation<
      BulkPromoteResponse,
      BulkPromoteRequest
    >({
      query: (body) => ({
        url: "/student/promote-bulk",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Students"],
    }),
    getAllParents: builder.query<ParentRecord[], { search?: string } | void>({
      query: (params) => `/student/parents${toQueryString(params ?? undefined)}`,
      transformResponse: (res: ParentsListResponse) => res.data,
      providesTags: ["Students"],
    }),

    createParent: builder.mutation<ParentSingleResponse, Partial<ParentRecord>>({
      query: (body) => ({
        url: "/student/parents",
        method: "POST",
        body,
      }),
      invalidatesTags: ["Students"],
    }),

    updateParent: builder.mutation<
      ParentSingleResponse,
      { id: string; data: Partial<ParentRecord> }
    >({
      query: ({ id, data }) => ({
        url: `/student/parents/${id}`,
        method: "PUT",
        body: data,
      }),
      invalidatesTags: ["Students"],
    }),

    deleteParent: builder.mutation<{ message: string }, string>({
      query: (id) => ({
        url: `/student/parents/${id}`,
        method: "DELETE",
      }),
      invalidatesTags: ["Students"],
    }),
  }),
  overrideExisting: false,
});

export const {
  useGetAllStudentsQuery,
  useGetNextRegistrationNoQuery,
  useGetStudentByIdQuery,
  useSearchParentsQuery,
  useLazySearchParentsQuery,
  useGetPromotionsQuery,
  useGetAllParentsQuery,
  useAddStudentMutation,
  useUpdateStudentMutation,
  useDeleteStudentMutation,
  usePromoteStudentMutation,
  useBulkPromoteStudentsMutation,
  useCreateParentMutation,
  useUpdateParentMutation,
  useDeleteParentMutation,
} = studentApi;
