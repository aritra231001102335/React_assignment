import { useEffect, useState } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { Link, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import { addToCart, applyCoupon, clearCart, removeFromCart, selectCartCount, selectCartItems, selectCartTotals, setQuantity } from './features/cart/cartSlice.js'
import { signIn, signOut } from './features/auth/authSlice.js'
import { fetchProducts, productSelectors, selectProductCategories, selectVisibleProducts, setCategory, setMaxPrice, setSearch, setSort } from './features/products/productsSlice.js'
import { placeOrder } from './features/orders/ordersSlice.js'

const money = (value) => `$${value.toFixed(2)}`

function Header() {
  const count = useSelector(selectCartCount)
  const user = useSelector((state) => state.auth.user)
  const dispatch = useDispatch()
  return (
    <header className="topbar">
      <Link className="brand" to="/"><span className="brand-mark">c.</span><span>common<span className="brand-light">goods</span></span></Link>
      <nav><Link to="/">Shop</Link><Link to="/orders">Orders</Link></nav>
      <div className="header-actions">
        {user ? <><span className="welcome">Hi, {user.name.split(' ')[0]}</span><button className="text-button" onClick={() => dispatch(signOut())}>Sign out</button></> : <Link className="text-button" to="/login">Sign in</Link>}
        <Link className="cart-link" to="/cart">Bag <span>{count}</span></Link>
      </div>
    </header>
  )
}

function ProductCard({ product, onOpen }) {
  const dispatch = useDispatch()
  return (
    <article className="product-card">
      <button className="product-image" onClick={() => onOpen(product)} aria-label={`View ${product.title}`}>
        <img src={product.image} alt={product.title} loading="lazy" />
        <span className="quick-view">Quick view ↗</span>
      </button>
      <div className="product-meta"><span>{product.category}</span><span>★ {product.rating.rate}</span></div>
      <button className="product-title" onClick={() => onOpen(product)}>{product.title}</button>
      <div className="product-buy"><strong>{money(product.price)}</strong><button className="add-button" onClick={() => dispatch(addToCart(product))}>Add to bag <span>+</span></button></div>
    </article>
  )
}

function ProductDialog({ product, onClose }) {
  const dispatch = useDispatch()
  if (!product) return null
  return (
    <div className="overlay" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="product-dialog">
        <button className="dialog-close" onClick={onClose} aria-label="Close">×</button>
        <div className="dialog-image"><img src={product.image} alt={product.title} /></div>
        <div className="dialog-copy"><span className="eyebrow">{product.category} · ★ {product.rating.rate} ({product.rating.count} reviews)</span><h2>{product.title}</h2><p>{product.description}</p><strong className="dialog-price">{money(product.price)}</strong><button className="primary-button" onClick={() => { dispatch(addToCart(product)); onClose() }}>Add to bag <span>→</span></button></div>
      </section>
    </div>
  )
}

function Shop() {
  const dispatch = useDispatch()
  const products = useSelector(selectVisibleProducts)
  const allProducts = useSelector(productSelectors.selectAll)
  const categories = useSelector(selectProductCategories)
  const { status, error, search, category, sort, maxPrice } = useSelector((state) => state.products)
  const [detail, setDetail] = useState(null)
  useEffect(() => { if (status === 'idle') dispatch(fetchProducts()) }, [dispatch, status])
  return (
    <>
      <section className="hero"><div className="hero-copy"><span className="eyebrow">Good things, thoughtfully found</span><h1>Everyday life,<br /><em>made a little better.</em></h1><p>Useful pieces, lovely details, and the little things that make a house feel like yours.</p><a className="hero-link" href="#shop">Explore the collection <span>↓</span></a></div><div className="hero-art"><div className="hero-circle"></div><div className="hero-caption">THE SLOW<br />LIVING EDIT<br /><span>№ 01 / 2025</span></div><div className="hero-sticker">FIND<br />YOUR<br />EVERYDAY</div></div></section>
      <section className="shop-section" id="shop">
        <div className="section-heading"><div><span className="eyebrow">The collection</span><h2>Considered essentials<span className="period">.</span></h2></div><span className="result-count">{allProducts.length ? `${products.length} pieces` : 'New season, new favourites'}</span></div>
        <div className="shop-toolbar"><div className="category-list">{categories.map((item) => <button key={item} className={category === item ? 'category active' : 'category'} onClick={() => dispatch(setCategory(item))}>{item}</button>)}</div><div className="filters"><label className="search-field"><span>⌕</span><input value={search} onChange={(event) => dispatch(setSearch(event.target.value))} placeholder="Find something..." /></label><label className="sort-field"><span>Sort</span><select value={sort} onChange={(event) => dispatch(setSort(event.target.value))}><option value="featured">Featured</option><option value="price-low">Price: low to high</option><option value="price-high">Price: high to low</option><option value="rating">Top rated</option></select></label><label className="price-field"><span>Max {money(maxPrice)}</span><input type="range" min="0" max="1000" step="10" value={maxPrice} onChange={(event) => dispatch(setMaxPrice(event.target.value))} aria-label="Maximum price" /></label></div></div>
        {status === 'loading' && <div className="state-message"><span className="spinner"></span><h3>Finding the good stuff...</h3><p>Loading the collection from Fake Store API</p></div>}
        {status === 'failed' && <div className="state-message state-error"><h3>We couldn't load the collection.</h3><p>{error}</p><button className="outline-button" onClick={() => dispatch(fetchProducts())}>Try again</button></div>}
        {status === 'succeeded' && products.length === 0 && <div className="state-message"><h3>No pieces found.</h3><p>Try another search or loosen your filters.</p><button className="outline-button" onClick={() => { dispatch(setSearch('')); dispatch(setCategory('All')); dispatch(setMaxPrice(1000)) }}>Clear filters</button></div>}
        {status === 'succeeded' && products.length > 0 && <div className="product-grid">{products.map((product) => <ProductCard key={product.id} product={product} onOpen={setDetail} />)}</div>}
      </section>
      <section className="promise-strip"><span>✳ Curated for daily living</span><span>✳ Easy, considered shopping</span><span>✳ Good finds, good feelings</span></section>
      <ProductDialog product={detail} onClose={() => setDetail(null)} />
    </>
  )
}

function Cart() {
  const dispatch = useDispatch()
  const items = useSelector(selectCartItems)
  const totals = useSelector(selectCartTotals)
  const { coupon, couponError } = useSelector((state) => state.cart)
  const [couponDraft, setCouponDraft] = useState(coupon)
  useEffect(() => setCouponDraft(coupon), [coupon])
  return (
    <main className="page-shell"><div className="page-title"><span className="eyebrow">Your selection</span><h1>Your bag<span className="period">.</span></h1></div>
      {items.length === 0 ? <div className="empty-state"><div className="empty-icon">♡</div><h2>Your bag is taking a breather.</h2><p>It's a good time to find something lovely.</p><Link className="primary-button" to="/">Explore the collection <span>→</span></Link></div> : <div className="cart-layout"><div className="cart-items">{items.map((item) => <article className="cart-item" key={item.id}><div className="cart-thumb"><img src={item.image} alt={item.title} /></div><div className="cart-description"><h3>{item.title}</h3><span>{money(item.price)} each</span><button className="text-button remove-button" onClick={() => dispatch(removeFromCart(item.id))}>Remove</button></div><div className="quantity-control"><button aria-label="Decrease quantity" onClick={() => dispatch(setQuantity({ id: item.id, quantity: item.quantity - 1 }))}>−</button><span>{item.quantity}</span><button aria-label="Increase quantity" onClick={() => dispatch(setQuantity({ id: item.id, quantity: item.quantity + 1 }))}>+</button></div><strong>{money(item.price * item.quantity)}</strong></article>)}</div><aside className="order-summary"><h2>Order summary</h2><div className="coupon-entry"><label htmlFor="coupon">A little thank you</label><div><input id="coupon" value={couponDraft} placeholder="Enter code" onChange={(event) => setCouponDraft(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && dispatch(applyCoupon(couponDraft))} /><button onClick={() => dispatch(applyCoupon(couponDraft))}>Apply</button></div>{couponError && <p className="field-error">{couponError}</p>}{coupon && <p className="coupon-success">{coupon} applied — thank you!</p>}</div><div className="summary-line"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div>{totals.discount > 0 && <div className="summary-line discount"><span>Discount</span><span>−{money(totals.discount)}</span></div>}<div className="summary-line"><span>Tax (8%)</span><span>{money(totals.tax)}</span></div><div className="summary-line summary-total"><strong>Total</strong><strong>{money(totals.total)}</strong></div><Link className="primary-button checkout-button" to="/checkout">Continue to checkout <span>→</span></Link><p className="summary-note">Shipping calculated at checkout</p><button className="text-button clear-cart" onClick={() => dispatch(clearCart())}>Clear bag</button></aside></div>}
    </main>
  )
}

function Login() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const { status, error } = useSelector((state) => state.auth)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  async function submit(event) {
    event.preventDefault()
    const result = await dispatch(signIn({ username, password }))
    if (signIn.fulfilled.match(result)) navigate('/checkout')
  }
  return <main className="page-shell"><div className="login-card"><span className="eyebrow">Welcome back</span><h1>Sign in<span className="period">.</span></h1><p>This is a demo session—use any name and password to continue.</p><form onSubmit={submit}><label>Your name or email<input required value={username} onChange={(event) => setUsername(event.target.value)} placeholder="e.g. Alex Morgan" /></label><label>Password<input required type="password" value={password} onChange={(event) => setPassword(event.target.value)} placeholder="Any password works for the demo" /></label>{error && <p className="field-error">{error}</p>}<button className="primary-button" disabled={status === 'loading'}>{status === 'loading' ? 'Signing you in...' : 'Continue'} <span>→</span></button></form></div></main>
}

function ProtectedRoute({ children }) {
  const user = useSelector((state) => state.auth.user)
  return user ? children : <Navigate to="/login" replace />
}

function Checkout() {
  const dispatch = useDispatch()
  const navigate = useNavigate()
  const user = useSelector((state) => state.auth.user)
  const items = useSelector(selectCartItems)
  const totals = useSelector(selectCartTotals)
  const { status, error } = useSelector((state) => state.orders)
  const [email, setEmail] = useState(user?.email || '')
  const [address, setAddress] = useState('')
  if (!items.length) return <Navigate to="/cart" replace />
  async function submit(event) {
    event.preventDefault()
    const result = await dispatch(placeOrder({ customer: user.name, email, address, items, totals }))
    if (placeOrder.fulfilled.match(result)) {
      navigate('/confirmation')
    }
  }
  return <main className="page-shell"><div className="page-title"><span className="eyebrow">One last step</span><h1>Checkout<span className="period">.</span></h1></div><div className="checkout-layout"><form className="checkout-form" onSubmit={submit}><h2>Delivery details</h2><label>Email address<input required type="email" value={email} onChange={(event) => setEmail(event.target.value)} /></label><label>Delivery address<textarea required rows="3" value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Street, city, postal code" /></label><p className="demo-notice">Demo checkout only — no payment information is collected.</p>{error && <p className="field-error">{error}</p>}<button className="primary-button" disabled={status === 'loading'}>{status === 'loading' ? 'Placing your order...' : 'Place order'} <span>→</span></button></form><aside className="order-summary"><h2>In your bag</h2>{items.map((item) => <div className="summary-line" key={item.id}><span>{item.title} × {item.quantity}</span><span>{money(item.price * item.quantity)}</span></div>)}<div className="summary-line"><span>Subtotal</span><span>{money(totals.subtotal)}</span></div><div className="summary-line"><span>Tax</span><span>{money(totals.tax)}</span></div><div className="summary-line summary-total"><strong>Total</strong><strong>{money(totals.total)}</strong></div></aside></div></main>
}

function Confirmation() {
  const dispatch = useDispatch()
  const orderId = useSelector((state) => state.orders.latestOrderId)
  const navigate = useNavigate()
  useEffect(() => { dispatch(clearCart()) }, [dispatch])
  return <main className="page-shell"><div className="confirmation-card"><div className="confirmation-check">✓</div><span className="eyebrow">Thank you for choosing us</span><h1>It's on its way<span className="period">.</span></h1><p>Your demo order has been placed. We hope it makes your everyday a little brighter.</p>{orderId && <p className="order-id">Order reference <strong>{orderId}</strong></p>}<button className="primary-button" onClick={() => navigate('/orders')}>View order history <span>→</span></button></div></main>
}

function Orders() {
  const orders = useSelector((state) => state.orders.items)
  return <main className="page-shell"><div className="page-title"><span className="eyebrow">A little look back</span><h1>Order history<span className="period">.</span></h1></div>{orders.length ? <div className="history-list">{orders.map((order) => <article className="history-card" key={order.id}><div><span className="eyebrow">{new Date(order.placedAt).toLocaleDateString()}</span><h2>{order.id}</h2><p>{order.items.length} different {order.items.length === 1 ? 'find' : 'finds'} · {order.customer}</p></div><strong>{money(order.totals.total)}</strong></article>)}</div> : <div className="empty-state"><h2>No orders just yet.</h2><p>Your next everyday favourite is out there.</p><Link className="primary-button" to="/">Browse the collection <span>→</span></Link></div>}</main>
}

export default function App() {
  return <div className="app"><Header /><Routes><Route path="/" element={<Shop />} /><Route path="/cart" element={<Cart />} /><Route path="/login" element={<Login />} /><Route path="/checkout" element={<ProtectedRoute><Checkout /></ProtectedRoute>} /><Route path="/confirmation" element={<ProtectedRoute><Confirmation /></ProtectedRoute>} /><Route path="/orders" element={<ProtectedRoute><Orders /></ProtectedRoute>} /><Route path="*" element={<Navigate to="/" replace />} /></Routes><footer><Link className="brand" to="/"><span className="brand-mark">c.</span><span>common<span className="brand-light">goods</span></span></Link><span>Thoughtful things for the everyday.</span><span>Redux Toolkit · Assignment 12</span></footer></div>
}
