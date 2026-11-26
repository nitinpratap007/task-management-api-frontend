import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { getCategories, createCategory, deleteCategory } from '../services/api';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorMessage from '../components/ErrorMessage';

function CategoryListPage() {
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  useEffect(() => { fetchCategories(); }, []);

  async function fetchCategories() {
    setLoading(true);
    setError(null);
    try {
      const data = await getCategories();
      setCategories(data.data.categories || []);
    } catch (err) {
      if (err.status === 401) {
        localStorage.removeItem('token');
        navigate('/login');
      } else {
        setError(err.message || 'Failed to load categories');
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e) {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      await createCategory(name.trim());
      setName('');
      await fetchCategories();
    } catch (err) {
      setError(err.message || 'Failed to create category');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!window.confirm('Delete this category? Tasks will be uncategorized.')) return;
    try {
      await deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      setError(err.message || 'Failed to delete category');
    }
  }

  if (loading) return <LoadingSpinner message="Loading categories..." />;
  if (error && categories.length === 0) return <ErrorMessage message={error} onRetry={fetchCategories} />;

  return (
    <div className="task-list-page">
      <Link to="/tasks" className="back-link">← Back to Tasks</Link>
      <h1>My Categories ({categories.length})</h1>
      {error && <ErrorMessage message={error} />}

      <form onSubmit={handleCreate} style={{ marginBottom: '16px', display: 'flex', gap: '8px' }}>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="New category name"
          disabled={saving}
          style={{ flex: 1 }}
        />
        <button type="submit" className="btn btn-primary" disabled={saving}>
          {saving ? 'Adding...' : 'Add'}
        </button>
      </form>

      {categories.length === 0 ? (
        <p>No categories yet. Create one above.</p>
      ) : (
        <ul style={{ listStyle: 'none', padding: 0 }}>
          {categories.map((c) => (
            <li key={c.id} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid #eee' }}>
              <span>{c.name}</span>
              <button className="btn btn-danger" onClick={() => handleDelete(c.id)}>Delete</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export default CategoryListPage;