import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './App.css';

// Configure axios defaults for CORS
axios.defaults.baseURL = 'http://localhost:8000';
axios.defaults.headers.common['Content-Type'] = 'application/json';

function App() {
     const [products, setProducts] = useState([]);
     const [formData, setFormData] = useState({
          name: '',
          price: '',
          description: '',
          quantity: ''
     });
     const [editingId, setEditingId] = useState(null);
     const [searchTerm, setSearchTerm] = useState('');
     const [loading, setLoading] = useState(true);
     const [error, setError] = useState(null);

     const API_URL = 'http://localhost:8000/products';

     useEffect(() => {
          fetchProducts();
     }, []);

     const fetchProducts = async () => {
          try {
               setLoading(true);
               const response = await axios.get('/products');
               setProducts(response.data);
               setError(null);
          } catch (err) {
               console.error('Error fetching products:', err);
               setError('Failed to load products. Make sure the backend is running.');
          } finally {
               setLoading(false);
          }
     };

     const handleSubmit = async (e) => {
          e.preventDefault();
          try {
               const productData = {
                    name: formData.name,
                    price: parseFloat(formData.price),
                    description: formData.description,
                    quantity: parseInt(formData.quantity)
               };

               if (editingId) {
                    // Update local state for edit (since backend lacks PUT endpoint)
                    setProducts(products.map(p =>
                         p.id === editingId ? { ...productData, id: editingId } : p
                    ));
                    setEditingId(null);
               } else {
                    // Create new product via API
                    const newId = products.length > 0 ? Math.max(...products.map(p => p.id)) + 1 : 1;
                    const newProduct = { ...productData, id: newId };
                    await axios.post(API_URL, newProduct);
                    setProducts([...products, newProduct]);
               }

               setFormData({ name: '', price: '', description: '', quantity: '' });
          } catch (err) {
               console.error('Error saving product:', err);
               setError('Failed to save product.');
          }
     };

     const handleEdit = (product) => {
          setFormData({
               name: product.name,
               price: product.price.toString(),
               description: product.description,
               quantity: product.quantity.toString()
          });
          setEditingId(product.id);
     };

     const handleDelete = async (id) => {
          try {
               // Since backend lacks DELETE endpoint, we manage locally
               // Uncomment below when DELETE endpoint is available:
               // await axios.delete(`${API_URL}/${id}`);
               setProducts(products.filter(p => p.id !== id));
          } catch (err) {
               console.error('Error deleting product:', err);
               setError('Failed to delete product.');
          }
     };

     const handleCancel = () => {
          setEditingId(null);
          setFormData({ name: '', price: '', description: '', quantity: '' });
     };

     // Filter products based on search
     const filteredProducts = products.filter(product =>
          product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          product.description.toLowerCase().includes(searchTerm.toLowerCase())
     );

     // Calculate total inventory value
     const totalValue = products.reduce((sum, p) => sum + (p.price * p.quantity), 0);
     const totalQuantity = products.reduce((sum, p) => sum + p.quantity, 0);

     return (
          <div className="App">
               <header className="App-header">
                    <h1>🛒 Product Inventory</h1>
                    <p>Manage your products with ease</p>
               </header>

               <main className="main-content">
                    {/* Stats Cards */}
                    <div className="stats-container">
                         <div className="stat-card">
                              <span className="stat-number">{products.length}</span>
                              <span className="stat-label">Total Products</span>
                         </div>
                         <div className="stat-card">
                              <span className="stat-number">{totalQuantity}</span>
                              <span className="stat-label">Total Quantity</span>
                         </div>
                         <div className="stat-card">
                              <span className="stat-number">${totalValue.toFixed(2)}</span>
                              <span className="stat-label">Inventory Value</span>
                         </div>
                    </div>

                    {/* Error Message */}
                    {error && (
                         <div className="error-message">
                              {error}
                              <button onClick={() => setError(null)}>×</button>
                         </div>
                    )}

                    {/* Search Bar */}
                    <div className="search-container">
                         <input
                              type="text"
                              placeholder="🔍 Search products..."
                              value={searchTerm}
                              onChange={(e) => setSearchTerm(e.target.value)}
                              className="search-input"
                         />
                    </div>

                    {/* Form Section */}
                    <div className="form-section">
                         <h2>{editingId ? '✏️ Edit Product' : '➕ Add New Product'}</h2>
                         <form onSubmit={handleSubmit} className="product-form">
                              <div className="form-row">
                                   <div className="form-group">
                                        <label htmlFor="name">Product Name</label>
                                        <input
                                             id="name"
                                             type="text"
                                             placeholder="Enter product name"
                                             value={formData.name}
                                             onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                             required
                                        />
                                   </div>
                                   <div className="form-group">
                                        <label htmlFor="price">Price ($)</label>
                                        <input
                                             id="price"
                                             type="number"
                                             step="0.01"
                                             min="0"
                                             placeholder="0.00"
                                             value={formData.price}
                                             onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                                             required
                                        />
                                   </div>
                              </div>
                              <div className="form-row">
                                   <div className="form-group">
                                        <label htmlFor="description">Description</label>
                                        <input
                                             id="description"
                                             type="text"
                                             placeholder="Enter product description"
                                             value={formData.description}
                                             onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                             required
                                        />
                                   </div>
                                   <div className="form-group">
                                        <label htmlFor="quantity">Quantity</label>
                                        <input
                                             id="quantity"
                                             type="number"
                                             min="0"
                                             placeholder="0"
                                             value={formData.quantity}
                                             onChange={(e) => setFormData({ ...formData, quantity: e.target.value })}
                                             required
                                        />
                                   </div>
                              </div>
                              <div className="form-actions">
                                   <button type="submit" className="btn-primary">
                                        {editingId ? '💾 Update Product' : '➕ Add Product'}
                                   </button>
                                   {editingId && (
                                        <button type="button" className="btn-secondary" onClick={handleCancel}>
                                             ❌ Cancel
                                        </button>
                                   )}
                              </div>
                         </form>
                    </div>

                    {/* Products Table */}
                    <div className="table-section">
                         <h2>📦 Product List</h2>
                         {loading ? (
                              <div className="loading">Loading products...</div>
                         ) : filteredProducts.length === 0 ? (
                              <div className="empty-state">
                                   {searchTerm ? (
                                        <p>No products found matching "{searchTerm}"</p>
                                   ) : (
                                        <p>No products yet. Add your first product above!</p>
                                   )}
                              </div>
                         ) : (
                              <table className="products-table">
                                   <thead>
                                        <tr>
                                             <th>ID</th>
                                             <th>Name</th>
                                             <th>Description</th>
                                             <th>Price</th>
                                             <th>Qty</th>
                                             <th>Total</th>
                                             <th>Actions</th>
                                        </tr>
                                   </thead>
                                   <tbody>
                                        {filteredProducts.map((product) => (
                                             <tr key={product.id}>
                                                  <td>#{product.id}</td>
                                                  <td className="product-name">{product.name}</td>
                                                  <td className="product-desc">{product.description}</td>
                                                  <td className="product-price">${product.price.toFixed(2)}</td>
                                                  <td className="product-qty">
                                                       <span className={`qty-badge ${product.quantity < 10 ? 'low-stock' : ''}`}>
                                                            {product.quantity}
                                                       </span>
                                                  </td>
                                                  <td className="product-total">${(product.price * product.quantity).toFixed(2)}</td>
                                                  <td className="actions">
                                                       <button
                                                            className="btn-edit"
                                                            onClick={() => handleEdit(product)}
                                                            title="Edit product"
                                                       >
                                                            ✏️ Edit
                                                       </button>
                                                       <button
                                                            className="btn-delete"
                                                            onClick={() => handleDelete(product.id)}
                                                            title="Delete product"
                                                       >
                                                            🗑️ Delete
                                                       </button>
                                                  </td>
                                             </tr>
                                        ))}
                                   </tbody>
                              </table>
                         )}
                    </div>
               </main>

               <footer className="App-footer">
                    <p>Product Inventory Management System</p>
               </footer>
          </div>
     );
}

export default App;
