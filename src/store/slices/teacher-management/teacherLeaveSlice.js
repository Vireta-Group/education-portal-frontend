import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { apiRequest } from '../../../lib/api';

// ---------------- Leave Types ----------------
export const fetchLeaveTypes = createAsyncThunk(
  'teacherLeave/listTypes',
  (_, thunkApi) => apiRequest({ url: 'leaves/types' }, thunkApi)
);

export const createLeaveType = createAsyncThunk(
  'teacherLeave/createType',
  (data, thunkApi) => apiRequest({ url: 'leaves/types', method: 'POST', body: data }, thunkApi)
);

export const updateLeaveType = createAsyncThunk(
  'teacherLeave/updateType',
  ({ id, data }, thunkApi) => apiRequest({ url: `leaves/types/${id}/update`, method: 'POST', body: data }, thunkApi)
);

export const deleteLeaveType = createAsyncThunk(
  'teacherLeave/deleteType',
  (id, thunkApi) => apiRequest({ url: `leaves/types/${id}/delete`, method: 'POST' }, thunkApi)
);

// ---------------- Leave Balances ----------------
export const fetchLeaveBalances = createAsyncThunk(
  'teacherLeave/listBalances',
  (_, thunkApi) => apiRequest({ url: 'leaves/balances' }, thunkApi)
);

export const createLeaveBalance = createAsyncThunk(
  'teacherLeave/createBalance',
  (data, thunkApi) => apiRequest({ url: 'leaves/balances', method: 'POST', body: data }, thunkApi)
);

// ---------------- Leave Applications ----------------
export const fetchLeaveApplications = createAsyncThunk(
  'teacherLeave/listApplications',
  (_, thunkApi) => apiRequest({ url: 'leaves/applications' }, thunkApi)
);

export const applyForLeave = createAsyncThunk(
  'teacherLeave/apply',
  (data, thunkApi) => apiRequest({ url: 'leaves/apply', method: 'POST', body: data }, thunkApi)
);

export const reviewLeaveApplication = createAsyncThunk(
  'teacherLeave/reviewApplication',
  ({ id, data }, thunkApi) =>
    apiRequest({ url: `leaves/applications/${id}/review`, method: 'POST', body: data }, thunkApi)
);

export const cancelLeaveApplication = createAsyncThunk(
  'teacherLeave/cancelApplication',
  (id, thunkApi) => apiRequest({ url: `leaves/applications/${id}/cancel`, method: 'POST' }, thunkApi)
);

const initialState = {
  loading: false,
  error: null,
  leaveTypes: [],
  balances: [],
  applications: [],
  lastMessage: null,
};

const isTeacherLeave = (suffix) => (action) =>
  action.type.startsWith('teacherLeave/') && action.type.endsWith(suffix);

const teacherLeaveSlice = createSlice({
  name: 'teacherLeave',
  initialState,
  reducers: {
    clearLeaveError: (state) => {
      state.error = null;
    },
    clearLeaveMessage: (state) => {
      state.lastMessage = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchLeaveTypes.fulfilled, (state, action) => {
        state.leaveTypes = action.payload?.data || [];
      })
      .addCase(fetchLeaveBalances.fulfilled, (state, action) => {
        state.balances = action.payload?.data || [];
      })
      .addCase(fetchLeaveApplications.fulfilled, (state, action) => {
        state.applications = action.payload?.data || [];
      })
      .addMatcher(isTeacherLeave('/pending'), (state) => {
        state.loading = true;
        state.error = null;
      })
      .addMatcher(isTeacherLeave('/fulfilled'), (state, action) => {
        state.loading = false;
        state.lastMessage = action.payload?.message || null;
      })
      .addMatcher(isTeacherLeave('/rejected'), (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearLeaveError, clearLeaveMessage } = teacherLeaveSlice.actions;
export default teacherLeaveSlice.reducer;
