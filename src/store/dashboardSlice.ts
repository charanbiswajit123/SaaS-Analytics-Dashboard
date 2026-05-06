import {
  createAsyncThunk,
  createSlice,
  type PayloadAction,
} from "@reduxjs/toolkit";
import type {
  DashboardFilters,
  DashboardPayload,
  DrillDownContext,
  ThemeMode,
} from "@/types/dashboard";
import { fetchDashboard } from "@/lib/api";

/** Initial filter defaults — wide enough for demo, tightened via UI */
const initialFilters: DashboardFilters = {
  datePreset: "7d",
  customStart: null,
  customEnd: null,
  region: "all",
  category: "all",
};

export type DashboardState = {
  filters: DashboardFilters;
  data: DashboardPayload | null;
  loading: boolean;
  error: string | null;
  lastFetchedAt: string | null;
  /** Simulated real-time: last successful poll timestamp */
  lastPollAt: string | null;
  theme: ThemeMode;
  drillDown: DrillDownContext | null;
};

const initialState: DashboardState = {
  filters: initialFilters,
  data: null,
  loading: false,
  error: null,
  lastFetchedAt: null,
  lastPollAt: null,
  theme: "system",
  drillDown: null,
};

/**
 * Loads dashboard metrics from the Next.js API route using current filters from the thunk argument.
 * Keeps GET semantics cache-friendly on the client while the route stays dynamic.
 */
export const loadDashboard = createAsyncThunk(
  "dashboard/loadDashboard",
  async (filters: DashboardFilters, { rejectWithValue }) => {
    try {
      return await fetchDashboard(filters);
    } catch (e) {
      const message =
        e instanceof Error ? e.message : "Failed to load dashboard";
      return rejectWithValue(message);
    }
  },
);

const dashboardSlice = createSlice({
  name: "dashboard",
  initialState,
  reducers: {
    setFilters(state, action: PayloadAction<Partial<DashboardFilters>>) {
      state.filters = { ...state.filters, ...action.payload };
    },
    resetFilters(state) {
      state.filters = { ...initialFilters };
    },
    setTheme(state, action: PayloadAction<ThemeMode>) {
      state.theme = action.payload;
    },
    openDrillDown(state, action: PayloadAction<DrillDownContext>) {
      state.drillDown = action.payload;
    },
    closeDrillDown(state) {
      state.drillDown = null;
    },
    clearError(state) {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadDashboard.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loadDashboard.fulfilled, (state, action) => {
        state.loading = false;
        state.data = action.payload;
        state.lastFetchedAt = new Date().toISOString();
        state.lastPollAt = new Date().toISOString();
      })
      .addCase(loadDashboard.rejected, (state, action) => {
        state.loading = false;
        state.error =
          (action.payload as string) ?? action.error.message ?? "Unknown error";
      });
  },
});

export const {
  setFilters,
  resetFilters,
  setTheme,
  openDrillDown,
  closeDrillDown,
  clearError,
} = dashboardSlice.actions;

export default dashboardSlice.reducer;
