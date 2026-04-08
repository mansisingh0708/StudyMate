import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Search, Menu, X, BookOpen, Layout, LogOut, User, LogIn } from 'lucide-react';
import { authService } from '../api';

const Navbar = () => {
    const [user, setUser] = useState(authService.getCurrentUser());
    const [isOpen, setIsOpen] = useState(false);
    const [scrolled, setScrolled] = useState(false);
    const [visible, setVisible] = useState(true);
    const [lastScrollY, setLastScrollY] = useState(0);
    const navigate = useNavigate();
    const location = useLocation();
    const isHome = location.pathname === '/';

    const logoutUser = () => {
        authService.logout();
        setUser(null);
        navigate('/login');
    };

    useEffect(() => {
        const handleScroll = () => {
            const currentScrollY = window.scrollY;
            setScrolled(currentScrollY > 50);
        };
        window.addEventListener('scroll', handleScroll, { passive: true });
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    useEffect(() => {
        setIsOpen(false);
    }, [location]);

    const handleLogout = () => {
        authService.logout();
        setUser(null);
        navigate('/');
    };

    const isShop = location.pathname === '/shop';
    const searchPlaceholder = isShop ? "Search for books..." : "Search for rooms...";

    const navLinks = [
        { name: 'Home', path: '/', icon: <Layout size={18} /> },
        { name: 'Bookstore', path: '/shop', icon: <BookOpen size={18} /> },
    ];

    return (
        <nav
            className={`navbar ${(scrolled || !isHome) ? 'solid' : ''}`}
            style={{ transition: 'background 0.3s ease, backdrop-filter 0.3s ease' }}
        >
            <div className="container nav-container">
                <Link to="/" className="nav-logo gradient-text">StudyMate</Link>

                {/* Desktop Nav */}
                <div className="nav-links desktop-only">
                    {navLinks.map(link => (
                        <Link key={link.name} to={link.path} className={`nav-link ${location.pathname === link.path ? 'active' : ''}`}>
                            {link.icon} {link.name}
                        </Link>
                    ))}

                    <div className="nav-search">
                        <Search size={18} className="search-icon" />
                        <input
                            type="text"
                            placeholder={searchPlaceholder}
                            onClick={() => {
                                if (location.pathname !== '/' && location.pathname !== '/shop') {
                                    navigate(isShop ? '/shop' : '/');
                                }
                            }}
                        />
                    </div>

                    {user ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginLeft: '1rem' }}>
                            <div
                                onClick={() => navigate(`/profile/${user.id}`)}
                                style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', cursor: 'pointer' }}
                            >
                                <div className="profile-icon">
                                    <span>{user.username[0].toUpperCase()}</span>
                                </div>
                                <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{user.username}</span>
                            </div>
                            <button onClick={handleLogout} className="btn btn-outline" style={{ padding: '0.5rem', borderRadius: '10px' }}>
                                <LogOut size={18} />
                            </button>
                        </div>
                    ) : (
                        <Link to="/login" className="btn btn-primary" style={{ padding: '0.6rem 1.25rem', fontSize: '0.875rem', marginLeft: '0.5rem', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <LogIn size={18} /> Login
                        </Link>
                    )}
                </div>

                {/* Mobile Menu Button */}
                <button className="mobile-only menu-toggle" onClick={() => setIsOpen(!isOpen)}>
                    {isOpen ? <X size={24} /> : <Menu size={24} />}
                </button>
            </div>

            {/* Mobile Nav */}
            <div className={`nav-menu-mobile ${isOpen ? 'active' : ''}`}>
                <div className="nav-links-mobile">
                    {navLinks.map(link => (
                        <Link key={link.name} to={link.path} className={`nav-link-mobile ${location.pathname === link.path ? 'active' : ''}`}>
                            {link.icon} {link.name}
                        </Link>
                    ))}
                    {user ? (
                        <>
                            <div onClick={() => navigate(`/profile/${user.id}`)} className="nav-link-mobile" style={{ display: 'flex', alignItems: 'center', gap: '1rem', cursor: 'pointer' }}>
                                <div className="profile-icon" style={{ width: '40px', height: '40px' }}>
                                    <span>{user.username[0].toUpperCase()}</span>
                                </div>
                                Profile ({user.username})
                            </div>
                            <button onClick={handleLogout} className="nav-link-mobile" style={{ background: 'none', border: 'none', textAlign: 'left', width: '100%', cursor: 'pointer' }}>
                                <LogOut size={18} /> Logout
                            </button>
                        </>
                    ) : (
                        <Link to="/login" className="nav-link-mobile" style={{ color: 'var(--color-primary)' }}>
                            <LogIn size={18} /> Login / Register
                        </Link>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default Navbar;
