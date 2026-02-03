import React, { createContext, useContext, useState, useEffect } from 'react';

interface CartItem {
    product_id: string;
    name: string;
    price: number;
    quantity: number;
}

interface CartContextType {
    items: CartItem[];
    addToCart: (item: CartItem) => void;
    removeFromCart: (product_id: string) => void;
    updateQuantity: (product_id: string, quantity: number) => void;
    decrement: (product_id: string) => void;
    clearCart: () => void;
}

const CartContext = createContext<CartContextType | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [items, setItems] = useState<CartItem[]>(() => {
        const stored = localStorage.getItem('cart');
        if (!stored) return [];
        try {
            const parsed = JSON.parse(stored) as unknown;
            if (!Array.isArray(parsed)) return [];
            return parsed
                .filter((x) => x && typeof x === 'object')
                .map((x: any) => ({
                    product_id: String(x.product_id ?? ''),
                    name: String(x.name ?? ''),
                    price: Number(x.price ?? 0),
                    quantity: Number(x.quantity ?? 1),
                }))
                .filter((x) => x.product_id);
        } catch {
            return [];
        }
    });

    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(items));
    }, [items]);

    const addToCart = (newItem: CartItem) => {
        setItems(prev => {
            const existing = prev.find(i => i.product_id === newItem.product_id);
            if (existing) {
                return prev.map(i => i.product_id === newItem.product_id ? { ...i, quantity: i.quantity + newItem.quantity } : i);
            }
            return [...prev, newItem];
        });
    };

    const removeFromCart = (id: string) => {
        setItems(prev => prev.filter(i => i.product_id !== id));
    };

    const updateQuantity = (id: string, quantity: number) => {
        const nextQty = Number.isFinite(quantity) ? quantity : 1;
        if (nextQty <= 0) {
            removeFromCart(id);
            return;
        }
        setItems(prev => prev.map(i => i.product_id === id ? { ...i, quantity: nextQty } : i));
    };

    const decrement = (id: string) => {
        setItems(prev => {
            const item = prev.find(i => i.product_id === id);
            if (!item) return prev;
            const nextQty = item.quantity - 1;
            if (nextQty <= 0) return prev.filter(i => i.product_id !== id);
            return prev.map(i => i.product_id === id ? { ...i, quantity: nextQty } : i);
        });
    };

    const clearCart = () => setItems([]);

    return (
        <CartContext.Provider value={{ items, addToCart, removeFromCart, updateQuantity, decrement, clearCart }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error("useCart must be used within CartProvider");
    return context;
};
