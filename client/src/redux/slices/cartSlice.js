import { createSlice } from '@reduxjs/toolkit';

const cartSlice = createSlice({
  name: 'cart',
  initialState: { items: JSON.parse(localStorage.getItem('cart') || '[]') },
  reducers: {
    addToCart(state, { payload }) {
      if (!state.items.find(i => i._id === payload._id)) {
        state.items.push(payload);
        localStorage.setItem('cart', JSON.stringify(state.items));
      }
    },
    removeFromCart(state, { payload }) {
      state.items = state.items.filter(i => i._id !== payload);
      localStorage.setItem('cart', JSON.stringify(state.items));
    },
    clearCart(state) {
      state.items = [];
      localStorage.removeItem('cart');
    },
  },
});

export const { addToCart, removeFromCart, clearCart } = cartSlice.actions;
export default cartSlice.reducer;
