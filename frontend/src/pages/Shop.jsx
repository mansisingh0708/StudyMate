import React, { useState, useEffect } from 'react';
import { booksService } from '../api';
import { Search, ShoppingCart, BookOpen, Star, X, CheckCircle2, Truck, ShieldCheck, Clock, CreditCard, ChevronRight, MapPin, Receipt } from 'lucide-react';

const Shop = () => {
    const [books, setBooks] = useState([]);
    const [query, setQuery] = useState('');
    const [loading, setLoading] = useState(false);
    const [selectedBook, setSelectedBook] = useState(null);

    // E-commerce State
    const [cart, setCart] = useState([]);
    const [isCartOpen, setIsCartOpen] = useState(false);
    const [checkoutStep, setCheckoutStep] = useState(null); // 'shipping', 'payment', 'processing', 'success'
    const [shippingData, setShippingData] = useState({ name: '', address: '', city: '', zip: '' });
    const [paymentData, setPaymentData] = useState({ number: '', expiry: '', cvc: '' });

    const normalizeOpenLibraryBooks = (docs) => {
        if (!docs) return [];
        return docs.filter(b => b.title && b.cover_i).map(b => ({
            id: b.key,
            volumeInfo: {
                title: b.title,
                authors: b.author_name || ['Open Library Contributor'],
                description: "A highly-rated technical resource from Open Library.",
                imageLinks: { thumbnail: `https://covers.openlibrary.org/b/id/${b.cover_i}-L.jpg` }
            },
            price: null
        }));
    };

    useEffect(() => {
        setLoading(true);
        booksService.getPopular().then(res => {
            setBooks(normalizeOpenLibraryBooks(res.data?.docs));
            setLoading(false);
        }).catch((err) => {
            console.error("Failed to load books from OpenLibrary: ", err);
            setBooks([]);
            setLoading(false);
        });
    }, []);

    const handleSearch = (e) => {
        if (e) e.preventDefault();
        setLoading(true);
        booksService.search(query).then(res => {
            setBooks(normalizeOpenLibraryBooks(res.data?.docs));
            setLoading(false);
        }).catch((err) => {
            console.error("Failed to search books on OpenLibrary: ", err);
            setBooks([]);
            setLoading(false);
        });
    };

    const addToCart = (item) => {
        if (!cart.find(i => i.id === item.id)) {
            setCart([...cart, item]);
        }
        setSelectedBook(null);
        setIsCartOpen(true);
    };

    const removeFromCart = (id) => {
        setCart(cart.filter(item => item.id !== id));
    };

    const totalPrice = cart.length * 12.99;

    const handleCheckoutNext = () => {
        if (checkoutStep === 'shipping') {
            if (!shippingData.name || !shippingData.address || !shippingData.city || !shippingData.zip) {
                alert("Please fill in all shipping details.");
                return;
            }
            setCheckoutStep('payment');
        } else if (checkoutStep === 'payment') {
            if (!paymentData.number || !paymentData.expiry || !paymentData.cvc) {
                alert("Please fully enter your payment details.");
                return;
            }
            setCheckoutStep('processing');
            setTimeout(() => {
                setCheckoutStep('success');
                setCart([]);
            }, 3000);
        }
    };

    const getDeliveryDate = () => {
        const date = new Date();
        date.setDate(date.getDate() + 4);
        return date.toLocaleDateString([], { weekday: 'long', month: 'short', day: 'numeric' });
    };

    return (
        <>
            <div className="container animate-fade-in" style={{ paddingBottom: '100px' }}>
                {/* Header Section */}
                <header style={{ marginBottom: '4rem', textAlign: 'center' }}>
                    <h1 style={{ fontSize: '3rem', marginBottom: '1rem' }}>
                        The <span className="gradient-text">Bookstore</span>
                    </h1>
                    <p style={{ color: 'var(--color-text-dim)', marginBottom: '3rem', maxWidth: '600px', margin: '0 auto 2.5rem' }}>
                        Access the best programming resources to accelerate your learning journey.
                    </p>

                    <form onSubmit={handleSearch} style={{
                        display: 'flex', gap: '0.75rem', maxWidth: '700px', margin: '0 auto',
                        padding: '0.5rem', background: 'var(--color-bg-alt)', borderRadius: '1rem',
                        border: '1px solid var(--color-glass-border)'
                    }}>
                        <div style={{ flex: 1, position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <Search style={{ position: 'absolute', left: '1.25rem', color: 'var(--color-text-dim)' }} size={20} />
                            <input
                                type="text"
                                placeholder="Search for books by topic, title, or author..."
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                style={{
                                    width: '100%', padding: '1rem 1rem 1rem 3.5rem', borderRadius: '0.75rem',
                                    border: 'none', background: 'transparent', color: 'white', fontSize: '1rem', outline: 'none'
                                }}
                            />
                        </div>
                        <button type="submit" className="btn btn-primary" style={{ padding: '0 2rem' }}>Search</button>
                    </form>
                </header>

                {loading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '2.5rem' }}>
                        {[1, 2, 3, 4].map(i => <div key={i} className="glass-card" style={{ height: '450px', opacity: 0.5 }}></div>)}
                    </div>
                ) : books.length === 0 ? (
                    <div style={{ textAlign: 'center', padding: '4rem', color: 'var(--color-text-dim)' }}>
                        <BookOpen size={48} style={{ margin: '0 auto 1rem', opacity: 0.5 }} />
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '0.5rem', color: 'white' }}>No books found</h2>
                        <p>Google Books API rate limit reached or no results for your query.<br />Try searching for something else or wait a moment.</p>
                    </div>
                ) : (
                    <div className="grid">
                        {books.map(item => {
                            const book = item.volumeInfo;
                            return (
                                <div key={item.id} className="glass-card book-card-hover" style={{
                                    display: 'flex', flexDirection: 'column', overflow: 'hidden', height: '100%', cursor: 'pointer'
                                }} onClick={() => setSelectedBook(item)}>
                                    <div style={{
                                        height: '320px', background: 'rgba(255,255,255,0.03)',
                                        display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '2rem', position: 'relative'
                                    }}>
                                        <img
                                            src={book.imageLinks?.thumbnail?.replace('http:', 'https:') || 'https://via.placeholder.com/128x192?text=No+Cover'}
                                            alt={book.title}
                                            style={{ height: '100%', width: 'auto', objectFit: 'contain', borderRadius: '8px', boxShadow: '0 20px 40px rgba(0,0,0,0.4)' }}
                                        />
                                    </div>

                                    <div style={{ padding: '1.5rem', flex: 1, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                                        <div>
                                            <h3 style={{ fontSize: '1.25rem', marginBottom: '0.4rem', lineHeight: '1.3' }}>
                                                {book.title.length > 50 ? book.title.substring(0, 50) + '...' : book.title}
                                            </h3>
                                            <span className="gradient-text" style={{ fontSize: '0.85rem', fontWeight: '800' }}>
                                                {book.authors?.[0] || 'Unknown Author'}
                                            </span>
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: '#fbbf24' }}>
                                            <Star size={14} fill="#fbbf24" />
                                            <span style={{ color: 'var(--color-text-dim)', fontSize: '0.8rem' }}>4.8 (1.2k reviews)</span>
                                        </div>

                                        <div style={{
                                            marginTop: 'auto', display: 'flex', justifyContent: 'space-between',
                                            alignItems: 'center', paddingTop: '1rem', borderTop: '1px solid var(--color-glass-border)'
                                        }}>
                                            <span style={{ fontSize: '1.25rem', fontWeight: '800', color: 'white' }}>$12.99</span>
                                            <button
                                                onClick={(e) => { e.stopPropagation(); addToCart(item); }}
                                                className="btn btn-primary"
                                                style={{ padding: '0.6rem 1.2rem', borderRadius: '10px' }}
                                            >
                                                <ShoppingCart size={18} /> Buy
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Floating Cart Button */}
            {cart.length > 0 && !checkoutStep && (
                <div className="cart-floating-btn animate-pulse-neon" onClick={() => setIsCartOpen(true)}>
                    <ShoppingCart size={30} />
                    <div className="cart-badge">{cart.length}</div>
                </div>
            )}

            {/* Cart Sidebar/Drawer */}
            {isCartOpen && !checkoutStep && (
                <div className="modal-overlay" onClick={() => setIsCartOpen(false)}>
                    <div className="glass-card" style={{ width: '100%', maxWidth: '450px', height: '100vh', position: 'fixed', right: 0, top: 0, borderRadius: 0, padding: '2.5rem', display: 'flex', flexDirection: 'column' }} onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2.5rem' }}>
                            <h2 style={{ fontSize: '1.75rem' }}>Your <span className="gradient-text">Cart</span></h2>
                            <button onClick={() => setIsCartOpen(false)} style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}><X size={24} /></button>
                        </div>

                        <div className="custom-scrollbar" style={{ flex: 1, overflowY: 'auto', marginBottom: '2rem' }}>
                            {cart.length === 0 ? (
                                <div style={{ textAlign: 'center', marginTop: '4rem', color: 'var(--color-text-dim)' }}>
                                    <ShoppingCart size={60} style={{ opacity: 0.2, marginBottom: '1rem' }} />
                                    <p>Your cart is empty</p>
                                </div>
                            ) : (
                                cart.map(item => (
                                    <div key={item.id} style={{ display: 'flex', gap: '1.25rem', marginBottom: '1.5rem', paddingBottom: '1.5rem', borderBottom: '1px solid var(--color-glass-border)' }}>
                                        <img src={item.volumeInfo.imageLinks?.thumbnail} alt="" style={{ width: '60px', height: '90px', borderRadius: '6px', objectFit: 'cover' }} />
                                        <div style={{ flex: 1 }}>
                                            <h4 style={{ fontSize: '1rem', marginBottom: '0.25rem', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{item.volumeInfo.title}</h4>
                                            <p style={{ fontSize: '0.85rem', color: 'var(--color-text-dim)', marginBottom: '0.5rem' }}>$12.99</p>
                                            <button onClick={() => removeFromCart(item.id)} style={{ background: 'none', border: 'none', color: '#ff4444', fontSize: '0.8rem', cursor: 'pointer', padding: 0 }}>Remove</button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>

                        {cart.length > 0 && (
                            <div style={{ background: 'var(--color-bg-alt)', padding: '2rem', borderRadius: '1.5rem', border: '1px solid var(--color-glass-border)' }}>
                                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1.5rem' }}>
                                    <span style={{ color: 'var(--color-text-dim)' }}>Total Amount</span>
                                    <span style={{ fontSize: '1.5rem', fontWeight: '800' }}>${totalPrice.toFixed(2)}</span>
                                </div>
                                <button onClick={() => setCheckoutStep('shipping')} className="btn btn-primary" style={{ width: '100%', padding: '1.25rem' }}>
                                    Proceed to Checkout <ChevronRight size={20} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Checkout Modal */}
            {checkoutStep && (
                <div className="modal-overlay">
                    <div className="checkout-modal animate-fade-in" onClick={e => e.stopPropagation()}>
                        {checkoutStep !== 'success' && checkoutStep !== 'processing' && (
                            <button className="close-btn" onClick={() => setCheckoutStep(null)}><X size={24} /></button>
                        )}

                        <div className="checkout-steps">
                            <div className={`step-indicator ${checkoutStep === 'shipping' ? 'active' : ''}`}>1</div>
                            <div className={`step-indicator ${checkoutStep === 'payment' ? 'active' : ''}`}>2</div>
                            <div className={`step-indicator ${checkoutStep === 'success' ? 'active' : ''}`}><CheckCircle2 size={24} /></div>
                        </div>

                        {checkoutStep === 'shipping' && (
                            <div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '2rem', textAlign: 'center' }}>Shipping <span className="gradient-text">Details</span></h2>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--color-text-dim)' }}>Full Name</label>
                                        <input type="text" className="input-field" placeholder="John Doe" value={shippingData.name} onChange={e => setShippingData({ ...shippingData, name: e.target.value })} />
                                    </div>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--color-text-dim)' }}>Shipping Address</label>
                                        <div style={{ position: 'relative' }}>
                                            <MapPin style={{ position: 'absolute', left: '1.25rem', top: '1.25rem', color: 'var(--color-text-dim)' }} size={20} />
                                            <input type="text" className="input-field" style={{ paddingLeft: '3.5rem' }} placeholder="123 Neon Street" value={shippingData.address} onChange={e => setShippingData({ ...shippingData, address: e.target.value })} />
                                        </div>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--color-text-dim)' }}>City</label>
                                        <input type="text" className="input-field" placeholder="New York" value={shippingData.city} onChange={e => setShippingData({ ...shippingData, city: e.target.value })} />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', marginBottom: '0.75rem', fontSize: '0.9rem', color: 'var(--color-text-dim)' }}>ZIP Code</label>
                                        <input type="text" className="input-field" placeholder="10001" value={shippingData.zip} onChange={e => setShippingData({ ...shippingData, zip: e.target.value })} />
                                    </div>
                                </div>
                                <button onClick={handleCheckoutNext} className="btn btn-primary" style={{ width: '100%', marginTop: '3rem', padding: '1.25rem' }}>
                                    Continue to Payment <ChevronRight size={20} />
                                </button>
                            </div>
                        )}

                        {checkoutStep === 'payment' && (
                            <div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '2.5rem', textAlign: 'center' }}>Secure <span className="gradient-text">Payment</span></h2>

                                <div className="payment-card animate-float">
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                                        <div className="card-chip"></div>
                                        <CreditCard size={32} style={{ color: 'rgba(255,255,255,0.5)' }} />
                                    </div>
                                    <div className="card-number">{paymentData.number || '•••• •••• •••• ••••'}</div>
                                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)' }}>CARD HOLDER<br /><span style={{ fontSize: '0.9rem', color: 'white' }}>{shippingData.name.toUpperCase() || 'STUDYMATE USER'}</span></div>
                                        <div style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.6)', textAlign: 'right' }}>EXPIRES<br /><span style={{ fontSize: '0.9rem', color: 'white' }}>{paymentData.expiry || 'MM/YY'}</span></div>
                                    </div>
                                </div>

                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                                    <div style={{ gridColumn: 'span 2' }}>
                                        <input
                                            type="text"
                                            className="input-field"
                                            placeholder="Card Number (12 digits)"
                                            value={paymentData.number}
                                            onChange={e => {
                                                const val = e.target.value.replace(/\D/g, '').substring(0, 12);
                                                const formatted = val.match(/.{1,4}/g)?.join(' ') || val;
                                                setPaymentData({ ...paymentData, number: formatted });
                                            }}
                                        />
                                    </div>
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="MM/YY"
                                        value={paymentData.expiry}
                                        onChange={e => {
                                            const val = e.target.value.replace(/\D/g, '').substring(0, 4);
                                            let formatted = val;
                                            if (val.length > 2) {
                                                formatted = val.substring(0, 2) + '/' + val.substring(2);
                                            }
                                            setPaymentData({ ...paymentData, expiry: formatted });
                                        }}
                                    />
                                    <input
                                        type="text"
                                        className="input-field"
                                        placeholder="CVC"
                                        value={paymentData.cvc}
                                        onChange={e => {
                                            const val = e.target.value.replace(/\D/g, '').substring(0, 3);
                                            setPaymentData({ ...paymentData, cvc: val });
                                        }}
                                    />
                                </div>

                                <button onClick={handleCheckoutNext} className="btn btn-primary" style={{ width: '100%', marginTop: '3rem', padding: '1.25rem' }}>
                                    Pay ${totalPrice.toFixed(2)} <ShieldCheck size={20} />
                                </button>
                            </div>
                        )}

                        {checkoutStep === 'processing' && (
                            <div style={{ textAlign: 'center', padding: '4rem 0' }}>
                                <div className="animate-spin" style={{ margin: '0 auto 2rem', width: '80px', height: '80px', border: '4px solid rgba(255,0,127,0.1)', borderTopColor: 'var(--color-primary)', borderRadius: '50%' }}></div>
                                <h2 style={{ fontSize: '2rem', marginBottom: '1rem' }}>Syncing <span className="gradient-text">Transaction</span></h2>
                                <p style={{ color: 'var(--color-text-dim)' }}>Securing your learning journey. This won't take long...</p>
                            </div>
                        )}

                        {checkoutStep === 'success' && (
                            <div style={{ textAlign: 'center', padding: '2rem 0' }}>
                                <div style={{ width: '100px', height: '100px', background: 'rgba(16, 185, 129, 0.1)', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#10b981', margin: '0 auto 2rem' }}>
                                    <CheckCircle2 size={60} />
                                </div>
                                <h2 style={{ fontSize: '2.5rem', marginBottom: '1.5rem' }}>Order <span className="gradient-text">Confirmed!</span></h2>
                                <div className="glass-card" style={{ padding: '2rem', background: 'var(--color-bg-alt)', marginBottom: '3rem', textAlign: 'left' }}>
                                    <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
                                        <Receipt style={{ color: 'var(--color-primary)' }} />
                                        <span>Order #SM-{Math.floor(Math.random() * 10000)}</span>
                                    </div>
                                    <p style={{ color: 'var(--color-text-dim)', fontSize: '0.9rem' }}>Books will be delivered to:</p>
                                    <p style={{ fontWeight: '600', marginBottom: '1.5rem' }}>{shippingData.address}, {shippingData.city}</p>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', borderTop: '1px solid var(--color-glass-border)', paddingTop: '1.5rem' }}>
                                        <span style={{ color: 'var(--color-text-dim)' }}>Estimated Delivery</span>
                                        <span style={{ fontWeight: '800', color: '#00e5ff' }}>{getDeliveryDate()}</span>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '1rem' }}>
                                    <button onClick={() => setCheckoutStep(null)} className="btn btn-primary" style={{ flex: 1 }}>Continue Learning</button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {/* Book Details Modal */}
            {selectedBook && !isCartOpen && !checkoutStep && (
                <div className="modal-overlay" onClick={() => setSelectedBook(null)}>
                    <div className="glass-card modal-content" onClick={e => e.stopPropagation()}>
                        <button className="close-btn" onClick={() => setSelectedBook(null)}><X size={24} /></button>
                        <div className="modal-grid">
                            <div className="modal-image-container">
                                <img src={selectedBook.volumeInfo.imageLinks?.thumbnail?.replace('http:', 'https:') || 'https://via.placeholder.com/200x300?text=No+Cover'} alt={selectedBook.volumeInfo.title} />
                                <div className="delivery-badge"><Truck size={18} /> <span>Delivery by {getDeliveryDate()}</span></div>
                            </div>
                            <div className="modal-info">
                                <h1 style={{ fontSize: '2rem', lineHeight: '1.2' }}>{selectedBook.volumeInfo.title}</h1>
                                <span className="gradient-text" style={{ fontWeight: '800', fontSize: '1.1rem' }}>by {selectedBook.volumeInfo.authors?.join(', ') || 'Unknown'}</span>
                                <div style={{ display: 'flex', gap: '1.5rem', margin: '1rem 0' }}>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: '#10b981' }}><ShieldCheck size={20} /> <span style={{ fontWeight: '600' }}>In Stock</span></div>
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', color: 'var(--color-text-dim)' }}><Clock size={20} /> <span style={{ fontWeight: '600' }}>Fast Shipping</span></div>
                                </div>
                                <div className="description-container custom-scrollbar">
                                    <p>{selectedBook.volumeInfo.description?.replace(/<[^>]*>?/gm, '') || "Experience a comprehensive guide with simplified explanations and practical examples designed for students and professionals alike."}</p>
                                </div>
                                <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: '2rem', paddingTop: '2rem', borderTop: '1px solid var(--color-glass-border)' }}>
                                    <div><span style={{ display: 'block', fontSize: '0.85rem', color: 'var(--color-text-dim)' }}>Price</span><span style={{ fontSize: '2rem', fontWeight: '800' }}>$12.99</span></div>
                                    <button onClick={() => addToCart(selectedBook)} className="btn btn-primary" style={{ flex: 1, padding: '1.25rem', fontSize: '1.1rem' }}>Add to Cart <ShoppingCart size={20} /></button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <style>{`
                .modal-overlay { position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.8); backdrop-filter: blur(8px); display: flex; justify-content: center; align-items: center; z-index: 2000; padding: 2rem; }
                .modal-content { width: 100%; max-width: 1000px; max-height: 90vh; padding: 3rem; position: relative; overflow: hidden; background: rgba(18, 18, 22, 0.95); }
                .modal-grid { display: grid; grid-template-columns: 350px 1fr; gap: 3rem; height: 100%; }
                .modal-image-container img { width: 100%; border-radius: 12px; box-shadow: 0 30px 60px rgba(0,0,0,0.5); }
                .delivery-badge { margin-top: 1.5rem; padding: 1rem; background: var(--color-bg-alt); border-radius: 12px; display: flex; align-items: center; gap: 1rem; color: var(--color-text-dim); border: 1px solid var(--color-glass-border); }
                .description-container { max-height: 200px; overflow-y: auto; color: var(--color-text-dim); line-height: 1.8; margin: 1rem 0; padding-right: 1rem; }
                .close-btn { position: absolute; top: 1.5rem; right: 1.5rem; background: none; border: none; color: white; cursor: pointer; }
                @media (max-width: 900px) { .modal-grid { grid-template-columns: 1fr; overflow-y: auto; } .modal-content { padding: 2rem; } .modal-image-container img { max-width: 200px; margin: 0 auto; display: block; } }
            `}</style>
        </>
    );
};

export default Shop;
