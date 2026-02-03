import React from 'react';
import { Link } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import { orderApi } from '../api';
import { useNavigate } from 'react-router-dom';

export const Cart = () => {
    const { items, removeFromCart, updateQuantity, decrement, clearCart } = useCart();
    const navigate = useNavigate();
    const [error, setError] = React.useState('');
    const [loading, setLoading] = React.useState(false);

    const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

    const handleCheckout = async () => {
        setError('');
        setLoading(true);
        try {
            const orderItems = items.map(i => ({ product_id: i.product_id, quantity: i.quantity }));
            await orderApi.post('/orders', { items: orderItems });
            clearCart();
            navigate('/orders');
            // eslint-disable-next-line @typescript-eslint/no-explicit-any
        } catch (err: any) {
            setError(err.response?.data?.detail || 'Checkout failed');
        } finally {
            setLoading(false);
        }
    };

    if (items.length === 0) {
        return (
            <div className="card">
                <div className="cardInner">
                    <div className="pageTitle">Your cart</div>
                    <div className="muted" style={{ marginBottom: 14 }}>Looks empty. Let’s fix that.</div>
                    <Link to="/" className="button buttonPrimary">
                        Browse products
                    </Link>
                </div>
            </div>
        );
    }

    return (
        <div className="grid" style={{ gap: 14 }}>
            <div className="helperRow" style={{ alignItems: 'flex-end' }}>
                <div>
                    <div className="pageTitle">Your cart</div>
                    <div className="muted">Review quantities and place your order.</div>
                </div>
                <Link to="/" className="button buttonGhost">Continue shopping</Link>
            </div>

            {error && <div className="alert alertError">{error}</div>}

            <div className="card">
                <div className="cardInner">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Qty</th>
                                <th>Price</th>
                                <th>Subtotal</th>
                                <th />
                            </tr>
                        </thead>
                        <tbody>
                            {items.map((item) => (
                                <tr key={item.product_id}>
                                    <td style={{ fontWeight: 800 }}>{item.name}</td>
                                    <td>
                                        <div className="helperRow" style={{ justifyContent: 'flex-start', gap: 8 }}>
                                            <button
                                                type="button"
                                                className="button buttonGhost"
                                                onClick={() => decrement(item.product_id)}
                                            >
                                                -
                                            </button>
                                            <input
                                                className="input"
                                                style={{ width: 90 }}
                                                type="number"
                                                min={1}
                                                value={item.quantity}
                                                onChange={(e) => updateQuantity(item.product_id, Number(e.target.value))}
                                            />
                                            <button
                                                type="button"
                                                className="button buttonGhost"
                                                onClick={() => updateQuantity(item.product_id, item.quantity + 1)}
                                            >
                                                +
                                            </button>
                                        </div>
                                    </td>
                                    <td>${item.price.toFixed(2)}</td>
                                    <td style={{ fontWeight: 900 }}>${(item.price * item.quantity).toFixed(2)}</td>
                                    <td>
                                        <button
                                            type="button"
                                            className="button buttonDanger"
                                            onClick={() => removeFromCart(item.product_id)}
                                        >
                                            Remove
                                        </button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>

                    <div className="helperRow" style={{ marginTop: 14, alignItems: 'flex-end' }}>
                        <button type="button" className="button buttonGhost" onClick={clearCart}>
                            Clear cart
                        </button>

                        <div style={{ textAlign: 'right' }}>
                            <div className="muted" style={{ fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.8rem' }}>
                                Total
                            </div>
                            <div className="price">${total.toFixed(2)}</div>
                            <button
                                type="button"
                                className="button buttonPrimary"
                                onClick={handleCheckout}
                                disabled={loading}
                                style={{ marginTop: 10 }}
                            >
                                {loading ? 'Placing order…' : 'Checkout'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};
