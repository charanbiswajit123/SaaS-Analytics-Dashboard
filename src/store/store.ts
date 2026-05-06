import { configureStore } from "@reduxjs/toolkit";
import dashboardReducer from "./dashboardSlice";

export const makeStore = () =>
  configureStore({
    reducer: {
      dashboard: dashboardReducer,
    },
    devTools: process.env.NODE_ENV !== "production",
  });

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
