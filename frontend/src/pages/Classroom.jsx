import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { roomsService, messagesService, authService } from '../api';
import { Send, Users, ArrowLeft, MessageSquare, ShieldAlert, Clock, LogOut, Trash2, Image as ImageIcon, X } from 'lucide-react';

const Classroom = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [room, setRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [newMessage, setNewMessage] = useState('');
    const [image, setImage] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [user, setUser] = useState(null);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => {
        const storedUser = authService.getCurrentUser();
        setUser(storedUser);

        const fetchData = async () => {
            try {
                const [refreshedRoom, messagesRes] = await Promise.all([
                    roomsService.getOne(id),
                    messagesService.getByRoom(id)
                ]);
                setRoom(refreshedRoom.data);
                const sortedMessages = (messagesRes.data || []).sort((a, b) =>
                    new Date(a.created) - new Date(b.created)
                );
                setMessages(sortedMessages);
                setLoading(false);
            } catch (err) {
                console.error(err);
                if (err.response?.status === 403) {
                    setError(err.response.data.error || 'You are banned from this room.');
                    setTimeout(() => navigate('/'), 3000);
                } else {
                    setError('Failed to load classroom.');
                }
                setLoading(false);
            }
        };

        fetchData();
        const interval = setInterval(fetchData, 5000);
        return () => clearInterval(interval);
    }, [id, navigate]);

    useEffect(() => {
        const chatContainer = document.querySelector('.chat-messages');
        if (!chatContainer) return;

        const isAtBottom = chatContainer.scrollHeight - chatContainer.scrollTop <= chatContainer.clientHeight + 100;

        if (isAtBottom || messages.length <= 1) {
            scrollToBottom();
        }
    }, [messages]);

    const handleSendMessage = async (e) => {
        e.preventDefault();

        if (!user) {
            setError('Please login first to send messages.');
            setTimeout(() => setError(''), 3000);
            return;
        }

        if (!newMessage.trim() && !image) return;

        try {
            let res;
            if (image) {
                const formData = new FormData();
                formData.append('room', id);
                if (newMessage.trim()) {
                    formData.append('body', newMessage.trim());
                }
                formData.append('image', image);
                res = await messagesService.send(formData);
            } else {
                res = await messagesService.send({
                    body: newMessage,
                    room: id
                });
            }
            setMessages([...messages, res.data]);
            setNewMessage('');
            setImage(null);
            setError('');
        } catch (err) {
            if (err.response?.status === 403) {
                setError(err.response.data.error);
                setTimeout(() => navigate('/'), 3000);
            } else {
                setError('Failed to send message.');
            }
        }
    };

    const handleLeaveRoom = async () => {
        if (window.confirm("Are you sure you want to leave this study room?")) {
            try {
                await roomsService.leave(id);
                navigate('/');
            } catch (err) {
                console.error(err);
                setError('Failed to leave room.');
            }
        }
    };

    const handleDeleteRoom = async () => {
        if (window.confirm("CRITICAL: Are you sure you want to PERMANENTLY delete this room? This cannot be undone.")) {
            try {
                await roomsService.delete(id);
                navigate('/');
            } catch (err) {
                console.error(err);
                setError('Failed to delete room. Only the host can do this.');
            }
        }
    };

    const formatTime = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    };

    if (loading) return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '80vh' }}>
            <div className="glass-card skeleton" style={{ width: '100%', maxWidth: '800px', height: '500px' }}></div>
        </div>
    );

    const isHost = user && room?.host?.id === user.id;

    return (
        <div className="container" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 300px', gap: '2rem', height: 'calc(100vh - 120px)', paddingBottom: '2rem' }}>
            {/* Chat Area */}
            <div className="glass-card chat-container" style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
                {/* Chat Header */}
                <div style={{ padding: '1.25rem 1.5rem', borderBottom: '1px solid var(--color-glass-border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.02)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                        <button onClick={() => navigate('/')} className="btn-icon" style={{ background: 'none', border: 'none', color: 'white', cursor: 'pointer' }}>
                            <ArrowLeft size={20} />
                        </button>
                        <div>
                            <h2 style={{ fontSize: '1.1rem', fontWeight: '800' }}>{room?.name}</h2>
                            <p style={{ fontSize: '0.75rem', color: 'var(--color-primary)', fontWeight: '700' }}>{room?.topic?.name}</p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                        {isHost ? (
                            <button onClick={handleDeleteRoom} className="btn btn-outline" style={{ padding: '0.5rem 0.75rem', color: '#f87171', borderColor: 'rgba(239, 68, 68, 0.2)', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <Trash2 size={14} /> Delete
                            </button>
                        ) : (
                            <button onClick={handleLeaveRoom} className="btn btn-outline" style={{ padding: '0.5rem 0.75rem', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.4rem' }}>
                                <LogOut size={14} /> Leave
                            </button>
                        )}
                    </div>
                </div>

                {/* Messages List */}
                <div style={{ flex: 1, overflowY: 'auto', padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.5rem' }} className="custom-scrollbar chat-messages">
                    {messages.map((msg, index) => {
                        const isMe = user && msg.user?.id === user.id;
                        const showDate = index === 0 || formatDate(messages[index - 1].created) !== formatDate(msg.created);

                        return (
                            <React.Fragment key={msg.id}>
                                {showDate && (
                                    <div style={{ display: 'flex', justifyContent: 'center', margin: '1rem 0' }}>
                                        <span style={{ fontSize: '0.75rem', padding: '0.25rem 0.75rem', background: 'var(--color-bg-alt)', borderRadius: '20px', color: 'var(--color-text-dim)', border: '1px solid var(--color-glass-border)' }}>
                                            {formatDate(msg.created)}
                                        </span>
                                    </div>
                                )}
                                <div style={{ display: 'flex', justifyContent: isMe ? 'flex-end' : 'flex-start', gap: '1rem' }}>
                                    {!isMe && (
                                        <Link to={`/profile/${msg.user?.id}`} style={{ textDecoration: 'none' }}>
                                            <div className="profile-icon" style={{ width: '36px', height: '36px' }}>
                                                <span>{msg.user?.username[0].toUpperCase()}</span>
                                            </div>
                                        </Link>
                                    )}
                                    <div style={{ maxWidth: '70%', display: 'flex', flexDirection: 'column', gap: '0.4rem', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                                        {!isMe && (
                                            <Link to={`/profile/${msg.user?.id}`} style={{ textDecoration: 'none', fontSize: '0.8rem', fontWeight: '600', color: 'var(--color-text-dim)' }}>
                                                {msg.user?.username}
                                            </Link>
                                        )}
                                        <div style={{
                                            padding: '0.8rem 1.25rem',
                                            borderRadius: isMe ? '16px 16px 4px 16px' : '16px 16px 16px 4px',
                                            background: isMe ? 'linear-gradient(135deg, var(--color-primary), var(--color-secondary))' : 'var(--color-bg-alt)',
                                            color: 'white',
                                            fontSize: '0.95rem',
                                            boxShadow: '0 4px 12px rgba(0,0,0,0.1)'
                                        }}>
                                            {msg.image && (
                                                <div style={{ marginBottom: msg.body ? '0.5rem' : '0', borderRadius: '8px', overflow: 'hidden' }}>
                                                    <img src={msg.image.startsWith('http') ? msg.image : `http://127.0.0.1:8000${msg.image.startsWith('/') ? '' : '/'}${msg.image}`} alt="attached" style={{ maxWidth: '100%', maxHeight: '300px', objectFit: 'contain' }} />
                                                </div>
                                            )}
                                            {msg.body && <div>{msg.body}</div>}
                                        </div>
                                        <span style={{ fontSize: '0.7rem', color: 'var(--color-text-dim)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                                            <Clock size={10} /> {formatTime(msg.created)}
                                        </span>
                                    </div>
                                </div>
                            </React.Fragment>
                        );
                    })}
                    <div ref={messagesEndRef} />
                </div>

                {/* Error Banner */}
                {error && (
                    <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', borderTop: '1px solid rgba(239, 68, 68, 0.2)', display: 'flex', alignItems: 'center', gap: '0.75rem', fontSize: '0.85rem' }}>
                        <ShieldAlert size={18} /> {error}
                    </div>
                )}

                {/* Image Preview */}
                {image && (
                    <div style={{ padding: '0.5rem 1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem', background: 'rgba(255,255,255,0.01)' }}>
                        <div style={{ position: 'relative', display: 'inline-block' }}>
                            <img src={URL.createObjectURL(image)} alt="preview" style={{ height: '60px', borderRadius: '8px', objectFit: 'cover' }} />
                            <button type="button" onClick={() => setImage(null)} style={{ position: 'absolute', top: '-5px', right: '-5px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '50%', width: '20px', height: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' }}>
                                <X size={12} />
                            </button>
                        </div>
                    </div>
                )}

                {/* Chat Input */}
                <form onSubmit={handleSendMessage} style={{ padding: '1.5rem', borderTop: '1px solid var(--color-glass-border)', display: 'flex', gap: '0.75rem', background: 'rgba(255,255,255,0.01)', alignItems: 'center' }}>
                    <label style={{ cursor: 'pointer', padding: '0.75rem', background: 'var(--color-bg-alt)', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', height: '48px', width: '48px' }}>
                        <ImageIcon size={20} style={{ color: 'var(--color-primary)' }} />
                        <input type="file" accept="image/*" style={{ display: 'none' }} onChange={(e) => { if (e.target.files[0]) setImage(e.target.files[0]) }} />
                    </label>
                    <input
                        type="text"
                        placeholder="Write a message..."
                        className="input-field"
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        style={{ background: 'var(--color-bg-alt)', flex: 1 }}
                    />
                    <button type="submit" className="btn btn-primary" style={{ padding: '0.75rem', width: '48px', height: '48px', borderRadius: '12px' }}>
                        <Send size={20} />
                    </button>
                </form>
            </div>

            {/* Sidebar */}
            <div className="glass-card desktop-only" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', gap: '1.25rem', overflow: 'hidden' }}>
                <div style={{ paddingBottom: '0.75rem', borderBottom: '1px solid var(--color-glass-border)' }}>
                    <h3 style={{ display: 'flex', alignItems: 'center', gap: '0.625rem', fontSize: '0.95rem', fontWeight: '700' }}>
                        <Users size={16} /> Participants ({room?.participants?.length || 0})
                    </h3>
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', overflowY: 'auto' }} className="custom-scrollbar">
                    {room?.participants?.map(participant => (
                        <Link key={participant.id} to={`/profile/${participant.id}`} style={{ textDecoration: 'none', color: 'inherit', display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                            <div className="profile-icon" style={{ width: '28px', height: '28px' }}>
                                <span>{participant.username[0].toUpperCase()}</span>
                            </div>
                            <span style={{ fontSize: '0.85rem', color: 'var(--color-text)' }}>{participant.username}</span>
                            {room.host?.id === participant.id && <span style={{ fontSize: '0.65rem', color: 'var(--color-primary)', fontWeight: 'bold', marginLeft: 'auto' }}>HOST</span>}
                        </Link>
                    ))}
                </div>

                <div style={{ marginTop: 'auto', paddingTop: '1rem', borderTop: '1px solid var(--color-glass-border)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '1rem' }}>
                        <div style={{ width: '40px', height: '40px', borderRadius: '12px', background: 'var(--color-bg-alt)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                            <Users size={20} className="gradient-text" />
                        </div>
                        <div>
                            <p style={{ fontSize: '0.85rem', fontWeight: '700' }}>Host Info</p>
                            <Link to={`/profile/${room?.host?.id}`} style={{ fontSize: '0.75rem', color: 'var(--color-primary)', textDecoration: 'none' }}>@{room?.host?.username}</Link>
                        </div>
                    </div>
                    <p style={{ fontSize: '0.8rem', color: 'var(--color-text-dim)', lineHeight: '1.5' }}>
                        {room?.description || 'No description provided for this study room.'}
                    </p>
                </div>
            </div>

            <style>{`
                .chat-container { height: 100%; border-radius: 24px; }
                .custom-scrollbar::-webkit-scrollbar { width: 6px; }
                .custom-scrollbar::-webkit-scrollbar-thumb { background: rgba(255,255,255,0.05); border-radius: 10px; }
                .btn-icon:hover { transform: scale(1.1); }
                @media (max-width: 1024px) {
                    div[style*="grid-template-columns"] { grid-template-columns: 1fr !important; }
                }
            `}</style>
        </div>
    );
};

export default Classroom;
