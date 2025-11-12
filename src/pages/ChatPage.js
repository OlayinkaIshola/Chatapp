import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useContacts } from '../contexts/ContactsContext';
import { useMessages } from '../contexts/MessagesContext';
import './ChatPage.css';
import MessageStatusIcon from '../components/MessageStatusIcon';

const ChatPage = () => {
  const { contactId } = useParams();
  const navigate = useNavigate();
  const { contacts } = useContacts();
  const { getMessagesForContact, sendMessage, markMessagesAsRead, typingUsers, setTyping, reactToMessage } = useMessages();
  const [messageText, setMessageText] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const messagesEndRef = useRef(null);

  const contact = contacts.find(c => c.id === contactId);
  const messages = getMessagesForContact(contactId || '');

  useEffect(() => {
    if (!contactId || !contact) {
      navigate('/contacts');
      return;
    }
    
    markMessagesAsRead(contactId);
  }, [contactId, contact, markMessagesAsRead, navigate]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSend = async () => {
    if (!messageText.trim() && !selectedFile) return;

    if (selectedFile) {
      const isImage = selectedFile.type && selectedFile.type.startsWith('image/');
      await sendMessage(contactId, selectedFile.name, isImage ? 'image' : 'file', selectedFile);
      setSelectedFile(null);
    }

    if (messageText.trim()) {
      await sendMessage(contactId, messageText.trim(), 'text');
      setMessageText('');
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    } else {
      setTyping(contactId, true);
      setTimeout(() => setTyping(contactId, false), 1000);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedFile(file);
    }
  };

  // status icon now handled by MessageStatusIcon component

  return (
    <div className="main-layout">
      <aside className="sidebar">
        <div className="sidebar-header">
          <button className="sidebar-btn" onClick={() => navigate('/contacts')}>←</button>
          <div className="sidebar-title">Chats</div>
          <div className="sidebar-actions">
            <button className="sidebar-btn" onClick={() => navigate('/search')} title="Search">🔎</button>
          </div>
        </div>

        <div className="sidebar-content">
          <p style={{ color: 'var(--text-light)' }}>Open a chat from the Contacts list</p>
        </div>
      </aside>

      <main className="main-content">
        {contact ? (
          <>
            {/* Chat Header */}
            <div className="chat-header">
              <div className="contact-avatar">{contact.name.charAt(0)}</div>
              <div className="title">
                <h3 style={{ margin: 0 }}>{contact.name}</h3>
                <div className="subtitle">
                  {typingUsers[contactId] ? (
                    <span className="typing">
                      <span>typing</span>
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                      <span className="typing-dot" />
                    </span>
                  ) : (
                    contact.status
                  )}
                </div>
              </div>
            </div>

            {/* Messages List */}
            <div className="chat-messages">
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`message-row ${message.senderId === contact.id ? 'start' : 'end'}`}
                >
                  <div className={`message-bubble ${message.senderId === contact.id ? 'recv' : 'sent'}`}>
                    {message.type === 'text' && <span>{message.content}</span>}
                    {message.type === 'file' && <span>📎 {message.content}</span>}
                    {message.type === 'image' && message.fileData && (
                      <img src={message.fileData} alt={message.content} style={{ maxWidth: '100%', borderRadius: 8 }} />
                    )}
                    <div className="message-meta">
                      {new Date(message.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                      {message.senderId !== contact.id && (
                        <span style={{ marginLeft: 6 }}><MessageStatusIcon status={message.status} /></span>
                      )}
                    </div>
                    {/* Reactions display */}
                    {message.reactions && (
                      <div className="reactions">
                        {Object.entries(message.reactions).map(([uid, emoji]) => (
                          <span key={uid} title={uid}>{emoji}</span>
                        ))}
                      </div>
                    )}
                    {/* Quick reaction bar */}
                    <div className="reactions">
                      {['👍','❤️','😂','😮','🎉'].map(e => (
                        <button key={e} className="react-btn" onClick={() => reactToMessage(message.id, e, message.senderId === contact.id ? contact.id : message.contactId)}>{e}</button>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
              <div ref={messagesEndRef} />
            </div>

            {/* Chat Input */}
            <div className="chat-input-bar">
              <label className="attach-btn">
                📎
                <input type="file" style={{ display: 'none' }} onChange={handleFileChange} />
              </label>
              {selectedFile && (
                <div style={{ background: 'var(--bg-primary)', padding: '6px 10px', borderRadius: 8, fontSize: 12 }}>
                  {selectedFile.name}
                </div>
              )}
              <textarea
                className="chat-textarea"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Type a message"
              />
              <button className="btn btn-primary send-btn" onClick={handleSend}>Send</button>
            </div>
          </>
        ) : (
          <div style={{ padding: 24 }}>
            <p>No contact selected</p>
          </div>
        )}
      </main>
    </div>
  );
};

export default ChatPage;
