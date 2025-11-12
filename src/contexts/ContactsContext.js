import { createContext, useContext, useReducer, useEffect, useCallback } from 'react';
import { useAuth } from './AuthContext';

const ContactsContext = createContext();

// Contacts reducer
const contactsReducer = (state, action) => {
  switch (action.type) {
    case 'SET_LOADING':
      return {
        ...state,
        loading: action.payload
      };
    case 'SET_CONTACTS':
      return {
        ...state,
        contacts: action.payload,
        loading: false
      };
    case 'ADD_CONTACT':
      return {
        ...state,
        contacts: [...state.contacts, action.payload]
      };
    case 'UPDATE_CONTACT':
      return {
        ...state,
        contacts: state.contacts.map(contact =>
          contact.id === action.payload.id
            ? { ...contact, ...action.payload.updates }
            : contact
        )
      };
    case 'DELETE_CONTACT':
      return {
        ...state,
        contacts: state.contacts.filter(contact => contact.id !== action.payload)
      };
    case 'SET_SEARCH_QUERY':
      return {
        ...state,
        searchQuery: action.payload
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
  contacts: [],
  loading: false,
  error: null,
  searchQuery: ''
};

export const ContactsProvider = ({ children }) => {
  const [state, dispatch] = useReducer(contactsReducer, initialState);
  const { user, isAuthenticated } = useAuth();

  // Load contacts when user is authenticated
  const loadContacts = useCallback(() => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const savedContacts = localStorage.getItem(`chatapp_contacts_${user.id}`);
      const contacts = savedContacts ? JSON.parse(savedContacts) : getDefaultContacts();
      if (!savedContacts) {
        localStorage.setItem(`chatapp_contacts_${user.id}`, JSON.stringify(contacts));
      }
      dispatch({ type: 'SET_CONTACTS', payload: contacts });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to load contacts' });
    }
  }, [user]);

  useEffect(() => {
    if (isAuthenticated && user) {
      loadContacts();
    }
  }, [isAuthenticated, user, loadContacts]);

  // Load contacts from localStorage

  // Get default contacts for demo
  const getDefaultContacts = () => [
    {
      id: '1',
      name: 'Alice Johnson',
      email: 'alice@example.com',
      phone: '+1234567890',
      avatar: null,
      status: 'online',
      lastMessage: 'Hey, how are you doing?',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 30).toISOString(), // 30 minutes ago
      unreadCount: 2
    },
    {
      id: '2',
      name: 'Bob Smith',
      email: 'bob@example.com',
      phone: '+1234567891',
      avatar: null,
      status: 'offline',
      lastMessage: 'Thanks for the help!',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
      unreadCount: 0
    },
    {
      id: '3',
      name: 'Carol Davis',
      email: 'carol@example.com',
      phone: '+1234567892',
      avatar: null,
      status: 'away',
      lastMessage: 'See you tomorrow',
      lastMessageTime: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), // 1 day ago
      unreadCount: 1
    }
  ];

  // Add new contact
  const addContact = async (contactData) => {
    dispatch({ type: 'SET_LOADING', payload: true });
    
    try {
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 500));
      
      const newContact = {
        id: contactData.id || Date.now().toString(),
        ...contactData,
        avatar: null,
        status: 'offline',
        lastMessage: '',
        lastMessageTime: new Date().toISOString(),
        unreadCount: 0
      };

      const updatedContacts = [...state.contacts, newContact];
      localStorage.setItem(`chatapp_contacts_${user.id}`, JSON.stringify(updatedContacts));
      
      dispatch({ type: 'ADD_CONTACT', payload: newContact });
      return { success: true };
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: 'Failed to add contact' });
      return { success: false, error: error.message };
    }
  };

  // Update contact
  const updateContact = (contactId, updates) => {
    const updatedContacts = state.contacts.map(contact =>
      contact.id === contactId ? { ...contact, ...updates } : contact
    );
    
    localStorage.setItem(`chatapp_contacts_${user.id}`, JSON.stringify(updatedContacts));
    dispatch({ type: 'UPDATE_CONTACT', payload: { id: contactId, updates } });
  };

  // Delete contact
  const deleteContact = (contactId) => {
    const updatedContacts = state.contacts.filter(contact => contact.id !== contactId);
    localStorage.setItem(`chatapp_contacts_${user.id}`, JSON.stringify(updatedContacts));
    dispatch({ type: 'DELETE_CONTACT', payload: contactId });
  };

  // Search contacts
  const setSearchQuery = (query) => {
    dispatch({ type: 'SET_SEARCH_QUERY', payload: query });
  };

  // Get filtered contacts based on search query
  const getFilteredContacts = () => {
    if (!state.searchQuery) return state.contacts;
    
    const query = state.searchQuery.toLowerCase();
    return state.contacts.filter(contact =>
      contact.name.toLowerCase().includes(query) ||
      contact.email.toLowerCase().includes(query) ||
      contact.phone.includes(query)
    );
  };

  // Clear error
  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value = {
    ...state,
    addContact,
    updateContact,
    deleteContact,
    setSearchQuery,
    getFilteredContacts,
    clearError,
    loadContacts
  };

  return (
    <ContactsContext.Provider value={value}>
      {children}
    </ContactsContext.Provider>
  );
};

export const useContacts = () => {
  const context = useContext(ContactsContext);
  if (!context) {
    throw new Error('useContacts must be used within a ContactsProvider');
  }
  return context;
};
