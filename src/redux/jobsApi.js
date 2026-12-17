import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { API_BASE } from '../api'

// RTK Query: dichiariamo gli endpoint e la libreria genera gli hook, con cache inclusa.
// data, isLoading ed error sono gia' pronti: niente slice, thunk o extraReducers.
export const jobsApi = createApi({
  reducerPath: 'jobsApi',
  baseQuery: fetchBaseQuery({ baseUrl: API_BASE }),
  endpoints: (build) => ({
    getCompanyJobs: build.query({
      query: (company) => ({ url: 'jobs', params: { company } }),
      transformResponse: (response) => response.data, // l'API risponde { data: [...] }
    }),
  }),
})

export const { useGetCompanyJobsQuery } = jobsApi
