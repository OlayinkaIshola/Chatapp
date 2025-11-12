import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';
import { useSocket } from './SocketContext';
import { v4 as uuidv4 } from 'uuid';

// Module-scope default messages factory to avoid React hook dependency warnings
const defaultMessages = (currentUserId) => [
  {
    id: uuidv4(),
    contactId: '1',
    senderId: '1',
    content: 'Hey, how are you doing?',
    type: 'text',
    timestamp: new Date(Date.now() - 1000 * 60 * 30).toISOString(),
    isRead: false,
    status: 'delivered'
  },
  {
    id: uuidv4(),
    contactId: '1',
    senderId: currentUserId || 'current_user',
    content: "I'm doing great! How about you?",
    type: 'text',
    timestamp: new Date(Date.now() - 1000 * 60 * 25).toISOString(),
    isRead: true,
    status: 'read'
  },
  {
    id: uuidv4(),
    contactId: '2',
    senderId: '2',
    content: 'Thanks for the help!',
    type: 'text',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(),
    isRead: true,
    status: 'read'
  },
  {
    id: uuidv4(),
    contactId: '3',
    senderId: '3',
    content: 'See you tomorrow',
    type: 'text',
    timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
    isRead: false,
    status: 'delivered'
  }
];

const MessagesContext = createContext();

// Messages reducer
const messagesReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    case 'SET_MESSAGES':
      return {
        ...state,
        messages: action.payload,
        loading: false
      };
    case 'ADD_MESSAGE':
      return {
        ...state,
        messages: [...state.messages, action.payload]
      };
    case 'UPDATE_MESSAGE':
      return {
        ...state,
        messages: state.messages.map(message =>
          message.id === action.payload.id
            ? { ...message, ...action.payload.updates }
            : message
        )
      };
    case 'DELETE_MESSAGE':
      return {
        ...state,
        messages: state.messages.filter(message => message.id !== action.payload)
      };
    case 'MARK_MESSAGES_READ':
      return {
        ...state,
        messages: state.messages.map(message =>
          message.contactId === action.payload && !message.isRead
            ? { ...message, isRead: true }
            : message
        )
      };
    case 'SET_TYPING':
      return {
        ...state,
        typingUsers: {
          ...state.typingUsers,
          [action.payload.contactId]: action.payload.isTyping
        }
      };
    case 'SET_ERROR':
      return {
        ...state,
        error: action.payload,
        loading: false
      };
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null
      };
    default:
      return state;
  }
};

const initialState = {
  messages: [],
  loading: false,
  error: null,
  typingUsers: {}
};

export const MessagesProvider = ({ children }) => {
  const [state, dispatch] = useReducer(messagesReducer, initialState);
  const { user, isAuthenticated } = useAuth();
  const socket = useSocket();

  // Load messages when user is authenticated
  const loadMessages = useCallback(() => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const savedMessages = localStorage.getItem(`chatapp_messages_${user.id}`);
      const messages = savedMessages ? JSON.parse(savedMessages) : defaultMessages(user?.id);
      if (!savedMessages) {
        localStorage.setItem(`chatapp_messages_${user.id}`, JSON.stringify(messages));
      }
      dispatch({ type: 'SET_MESSAGES', payload: messages });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load messages' });
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadMessages();
    }
  }, [isAuthenticated, user, loadMessages]);

  // Socket listeners
  useEffect(() => {
    if (!socket) return;

    const onNewMessage = (message) => {
      // Reconcile temp message if present (clientTempId)
      if (message.clientTempId) {
        dispatch({ type: 'DELETE_MESSAGE', payload: message.clientTempId });
      }
      // Auto-add sender as contact if unknown
      try {
        const key = `chatapp_contacts_${user.id}`;
        const saved = localStorage.getItem(key);
        const list = saved ? JSON.parse(saved) : [];
        const exists = list.some(c => c.id === (message.senderId === user.id ? message.contactId : message.senderId));
        if (!exists) {
          const newContactId = message.senderId === user.id ? message.contactId : message.senderId;
          const newContact = {
            id: newContactId,
            name: `User ${newContactId.slice(-4)}`,
            email: '',
            phone: '',
            avatar: null,
            status: 'online',
            lastMessage: message.content,
            lastMessageTime: message.timestamp,
            unreadCount: 0
          };
          const updatedContacts = [...list, newContact];
          localStorage.setItem(key, JSON.stringify(updatedContacts));
        }
      } catch {}

      // Save message in localStorage
      const updated = [...state.messages, message];
      localStorage.setItem(`chatapp_messages_${user.id}`, JSON.stringify(updated));
      dispatch({ type: 'ADD_MESSAGE', payload: message });
    };

    const onTyping = ({ contactId, isTyping }) => {
      dispatch({ type: 'SET_TYPING', payload: { contactId, isTyping } });
    };

    const onMessagesRead = ({ contactId }) => {
      dispatch({ type: 'MARK_MESSAGES_READ', payload: contactId });
    };

    const onMessageStatus = ({ updates }) => {
      if (!Array.isArray(updates)) return;
      for (const u of updates) {
        dispatch({ type: 'UPDATE_MESSAGE', payload: { id: u.id, updates: { status: u.status } } });
      }
    };

    const onMessageReaction = ({ messageId, emoji, reactorId }) => {
      dispatch({ type: 'UPDATE_MESSAGE', payload: { id: messageId, updates: { reactions: { ...(state.messages.find(m => m.id === messageId)?.reactions || {}), [reactorId]: emoji } } } });
    };

    socket.on('message:new', onNewMessage);
    socket.on('typing', onTyping);
    socket.on('messages:read', onMessagesRead);
    socket.on('message:status', onMessageStatus);
    socket.on('message:reaction', onMessageReaction);

    return () => {
      socket.off('message:new', onNewMessage);
      socket.off('typing', onTyping);
      socket.off('messages:read', onMessagesRead);
      socket.off('message:status', onMessageStatus);
      socket.off('message:reaction', onMessageReaction);
    };
  }, [socket, state.messages, user]);

  // Load messages from localStorage

  // Get default messages for demo (unused now; replaced by module-scope factory)

  // Send message via Socket.IO
  const sendMessage = async (contactId, content, type = 'text', file = null) => {
    try {
      const tempMessage = {
        id: uuidv4(),
        contactId,
        senderId: user.id,
        content,
        type,
        file,
        timestamp: new Date().toISOString(),
        isRead: false,
        status: 'sending'
      };
      dispatch({ type: 'ADD_MESSAGE', payload: tempMessage });

      // Emit over socket; server will broadcast message:new with final status
      if (socket) {
        let fileData = null;
        if (file instanceof File) {
          // read file to base64
          fileData = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(file);
          });
        }
        socket.emit('message:send', { recipientId: contactId, content, type, clientTempId: tempMessage.id, fileData });
      }

      return { success: true };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to send message' });
      return { success: false, error: error.message };
    }
  };

  // Get messages for a specific contact
  const getMessagesForContact = (contactId) => {
    return state.messages
      .filter(message => message.contactId === contactId)
      .sort((a, b) => new Date(a.timestamp) - new Date(b.timestamp));
  };

  // Mark messages as read
  const markMessagesAsRead = (contactId) => {
    const updatedMessages = state.messages.map(message =>
      message.contactId === contactId && !message.isRead
        ? { ...message, isRead: true }
        : message
    );
    localStorage.setItem(`chatapp_messages_${user.id}`, JSON.stringify(updatedMessages));
    dispatch({ type: 'MARK_MESSAGES_READ', payload: contactId });
    if (socket) {
      socket.emit('messages:read', { contactId });
    }
  };
  // React to a message
  const reactToMessage = (messageId, emoji, contactId) => {
    dispatch({ type: 'UPDATE_MESSAGE', payload: { id: messageId, updates: { reactions: { ...(state.messages.find(m => m.id === messageId)?.reactions || {}), [user.id]: emoji } } } });
    if (socket) {
      socket.emit('message:react', { messageId, emoji, contactId });
    }
  };


  // Delete message
  const deleteMessage = (messageId) => {
    const updatedMessages = state.messages.filter(message => message.id !== messageId);
    localStorage.setItem(`chatapp_messages_${user.id}`, JSON.stringify(updatedMessages));
    dispatch({ type: 'DELETE_MESSAGE', payload: messageId });
  };

  // Set typing status
  const setTyping = (contactId, isTyping) => {
    dispatch({ type: 'SET_TYPING', payload: { contactId, isTyping } });
    if (socket) {
      socket.emit('typing', { contactId, isTyping });
    }
  };

  // Search messages
  const searchMessages = (query) => {
    if (!query) return [];

    const searchQuery = query.toLowerCase();
    return state.messages.filter(message =>
      message.content.toLowerCase().includes(searchQuery)
    );
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    sendMessage,
    getMessagesForContact,
    markMessagesAsRead,
    deleteMessage,
    setTyping,
    searchMessages,
    clearError,
    loadMessages,
    reactToMessage
  };

  return (
    <MessagesContext.Provider value={value}>
      {children}
    </MessagesContext.Provider>
  );
};

export const useMessages = () => {
  const context = useContext(MessagesContext);
  if (!context) {
    throw new Error('useMessages must be used within a MessagesProvider');
  }
  return context;
};
