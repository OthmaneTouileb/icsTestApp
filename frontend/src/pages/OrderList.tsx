import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { orderApi } from '../api';

export const OrderList = () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const [orders, setOrders] = useState<any[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchOrders = async () => {
            try {
                const res = await orderApi.get('/orders');
                setOrders(res.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchOrders();
    }, []);

    if (loading) {
        return (
            <div className="card">
                <div className="cardInner">
                    <div className="pageTitle">Orders</div>
                    <div className="muted">Loading your orders…</div>
                </div>
            </div>
        );
    }

    return (
        <div className="grid" style={{ gap: 14 }}>
            <div className="helperRow" style={{ alignItems: 'flex-end' }}>
                <div>
                    <div className="pageTitle">Orders</div>
                    <div className="muted">Your recent purchases and their status.</div>
                </div>
                <Link to="/" className="button buttonGhost">Shop</Link>
            </div>

            {orders.length === 0 ? (
                <div className="card">
                    <div className="cardInner">
                        <div className="pageTitle" style={{ marginBottom: 6 }}>No orders yet</div>
                        <div className="muted" style={{ marginBottom: 14 }}>Once you checkout, your orders will show up here.</div>
                        <Link to="/" className="button buttonPrimary">Start shopping</Link>
                    </div>
                </div>
            ) : (
                <div className="card">
                    <div className="cardInner">
                        <table className="table">
                            <thead>
                                <tr>
                                    <th>Order</th>
                                    <th>Total</th>
                                    <th>Status</th>
                                    <th>Created</th>
                                </tr>
                            </thead>
                            <tbody>
                                {orders.map((o) => (
                                    <tr key={o.id}>
                                        <td style={{ fontWeight: 900 }}>{o.id}</td>
                                        <td>${Number(o.total_price).toFixed(2)}</td>
                                        <td><span className="pill">{o.status}</span></td>
                                        <td>{o.created_at ? new Date(o.created_at).toLocaleString() : '-'}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};
