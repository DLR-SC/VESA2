import { createApi, fetchBaseQuery } from "@reduxjs/toolkit/query/react";
import { IDatasetID } from "types/appData";

type abstractResponse = {
  result: [string];
};
type abstractRequestType = {
  key: IDatasetID;
};

export const miscApi = createApi({
  reducerPath: "miscApi",
  baseQuery: fetchBaseQuery({
    baseUrl: import.meta.env.VITE_API_URL,
    timeout: 15000,
  }),
  endpoints: (builder) => ({
    getAbstract: builder.mutation<abstractResponse, abstractRequestType>({
      query: (req) => ({ url: "abstract/", method: "POST", body: req }),
    }),
  }),
});

export const { useGetAbstractMutation } = miscApi;
