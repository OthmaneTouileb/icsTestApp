import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { productApi } from '../api';
import { useCart } from '../context/CartContext';

interface Product {
    id: string;
    name: string;
    description: string;
    price: number;
    stock: number;
}

export const ProductList = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const { addToCart } = useCart();
    const [loading, setLoading] = useState(true);
    const [query, setQuery] = useState('');

    const filtered = useMemo(() => {
        const q = query.trim().toLowerCase();
        if (!q) return products;
        return products.filter((p) => {
            const haystack = `${p.name} ${p.description}`.toLowerCase();
            return haystack.includes(q);
        });
    }, [products, query]);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await productApi.get('/products');
                setProducts(res.data);
            } catch (e) {
                console.error(e);
            } finally {
                setLoading(false);
            }
        };
        fetchProducts();
    }, []);

    if (loading) {
        return (
            <div className="card">
                <div className="cardInner">
                    <div className="pageTitle">Shop</div>
                    <div className="muted">Loading products…</div>
                </div>
            </div>
        );
    }

    return (
        <div className="grid" style={{ gap: 14 }}>
            <div className="helperRow" style={{ alignItems: 'flex-end' }}>
                <div>
                    <div className="pageTitle">Shop</div>
                    <div className="muted">Find something you like. Add it to your cart in one click.</div>
                </div>

                <div className="field" style={{ width: 'min(460px, 100%)' }}>
                    <div className="label">Search</div>
                    <input
                        className="input"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Try: keyboard, coffee, hoodie…"
                    />
                </div>
            </div>

            {filtered.length === 0 ? (
                <div className="card">
                    <div className="cardInner">
                        <div className="pageTitle" style={{ marginBottom: 6 }}>No matches</div>
                        <div className="muted">Try a different search term.</div>
                    </div>
                </div>
            ) : (
                <div className="grid gridProducts">
                    {filtered.map(p => (
                        <article key={p.id} className="card productCard">
                            <div className="productCardTop">
                                <div className="productNameRow">
                                    <h3 className="productName">
                                        <Link to={`/products/${p.id}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                                            {p.name}
                                        </Link>
                                    </h3>
                                    <span className="pill">{p.stock > 0 ? `${p.stock} in stock` : 'Out of stock'}</span>
                                </div>
                                <p className="productDesc">{p.description || 'No description provided.'}</p>
                            </div>

                            <div className="productCardBottom">
                                <div className="price">${p.price}</div>
                                <div className="helperRow" style={{ gap: 8 }}>
                                    <Link to={`/products/${p.id}`} className="button buttonGhost">
                                        Details
                                    </Link>
                                    <button
                                        type="button"
                                        className="button buttonPrimary"
                                        onClick={() => addToCart({ product_id: p.id, name: p.name, price: p.price, quantity: 1 })}
                                        disabled={p.stock <= 0}
                                    >
                                        Add
                                    </button>
                                </div>
                            </div>
                        </article>
                    ))}
                </div>
            )}
        </div>
    );
};
