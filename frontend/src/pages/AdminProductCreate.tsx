import React, { useState } from 'react';
import { productApi } from '../api';

interface ProductFormState {
  name: string;
  description: string;
  price: string;
  stock: string;
}

export const AdminProductCreate: React.FC = () => {
  const [form, setForm] = useState<ProductFormState>({
    name: '',
    description: '',
    price: '',
    stock: '',
  });
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(false);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);
    try {
      const payload = {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        stock: Number(form.stock),
      };
      await productApi.post('/products', payload);
      setSuccess('Product created successfully');
      setForm({ name: '', description: '', price: '', stock: '' });
    } catch (err: unknown) {
      const maybeAxios = err as { response?: { data?: unknown } };
      const data = maybeAxios?.response?.data;

      let detail = 'Failed to create product';
      if (data && typeof data === 'object' && 'detail' in data && typeof (data as { detail?: unknown }).detail === 'string') {
        detail = (data as { detail: string }).detail;
      } else if (Array.isArray(data)) {
        const first = data[0];
        if (first && typeof first === 'object' && 'msg' in first && typeof (first as { msg?: unknown }).msg === 'string') {
          detail = (first as { msg: string }).msg;
        }
      }

      setError(detail);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="card" style={{ maxWidth: 720, margin: '0 auto' }}>
      <div className="cardInner">
        <div className="pageTitle">Admin: create product</div>
        <div className="muted" style={{ marginBottom: 14 }}>Add an item to the catalog.</div>

        {error && <div className="alert alertError" style={{ marginBottom: 12 }}>{error}</div>}
        {success && <div className="alert alertSuccess" style={{ marginBottom: 12 }}>{success}</div>}

        <form onSubmit={handleSubmit} className="grid" style={{ gap: 12 }}>
          <div className="field">
            <div className="label">Name</div>
            <input
              className="input"
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              required
            />
          </div>

          <div className="field">
            <div className="label">Description</div>
            <textarea
              className="input"
              name="description"
              value={form.description}
              onChange={handleChange}
              rows={4}
            />
          </div>

          <div className="grid" style={{ gridTemplateColumns: 'repeat(12, 1fr)', gap: 12 }}>
            <div className="field" style={{ gridColumn: 'span 6' }}>
              <div className="label">Price</div>
              <input
                className="input"
                type="number"
                name="price"
                value={form.price}
                min="0"
                step="0.01"
                onChange={handleChange}
                required
              />
            </div>
            <div className="field" style={{ gridColumn: 'span 6' }}>
              <div className="label">Stock</div>
              <input
                className="input"
                type="number"
                name="stock"
                value={form.stock}
                min="0"
                step="1"
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="button buttonPrimary buttonWide"
          >
            {loading ? 'Creating…' : 'Create product'}
          </button>
        </form>
      </div>
    </div>
  );
}

