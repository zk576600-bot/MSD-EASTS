export function menuReducer(state, action) {
  switch (action.type) {
    case 'ADD_ITEM': return [...state, action.item];
    case 'SET_PRICE': return state.map((i) => (i.id === action.id ? { ...i, price: action.price } : i));
    case 'TOGGLE_AVAILABILITY': return state.map((i) => (i.id === action.id ? { ...i, isAvailable: !i.isAvailable } : i));
    default: return state;
  }
}
