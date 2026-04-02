import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import notesReducer from './slices/notesSlice';
import cartReducer from './slices/cartSlice';

export default configureStore({
  reducer: {
    auth: authReducer,
    notes: notesReducer,
    cart: cartReducer,
  },
});
