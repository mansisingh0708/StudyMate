import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { roomsService, topicsService } from '../api';
import { Plus, Layout, Type, FileText, ArrowLeft, ShieldAlert } from 'lucide-react';

const CreateRoom = () => {
    const navigate = useNavigate();
    const [topics, setTopics] = useState([]);
    const [formData, setFormData] = useState({ name: '', topic_name: '', description: '' });
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        topicsService.getAll().then(res => setTopics(res.data));
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');
        try {
            // Find or create topic is handled by the backend ideally, 
            // but here we just send the topic id or name if the backend supports it.
            // Assuming the backend RoomViewSet handles topic creation or expects an ID.
            // Let's check the backend serializer/model first if possible, but I'll proceed with name.
            const res = await roomsService.create(formData);
            navigate(`/room/${res.data.id}`);
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to create room. Make sure you are logged in.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="container" style={{ display: 'flex', justifyContent: 'center', minHeight: '80vh', padding: '2rem 0' }}>
            <div className="glass-card animate-fade-in" style={{ width: '100%', maxWidth: '600px', padding: '3rem' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '2.5rem' }}>
                    <button onClick={() => navigate('/')} className="btn btn-outline" style={{ padding: '0.5rem', borderRadius: '10px' }}>
                        <ArrowLeft size={20} />
                    </button>
                    <h2 className="gradient-text" style={{ fontSize: '2rem', fontWeight: '800' }}>Create Study Room</h2>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div className="input-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
                            <Layout size={18} /> Room Name
                        </label>
                        <input
                            type="text"
                            className="input-field"
                            placeholder="e.g. Advanced Python Discussion"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                        />
                    </div>

                    <div className="input-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
                            <Type size={18} /> Topic
                        </label>
                        <input
                            type="text"
                            list="topic-list"
                            className="input-field"
                            placeholder="e.g. Python, Medical AI, etc."
                            value={formData.topic_name}
                            onChange={(e) => setFormData({ ...formData, topic_name: e.target.value })}
                            required
                        />
                        <datalist id="topic-list">
                            {topics.map(t => <option key={t.id} value={t.name} />)}
                        </datalist>
                    </div>

                    <div className="input-group">
                        <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem', fontSize: '0.9rem', fontWeight: '600' }}>
                            <FileText size={18} /> Description
                        </label>
                        <textarea
                            className="input-field"
                            rows="4"
                            placeholder="What is this room about?"
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            style={{ resize: 'none' }}
                        />
                    </div>

                    {error && (
                        <div style={{ padding: '1rem', background: 'rgba(239, 68, 68, 0.1)', color: '#f87171', borderRadius: '12px', fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: '0.75rem', border: '1px solid rgba(239, 68, 68, 0.2)' }}>
                            <ShieldAlert size={18} /> {error}
                        </div>
                    )}

                    <button type="submit" className="btn btn-primary" disabled={loading} style={{ padding: '1.25rem', width: '100%', marginTop: '1rem', fontSize: '1.1rem' }}>
                        {loading ? 'Creating...' : 'Create Room'} <Plus size={20} style={{ marginLeft: '0.5rem' }} />
                    </button>
                </form>
            </div>

            <style>{`
                .input-field {
                    width: 100%;
                    padding: 1rem 1.25rem;
                    border-radius: 12px;
                    border: 1px solid var(--color-glass-border);
                    background: var(--color-bg-alt);
                    color: white;
                    font-size: 1rem;
                    outline: none;
                    transition: all 0.3s ease;
                }
                .input-field:focus {
                    border-color: var(--color-primary);
                    box-shadow: 0 0 0 2px rgba(139, 92, 246, 0.2);
                }
            `}</style>
        </div>
    );
};

export default CreateRoom;
