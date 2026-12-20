import { cartReducer, initialCartState as init } from '../src/reducers/cartReducer';

const burger = { id: 6, name: 'Beef Burger', price: 950, image: '🍔' };
const withBurger = { ...init, items: [{ ...burger, quantity: 1, note: '' }] };

test('TC1 ADD_ITEM on empty cart adds quantity 1', () => {
  expect(cartReducer(init, { type: 'ADD_ITEM', item: burger }).items).toEqual(withBurger.items);
});
test('TC2 ADD_ITEM for existing item increments quantity', () => {
  expect(cartReducer(withBurger, { type: 'ADD_ITEM', item: burger }).items[0].quantity).toBe(2);
});
test('TC3 DECREMENT at quantity 1 removes the item', () => {
  expect(cartReducer(withBurger, { type: 'DECREMENT', id: 6 }).items).toHaveLength(0);
});
test('TC4 UPDATE_NOTE sets the note', () => {
  expect(cartReducer(withBurger, { type: 'UPDATE_NOTE', id: 6, note: 'no onions' }).items[0].note).toBe('no onions');
});
test('TC5 APPLY_PROMO WELCOME10 sets 10%', () => {
  const s = cartReducer(withBurger, { type: 'APPLY_PROMO', code: 'welcome10' });
  expect([s.promoCode, s.discountPercent]).toEqual(['WELCOME10', 10]);
});
test('TC6 APPLY_PROMO invalid code leaves state unchanged', () => {
  expect(cartReducer(withBurger, { type: 'APPLY_PROMO', code: 'BAD' })).toBe(withBurger);
});
test('TC7 REMOVE_PROMO resets discount', () => {
  const s = cartReducer({ ...withBurger, promoCode: 'FEAST20', discountPercent: 20 }, { type: 'REMOVE_PROMO' });
  expect([s.promoCode, s.discountPercent]).toEqual([null, 0]);
});
test('TC8 CLEAR_CART returns the initial state', () => {
  expect(cartReducer(withBurger, { type: 'CLEAR_CART' })).toEqual(init);
});
test('TC9 reducer does not mutate previous state', () => {
  const frozen = Object.freeze({ ...withBurger, items: Object.freeze([Object.freeze({ ...withBurger.items[0] })]) });
  expect(() => cartReducer(frozen, { type: 'INCREMENT', id: 6 })).not.toThrow();
  expect(frozen.items[0].quantity).toBe(1);
});
