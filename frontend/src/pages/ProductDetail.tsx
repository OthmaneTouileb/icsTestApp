import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { productApi } from '../api';
import { useCart } from '../context/CartContext';

interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
}

export const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [qty, setQty] = useState(1);

  const canAdd = useMemo(() => {
    if (!product) return false;
    return product.stock > 0 && qty > 0 && qty <= product.stock;
  }, [product, qty]);

  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        setError('Missing product id');
        setLoading(false);
        return;
      }

      try {
        const res = await productApi.get(`/products/${id}`);
        setProduct(res.data);
      } catch (e: unknown) {
        const maybeAxios = e as { response?: { data?: unknown } };
        const data = maybeAxios?.response?.data;
        if (data && typeof data === 'object' && 'detail' in data && typeof (data as { detail?: unknown }).detail === 'string') {
          setError((data as { detail: string }).detail);
        } else {
          setError('Failed to load product');
        }
      } finally {
        setLoading(false);
      }
    };

    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="card">
        <div className="cardInner">
          <div className="pageTitle">Loading…</div>
          <div className="muted">Fetching product details</div>
        </div>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="grid" style={{ gap: 12 }}>
        <div className="alert alertError">{error || 'Product not found'}</div>
        <div className="helperRow">
          <Link to="/" className="button buttonGhost">
            Back to shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="grid" style={{ gap: 14 }}>
      <div className="helperRow">
        <button type="button" className="button buttonGhost" onClick={() => navigate(-1)}>
          Back
        </button>
        <Link to="/" className="button buttonGhost">
          All products
        </Link>
      </div>

      <div className="card">
        <div className="cardInner">
          <div className="productNameRow">
            <h1 className="pageTitle" style={{ marginBottom: 0 }}>{product.name}</h1>
            <span className="pill">Stock: {product.stock}</span>
          </div>

          <p className="muted" style={{ marginTop: 10, marginBottom: 14 }}>
            {product.description || 'No description provided.'}
          </p>

          <div className="helperRow" style={{ alignItems: 'flex-end' }}>
            <div>
              <div className="muted" style={{ fontWeight: 800, letterSpacing: '0.08em', textTransform: 'uppercase', fontSize: '0.8rem' }}>
                Price
              </div>
              <div className="price">${product.price}</div>
            </div>

            <div className="grid" style={{ gridTemplateColumns: '140px 1fr', alignItems: 'end', gap: 10, maxWidth: 420, width: '100%' }}>
              <div className="field">
                <div className="label">Quantity</div>
                <input
                  className="input"
                  type="number"
                  min={1}
                  max={product.stock}
                  value={qty}
                  onChange={(e) => setQty(Number(e.target.value))}
                />
              </div>

              <button
                type="button"
                className={`button buttonPrimary buttonWide${canAdd ? '' : ' disabled'}`}
                onClick={() => {
                  if (!canAdd) return;
                  addToCart({ product_id: product.id, name: product.name, price: product.price, quantity: qty });
                }}
                disabled={!canAdd}
              >
                Add to cart
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
