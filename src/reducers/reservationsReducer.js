export function reservationsReducer(state, action) {
  switch (action.type) {
    case 'ADD': return [...state, action.reservation];
    case 'SET_STATUS': return state.map((r) => (r.id === action.id ? { ...r, status: action.status } : r));
    default: return state;
  }
}
