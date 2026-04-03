import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      shopId: null,
      shopSlug: null,

      /** Add item to cart. If from a different shop, clear first. */
      addItem: (item, shopId, shopSlug) => {
        const { items, shopId: currentShopId } = get();
        if (currentShopId && currentShopId !== shopId) {
          // Different shop — reset
          set({ items: [], shopId, shopSlug });
        }
        const existing = items.find(
          (i) => i.menu_item_id === item.menu_item_id && i.variant === item.variant
        );
        if (existing) {
          set({
            shopId,
            shopSlug,
            items: items.map((i) =>
              i.menu_item_id === item.menu_item_id && i.variant === item.variant
                ? { ...i, quantity: i.quantity + item.quantity }
                : i
            ),
          });
        } else {
          set({ shopId, shopSlug, items: [...items, item] });
        }
      },

      removeItem: (menu_item_id, variant) =>
        set((s) => ({
          items: s.items.filter(
            (i) => !(i.menu_item_id === menu_item_id && i.variant === variant)
          ),
        })),

      updateQuantity: (menu_item_id, variant, quantity) => {
        if (quantity <= 0) {
          get().removeItem(menu_item_id, variant);
          return;
        }
        set((s) => ({
          items: s.items.map((i) =>
            i.menu_item_id === menu_item_id && i.variant === variant ? { ...i, quantity } : i
          ),
        }));
      },

      clearCart: () => set({ items: [], shopId: null, shopSlug: null }),

      getTotalAmount: () => {
        return get().items.reduce((sum, i) => sum + i.unit_price * i.quantity, 0);
      },

      getTotalItems: () => {
        return get().items.reduce((sum, i) => sum + i.quantity, 0);
      },
    }),
    { name: 'saas-cart', partialize: (s) => ({ items: s.items, shopId: s.shopId, shopSlug: s.shopSlug }) }
  )
);
