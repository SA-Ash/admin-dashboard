import { useState, useEffect, useRef } from 'react';
import { MessageSquare, Send, Check, X, Users, Loader2 } from 'lucide-react';
import Header from '../components/Layout/Header';
import { sync, sendMessage, joinRoom, leaveRoom, getRoomMessages, getAvatarInitials } from '../api/matrixApi';
import { RxCrossCircled } from 'react-icons/rx';
const Chat = () => {
    const [rooms, setRooms] = useState([]);
    const [selectedRoom, setSelectedRoom] = useState(null);
    const [messages, setMessages] = useState([]);
    const [messageInput, setMessageInput] = useState('');
    const [loading, setLoading] = useState(true);
    const [sending, setSending] = useState(false);
    const messagesEndRef = useRef(null);
    const [error, setError] = useState('');

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const fetchRoomsAndMessages = async () => {
        setLoading(true);
        setError('');
        try {
            const syncData = await sync(null, 0); // Initial sync with no timeout

            // Process rooms from sync
            const roomList = [];

            // Add joined rooms
            if (syncData.rooms?.join) {
                Object.entries(syncData.rooms.join).forEach(([roomId, roomData]) => {
                    const nameEvent = roomData.state?.events?.find(e => e.type === 'm.room.name');
                    roomList.push({
                        id: roomId,
                        name: nameEvent?.content?.name || roomId,
                        membership: 'join',
                        unreadCount: roomData.unread_notifications?.notification_count || 0,
                        timeline: roomData.timeline?.events || []
                    });
                });
            }

            // Add invited rooms
            if (syncData.rooms?.invite) {
                Object.entries(syncData.rooms.invite).forEach(([roomId, roomData]) => {
                    const nameEvent = roomData.invite_state?.events?.find(e => e.type === 'm.room.name');
                    const inviter = roomData.invite_state?.events?.find(e => e.type === 'm.room.member')?.sender;
                    roomList.push({
                        id: roomId,
                        name: nameEvent?.content?.name || roomId,
                        membership: 'invite',
                        inviter: inviter,
                        unreadCount: 0
                    });
                });
            }

            setRooms(roomList);
            setLoading(false);
        } catch (error) {
            console.error('Failed to fetch rooms:', error);
            setLoading(false);
            setError(error?.message || 'Failed to load rooms');
        }
    };

    const loadRoomMessages = async (roomId) => {
        try {
            const room = rooms.find(r => r.id === roomId);
            if (room?.timeline) {
                // Use timeline from sync if available
                setMessages(room.timeline.filter(e => e.type === 'm.room.message'));
            } else {
                // Fetch messages
                const data = await getRoomMessages(roomId, null, 50);
                setMessages(data.chunk.filter(e => e.type === 'm.room.message').reverse());
            }
        } catch (error) {
            console.error('Failed to load messages:', error);
        }
    };

    useEffect(() => {
        fetchRoomsAndMessages();

        // Poll for updates every 5 seconds
        const interval = setInterval(async () => {
            try {
                const syncData = await sync(null, 0);
                // Update rooms with new data
                if (syncData.rooms?.join && selectedRoom) {
                    const roomData = syncData.rooms.join[selectedRoom.id];
                    if (roomData?.timeline?.events) {
                        const newMessages = roomData.timeline.events.filter(e => e.type === 'm.room.message');
                        if (newMessages.length > 0) {
                            setMessages(prev => [...prev, ...newMessages]);
                        }
                    }
                }
            } catch (error) {
                console.error('Sync error:', error);
            }
        }, 5000);

        return () => clearInterval(interval);
    }, []);

    const handleSelectRoom = (room) => {
        setSelectedRoom(room);
        if (room.membership === 'join') {
            loadRoomMessages(room.id);
        }
    };

    const handleSendMessage = async (e) => {
        e.preventDefault();
        if (!messageInput.trim() || !selectedRoom) return;

        setSending(true);
        try {
            await sendMessage(selectedRoom.id, messageInput);
            setMessageInput('');
            // Reload messages
            await loadRoomMessages(selectedRoom.id);
        } catch (error) {
            alert('Failed to send message: ' + error.message);
        } finally {
            setSending(false);
        }
    };

    const handleAcceptInvite = async (roomId) => {
        try {
            await joinRoom(roomId);
            await fetchRoomsAndMessages();
        } catch (error) {
            alert('Failed to join room: ' + error.message);
        }
    };

    const handleDeclineInvite = async (roomId) => {
        try {
            await leaveRoom(roomId);
            await fetchRoomsAndMessages();
            if (selectedRoom?.id === roomId) {
                setSelectedRoom(null);
            }
        } catch (error) {
            alert('Failed to decline invite: ' + error.message);
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' });
    };

    const renderContent = () => {
        if (error) {
            return (
                <div className="error-state">
                    <RxCrossCircled size={72} />
                    <h3>Unable to load rooms</h3>
                    <p>{error}</p>
                </div>
            );
        }

        return (
            <div className="chat-container">
                {/* Room List Sidebar */}
                <div className="room-list">
                    <div className="room-list-header">
                        <h3><MessageSquare size={18} /> Rooms</h3>
                        <span className="badge">{rooms.length}</span>
                    </div>

                    {loading ? (
                        <div className="loading-state">
                            <Loader2 size={24} className="animate-spin" />
                            <p>Loading rooms...</p>
                        </div>
                    ) : rooms.length === 0 ? (
                        <div className="empty-state">
                            <p>No rooms yet</p>
                        </div>
                    ) : (
                        <div className="room-items">
                            {rooms.map(room => (
                                <div
                                    key={room.id}
                                    className={`room-item ${selectedRoom?.id === room.id ? 'active' : ''} ${room.membership === 'invite' ? 'invitation' : ''}`}
                                    onClick={() => handleSelectRoom(room)}
                                >
                                    <div className="room-avatar">
                                        {getAvatarInitials(room.name, room.id)}
                                    </div>
                                    <div className="room-info">
                                        <div className="room-name">{room.name}</div>
                                        {room.membership === 'invite' && (
                                            <div className="room-status">Invitation</div>
                                        )}
                                    </div>
                                    {room.unreadCount > 0 && (
                                        <div className="unread-badge">{room.unreadCount}</div>
                                    )}
                                </div>
                            ))}
                        </div>
                    )}
                </div>

                {/* Chat Area */}
                <div className="chat-area">
                    {!selectedRoom ? (
                        <div className="empty-chat">
                            <MessageSquare size={48} />
                            <h3>Select a room to start chatting</h3>
                            <p>Choose a room from the list to view messages</p>
                        </div>
                    ) : selectedRoom.membership === 'invite' ? (
                        <div className="invitation-view">
                            <div className="invitation-card">
                                <Users size={48} />
                                <h2>Room Invitation</h2>
                                <p className="room-name">{selectedRoom.name}</p>
                                {selectedRoom.inviter && (
                                    <p className="inviter">Invited by {selectedRoom.inviter}</p>
                                )}
                                <div className="invitation-actions">
                                    <div onClick={() => handleAcceptInvite(selectedRoom.id)}>
                                      <button
                                        className="btn btn-primary flex items-center justify-center"
                                      >
                                          <Check size={18} className='mt-10'/>
                                          Accept Invitation
                                      </button>
                                    </div>
                                    <button
                                        className="btn btn-secondary"
                                        onClick={() => handleDeclineInvite(selectedRoom.id)}
                                    >
                                        <X size={18} />
                                        Decline
                                    </button>
                                </div>
                            </div>
                        </div>
                    ) : (
                        <>
                            <div className="chat-header">
                                <div className="room-avatar large">
                                    {getAvatarInitials(selectedRoom.name, selectedRoom.id)}
                                </div>
                                <div>
                                    <h3>{selectedRoom.name}</h3>
                                    <p className="room-id">{selectedRoom.id}</p>
                                </div>
                            </div>

                            <div className="messages-container">
                                {messages.length === 0 ? (
                                    <div className="empty-messages">
                                        <p>No messages yet. Start the conversation!</p>
                                    </div>
                                ) : (
                                    messages.map((msg, index) => (
                                        <div key={msg.event_id || index} className="message">
                                            <div className="message-avatar">
                                                {getAvatarInitials(msg.sender, msg.sender)}
                                            </div>
                                            <div className="message-content">
                                                <div className="message-header">
                                                    <span className="message-sender">{msg.sender}</span>
                                                    <span className="message-time">{formatTime(msg.origin_server_ts)}</span>
                                                </div>
                                                <div className="message-body">{msg.content?.body}</div>
                                            </div>
                                        </div>
                                    ))
                                )}
                                <div ref={messagesEndRef} />
                            </div>

                            <form className="message-input-form" onSubmit={handleSendMessage}>
                                <input
                                    type="text"
                                    className="message-input"
                                    placeholder="Type a message..."
                                    value={messageInput}
                                    onChange={(e) => setMessageInput(e.target.value)}
                                    disabled={sending}
                                />
                                <button
                                    type="submit"
                                    className="btn btn-primary send-btn"
                                    disabled={sending || !messageInput.trim()}
                                >
                                    {sending ? <Loader2 size={18} className="animate-spin" /> : <Send size={18} />}
                                </button>
                            </form>
                        </>
                    )}
                </div>
            </div>
        );
    };

    return (
        <>
            <Header
                title="Chat"
                subtitle="Messages and room invitations"
                onRefresh={fetchRoomsAndMessages}
            />

            <div className="page-content chat-page">
                {renderContent()}
            </div>

            <style>{`
        .chat-page {
          padding: 0;
          height: calc(100vh - 120px);
        }

        .error-state {
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: var(--spacing-md);
          text-align: center;
          color: var(--danger);
        }

        .error-state svg {
          color: var(--danger);
        }

        .chat-container {
          display: grid;
          grid-template-columns: 300px 1fr;
          height: 100%;
          background: var(--bg-card);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-lg);
          overflow: hidden;
        }

        .room-list {
          border-right: 1px solid var(--border-color);
          display: flex;
          flex-direction: column;
        }

        .room-list-header {
          padding: var(--spacing-md);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          justify-content: space-between;
          background: var(--bg-input);
        }

        .room-list-header h3 {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          margin: 0;
          font-size: var(--font-size-md);
        }

        .room-items {
          flex: 1;
          overflow-y: auto;
        }

        .room-item {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          padding: var(--spacing-md);
          cursor: pointer;
          transition: background var(--transition-fast);
          border-bottom: 1px solid var(--border-color);
        }

        .room-item:hover {
          background: var(--bg-card-hover);
        }

        .room-item.active {
          background: var(--bg-card-hover);
          border-left: 3px solid var(--primary);
        }

        .room-item.invitation {
          background: rgba(56, 189, 248, 0.05);
        }

        .room-avatar {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          background: var(--primary);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: var(--font-size-sm);
          flex-shrink: 0;
        }

        .room-avatar.large {
          width: 48px;
          height: 48px;
          font-size: var(--font-size-md);
        }

        .room-info {
          flex: 1;
          min-width: 0;
        }

        .room-name {
          font-weight: 500;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .room-status {
          font-size: var(--font-size-xs);
          color: var(--info);
        }

        .unread-badge {
          background: var(--primary);
          color: white;
          border-radius: var(--radius-full);
          padding: 2px 8px;
          font-size: var(--font-size-xs);
          font-weight: 600;
        }

        .chat-area {
          display: flex;
          flex-direction: column;
          height: 100%;
        }

        .empty-chat {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--text-muted);
          gap: var(--spacing-md);
        }

        .empty-chat h3 {
          margin: 0;
          color: var(--text-secondary);
        }

        .invitation-view {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          padding: var(--spacing-xl);
        }

        .invitation-card {
          text-align: center;
          max-width: 400px;
          padding: var(--spacing-xl);
          background: var(--bg-input);
          border-radius: var(--radius-lg);
          border: 1px solid var(--border-color);
        }

        .invitation-card svg {
          color: var(--info);
          margin-bottom: var(--spacing-md);
        }

        .invitation-card h2 {
          margin: 0 0 var(--spacing-md) 0;
        }

        .invitation-card .room-name {
          font-size: var(--font-size-lg);
          font-weight: 600;
          margin-bottom: var(--spacing-sm);
        }

        .invitation-card .inviter {
          color: var(--text-muted);
          margin-bottom: var(--spacing-lg);
        }

        .invitation-actions {
          display: flex;
          gap: var(--spacing-sm);
          justify-content: center;
        }

        .chat-header {
          padding: var(--spacing-md);
          border-bottom: 1px solid var(--border-color);
          display: flex;
          align-items: center;
          gap: var(--spacing-md);
          background: var(--bg-input);
        }

        .chat-header h3 {
          margin: 0;
          font-size: var(--font-size-md);
        }

        .room-id {
          font-size: var(--font-size-xs);
          color: var(--text-muted);
          margin: 0;
          font-family: monospace;
        }

        .messages-container {
          flex: 1;
          overflow-y: auto;
          padding: var(--spacing-md);
          display: flex;
          flex-direction: column;
          gap: var(--spacing-md);
        }

        .empty-messages {
          display: flex;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--text-muted);
        }

        .message {
          display: flex;
          gap: var(--spacing-sm);
        }

        .message-avatar {
          width: 32px;
          height: 32px;
          border-radius: 50%;
          background: var(--primary-light);
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-weight: 600;
          font-size: 12px;
          flex-shrink: 0;
        }

        .message-content {
          flex: 1;
          min-width: 0;
        }

        .message-header {
          display: flex;
          align-items: center;
          gap: var(--spacing-sm);
          margin-bottom: 4px;
        }

        .message-sender {
          font-weight: 600;
          font-size: var(--font-size-sm);
        }

        .message-time {
          font-size: var(--font-size-xs);
          color: var(--text-muted);
        }

        .message-body {
          color: var(--text-primary);
          word-wrap: break-word;
        }

        .message-input-form {
          padding: var(--spacing-md);
          border-top: 1px solid var(--border-color);
          display: flex;
          gap: var(--spacing-sm);
          background: var(--bg-input);
        }

        .message-input {
          flex: 1;
          padding: var(--spacing-sm) var(--spacing-md);
          border: 1px solid var(--border-color);
          border-radius: var(--radius-md);
          background: var(--bg-card);
          color: var(--text-primary);
          font-family: var(--font-family);
          outline: none;
        }

        .message-input:focus {
          border-color: var(--primary);
        }

        .send-btn {
          padding: var(--spacing-sm) var(--spacing-md);
        }

        .loading-state, .empty-state {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          padding: var(--spacing-xl);
          color: var(--text-muted);
          gap: var(--spacing-sm);
        }

        .animate-spin {
          animation: spin 1s linear infinite;
        }

        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 768px) {
          .chat-container {
            grid-template-columns: 1fr;
          }
          
          .room-list {
            display: ${selectedRoom ? 'none' : 'flex'};
          }
          
          .chat-area {
            display: ${selectedRoom ? 'flex' : 'none'};
          }
        }
      `}</style>
        </>
    );
};

export default Chat;
