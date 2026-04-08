import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { authService } from '../api';
import { User, MessageSquare, Hash, ArrowLeft, Calendar, Mail, MapPin } from 'lucide-react';

const Profile = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [profileData, setProfileData] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchProfile = async () => {
            try {
                const res = await authService.getProfile(id);
                setProfileData(res.data);
                setLoading(false);
            } catch (err) {
                console.error(err);
                setError('Failed to load profile.');
                setLoading(false);
            }
        };
        fetchProfile();
    }, [id]);

    if (loading) return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', padding: '4rem' }}>
            <div className="glass-card skeleton" style={{ width: '100%', maxWidth: '800px', height: '400px' }}></div>
        </div>
    );

    if (error) return (
        <div className="container" style={{ textAlign: 'center', padding: '4rem' }}>
            <h2 className="gradient-text">{error}</h2>
            <button onClick={() => navigate('/')} className="btn btn-primary" style={{ marginTop: '1.5rem' }}>Back to Home</button>
        </div>
    );

    const { user, rooms } = profileData;

    return (
        <div className="container animate-fade-in" style={{ paddingBottom: '4rem' }}>
            <button onClick={() => navigate(-1)} className="btn-icon" style={{ marginBottom: '2rem', background: 'none', border: 'none', color: 'white', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <ArrowLeft size={20} /> Back
            </button>

            <div style={{ display: 'grid', gridTemplateColumns: '350px 1fr', gap: '2rem' }}>
                {/* Profile Card */}
                <aside className="glass-card" style={{ padding: '2.5rem', textAlign: 'center', alignSelf: 'start' }}>
                    <div className="profile-icon-large" style={{
                        width: '120px',
                        height: '120px',
                        borderRadius: '30px',
                        margin: '0 auto 1.5rem',
                        fontSize: '3rem',
                        boxShadow: '0 20px 40px rgba(0,0,0,0.3)',
                        background: 'linear-gradient(135deg, #ff007f, #00e5ff, #ffffff)',
                        color: '#000000',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: '800',
                        fontFamily: 'var(--font-heading)'
                    }}>
                        {user.username[0].toUpperCase()}
                    </div>

                    <h1 style={{ fontSize: '1.75rem', marginBottom: '0.5rem' }}>{user.username}</h1>
                    <p style={{ color: 'var(--color-primary)', fontWeight: '600', marginBottom: '2rem' }}>@{user.username}</p>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', textAlign: 'left', background: 'rgba(255,255,255,0.03)', padding: '1.5rem', borderRadius: '16px', border: '1px solid var(--color-glass-border)' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-text-dim)' }}>
                            <Mail size={18} /> <span style={{ fontSize: '0.9rem' }}>{user.email || 'No email provided'}</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-text-dim)' }}>
                            <Calendar size={18} /> <span style={{ fontSize: '0.9rem' }}>Joined April 2026</span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: 'var(--color-text-dim)' }}>
                            <MapPin size={18} /> <span style={{ fontSize: '0.9rem' }}>Member</span>
                        </div>
                    </div>
                </aside>

                {/* Content Area */}
                <main>
                    <div style={{ marginBottom: '2rem' }}>
                        <h2 style={{ fontSize: '1.5rem', marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <Hash size={24} className="gradient-text" /> Rooms Hosted by {user.username}
                        </h2>

                        {rooms.length > 0 ? (
                            <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))' }}>
                                {rooms.map(room => (
                                    <div key={room.id} className="glass-card room-card" onClick={() => navigate(`/room/${room.id}`)} style={{ cursor: 'pointer' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem' }}>
                                            <span className="topic-badge"><span>#</span> {room.topic?.name}</span>
                                        </div>
                                        <h3 style={{ marginBottom: '0.75rem' }}>{room.name}</h3>
                                        <p style={{ fontSize: '0.9rem', color: 'var(--color-text-dim)', marginBottom: '1.5rem', lineClamp: 2, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{room.description}</p>
                                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', color: 'var(--color-text-dim)', fontSize: '0.85rem' }}>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><User size={14} /> {room.participants?.length || 0}</span>
                                            <span style={{ display: 'flex', alignItems: 'center', gap: '0.4rem' }}><MessageSquare size={14} /> 0</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="glass-card" style={{ padding: '3rem', textAlign: 'center', opacity: 0.6 }}>
                                <p>This user hasn't hosted any rooms yet.</p>
                            </div>
                        )}
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Profile;
