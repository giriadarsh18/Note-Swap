import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import api from '../../utils/api';

export const fetchNotes = createAsyncThunk('notes/fetchNotes', async (params, { rejectWithValue }) => {
  try {
    const { data } = await api.get('/notes', { params });
    return data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

export const fetchNoteById = createAsyncThunk('notes/fetchNoteById', async (id, { rejectWithValue }) => {
  try {
    const { data } = await api.get(`/notes/${id}`);
    return data.note;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message);
  }
});

const notesSlice = createSlice({
  name: 'notes',
  initialState: { notes: [], currentNote: null, loading: false, error: null, total: 0, pages: 1, page: 1 },
  reducers: {
    clearCurrentNote(state) { state.currentNote = null; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchNotes.pending, (state) => { state.loading = true; })
      .addCase(fetchNotes.fulfilled, (state, { payload }) => {
        state.loading = false;
        state.notes = payload.notes;
        state.total = payload.total;
        state.pages = payload.pages;
        state.page = payload.page;
      })
      .addCase(fetchNotes.rejected, (state, { payload }) => { state.loading = false; state.error = payload; })
      .addCase(fetchNoteById.pending, (state) => { state.loading = true; })
      .addCase(fetchNoteById.fulfilled, (state, { payload }) => { state.loading = false; state.currentNote = payload; })
      .addCase(fetchNoteById.rejected, (state, { payload }) => { state.loading = false; state.error = payload; });
  },
});

export const { clearCurrentNote } = notesSlice.actions;
export default notesSlice.reducer;
