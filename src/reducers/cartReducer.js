import { promoCodes } from '../data/promos';

export const initialCartState = { items: [], promoCode: null, discountPercent: 0 };

// Returns the discount for a code, or null if invalid. Used by the Cart screen to show an error message.
export const lookupPromo = (code) => {
  const key = (code || '').trim().toUpperCase();
  return Object.prototype.hasOwnProperty.call(promoCodes, key) ? { code: key, percent: promoCodes[key] } : null;
};

// PURE reducer: never mutates `state`; always returns new objects/arrays.
export function cartReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': {
      const { item } = action;
      const exists = state.items.some((i) => i.id === item.id);
      const items = exists
        ? state.items.map((i) => (i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i))
        : [...state.items, { id: item.id, name: item.name, price: item.price, image: item.image, ...(item.photoKey ? { photoKey: item.photoKey } : {}), quantity: 1, note: '' }];
      return { ...state, items };
    }
    case 'REMOVE_ITEM':
      return { ...state, items: state.items.filter((i) => i.id !== action.id) };
    case 'INCREMENT':
      return { ...state, items: state.items.map((i) => (i.id === action.id ? { ...i, quantity: i.quantity + 1 } : i)) };
    case 'DECREMENT':
      return {
        ...state,
        items: state.items
          .map((i) => (i.id === action.id ? { ...i, quantity: i.quantity - 1 } : i))
          .filter((i) => i.quantity > 0), // quantity 0 removes the item
      };
    case 'UPDATE_NOTE':
      return { ...state, items: state.items.map((i) => (i.id === action.id ? { ...i, note: action.note } : i)) };
    case 'CLEAR_CART':
      return initialCartState;
    case 'APPLY_PROMO': {
      const promo = lookupPromo(action.code);
      return promo ? { ...state, promoCode: promo.code, discountPercent: promo.percent } : state; // invalid -> unchanged
    }
    case 'REMOVE_PROMO':
      return { ...state, promoCode: null, discountPercent: 0 };
    default:
      return state;
  }
}
