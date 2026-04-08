import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { roomsService, topicsService, authService } from '../api';
import { Users, Plus, Hash, ArrowRight, MessageSquare, Search, Filter } from 'lucide-react';

const Home = () => {
    const [rooms, setRooms] = useState([]);
    const [topics, setTopics] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        Promise.all([
            roomsService.getAll(),
            topicsService.getAll()
        ]).then(([roomsRes, topicsRes]) => {
            setRooms(roomsRes.data || []);
            setTopics(topicsRes.data || []);
            setLoading(false);
        }).catch(err => {
            console.error(err);
            setLoading(false);
        });
    }, []);

    const filteredRooms = rooms.filter(room =>
        (room.name || "").toLowerCase().includes(searchTerm.toLowerCase()) ||
        (room.topic?.name || "").toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="animate-fade-in">
            {/* Full-Width Hero Section */}
            <header className="hero-section">
                <div className="hero-container">
                    <div className="hero-content">
                        <h1 className="font-heading" style={{ fontSize: '4rem', lineHeight: 1.1 }}>
                            {['Master', 'Your', 'Studies', 'Together'].map((word, index) => (
                                <span
                                    key={index}
                                    className={word === 'Together' ? 'gradient-text staggered-item' : 'staggered-item'}
                                    style={{ animationDelay: `${index * 0.15}s`, marginRight: '0.4em' }}
                                >
                                    {word}
                                </span>
                            ))}
                        </h1>
                        <p className="animate-fade-in" style={{ fontSize: '1.4rem', opacity: 0.9, animationDelay: '0.8s' }}>
                            Join thousands of students in collaborative study rooms. Share knowledge, solve problems, and grow together.
                        </p>
                        <div className="hero-actions" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginTop: '2.5rem' }}>
                            <button onClick={() => navigate('/create-room')} className="btn btn-primary" style={{ padding: '1.25rem 2.5rem', display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '1.1rem' }}>
                                <Plus size={22} /> Create Room
                            </button>
                            <button onClick={() => document.getElementById('rooms-grid').scrollIntoView({ behavior: 'smooth' })} className="btn btn-outline" style={{ padding: '1.25rem 2.5rem', fontSize: '1.1rem' }}>
                                Browse Rooms
                            </button>
                        </div>
                    </div>
                    <div className="hero-stats desktop-only" style={{ position: 'relative', zIndex: 2 }}>
                        <div className="stat-card">
                            <span className="stat-value">{rooms.length}+</span>
                            <span className="stat-label">Active Rooms</span>
                        </div>
                        <div className="stat-card">
                            <span className="stat-value">{topics.length}+</span>
                            <span className="stat-label">Topics</span>
                        </div>
                    </div>
                </div>
            </header>

            <div className="container" style={{ paddingBottom: '5rem' }}>
                {/* Search & Filter Bar */}
                <div className="search-bar-container">
                    <div className="glass-card" style={{ padding: '1.5rem', display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', boxShadow: '0 10px 40px rgba(0,0,0,0.5)' }}>
                        <div style={{ flex: 1, position: 'relative', minWidth: '250px' }}>
                            <Search size={20} style={{ position: 'absolute', left: '1rem', top: '50%', transform: 'translateY(-50%)', opacity: 0.5 }} />
                            <input
                                type="text"
                                placeholder="Search rooms or topics..."
                                className="input-field"
                                style={{ paddingLeft: '3rem', width: '100%' }}
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="desktop-only" style={{ display: 'flex', gap: '0.5rem' }}>
                            {topics.slice(0, 5).map(topic => (
                                <button
                                    key={topic.id}
                                    onClick={() => setSearchTerm(topic.name)}
                                    className="btn btn-outline"
                                    style={{ padding: '0.5rem 1rem', fontSize: '0.8rem', borderRadius: '20px' }}
                                >
                                    <Hash size={14} /> {topic.name}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Rooms Grid */}
                <section id="rooms-grid" style={{ marginTop: '4rem' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '1.5rem' }}>
                        <h2 style={{ fontSize: '2.5rem' }}>Active Classrooms</h2>
                        <span style={{ color: 'var(--color-text-dim)', fontSize: '1rem' }}>{filteredRooms.length} rooms found</span>
                    </div>

                    {loading ? (
                        <div className="grid">
                            {[1, 2, 3, 4, 5, 6].map(i => (
                                <div key={i} className="glass-card skeleton" style={{ height: '240px' }}></div>
                            ))}
                        </div>
                    ) : (
                        <div className="grid">
                            {filteredRooms.map(room => (
                                <div key={room.id} className="glass-card room-card animate-scale-in" onClick={() => navigate(`/room/${room.id}`)}>
                                    <div className="room-card-header">
                                        <span className="topic-badge"><span>#</span> {room.topic?.name}</span>
                                        <div className="host-info">
                                            <div className="host-avatar"><span>{room.host?.username?.[0].toUpperCase()}</span></div>
                                            <span>@{room.host?.username}</span>
                                        </div>
                                    </div>
                                    <h3 className="room-name">{room.name}</h3>
                                    <p className="room-description">{room.description}</p>
                                    <div className="room-card-footer">
                                        <div className="room-stats">
                                            <span title="Participants"><Users size={16} /> {room.participants?.length || 0}</span>
                                            <span title="Messages"><MessageSquare size={16} /> {room.messages_count || 0}</span>
                                        </div>
                                        <button className="join-btn">
                                            Join Room <ArrowRight size={16} />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}

                    {!loading && filteredRooms.length === 0 && (
                        <div className="glass-card" style={{ padding: '4rem', textAlign: 'center', opacity: 0.7 }}>
                            <Search size={48} style={{ marginBottom: '1rem', opacity: 0.3 }} />
                            <h3>No rooms found matching your search.</h3>
                            <p>Try a different keyword or create your own room!</p>
                        </div>
                    )}
                </section>
            </div>

            <style>{`
                .input-field {
                    width: 100%;
                    padding: 0.8rem 1.25rem;
                    border-radius: 12px;
                    border: 1px solid var(--color-glass-border);
                    background: var(--color-bg-alt);
                    color: white;
                    outline: none;
                    transition: border 0.3s ease;
                }
                .input-field:focus { border-color: var(--color-primary); }
                
                @media (max-width: 768px) {
                    .hero-section { padding: 2rem !important; }
                    .hero-actions { flex-direction: column; }
                    .hero-actions button { width: 100%; }
                }
            `}</style>
        </div>
    );
};

export default Home;
