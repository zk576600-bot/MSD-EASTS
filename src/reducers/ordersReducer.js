export const STATUSES = ['Pending', 'Preparing', 'Ready', 'Served'];
export function ordersReducer(state, action) {
  switch (action.type) {
    case 'PLACE_ORDER': return [action.order, ...state];
    case 'UPDATE_STATUS': return state.map((o) => (o.id === action.id ? { ...o, status: action.status } : o));
    default: return state;
  }
}
