import React, { useState } from 'react';
import { useMessages } from '../contexts/MessagesContext';
import { useContacts } from '../contexts/ContactsContext';

const SearchPage = () => {
  const { searchMessages } = useMessages();
  const { contacts } = useContacts();
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);

  const handleSearch = (e) => {
    e.preventDefault();
    const messageResults = searchMessages(query);
    setResults(messageResults);
  };

  const getContactName = (contactId) => {
    const contact = contacts.find(c => c.id === contactId);
    return contact ? contact.name : 'Unknown';
  };

  return (
    <div className="container" style={{ maxWidth: 720, paddingTop: '6vh' }}>
      <div style={{ background: 'white', padding: '2rem', borderRadius: 12, boxShadow: 'var(--shadow-lg)' }}>
        <h1 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>Search</h1>

        <form onSubmit={handleSearch} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
          <input
            type="text"
            className="form-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search messages..."
          />
          <button className="btn btn-primary" type="submit">Search</button>
        </form>

        <div>
          {results.length === 0 ? (
            <p style={{ color: 'var(--text-secondary)' }}>No results</p>
          ) : (
            <ul style={{ listStyle: 'none', padding: 0 }}>
              {results.map((result) => (
                <li key={result.id} style={{ padding: '8px 0', borderBottom: '1px solid var(--border-color)' }}>
                  <div style={{ fontWeight: 500 }}>{getContactName(result.contactId)}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 14 }}>{result.content}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: 12 }}>
                    {new Date(result.timestamp).toLocaleString()}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchPage;
