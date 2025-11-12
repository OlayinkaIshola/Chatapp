import React, { useState } from 'react';
import { useContacts } from '../contexts/ContactsContext';
import { useNotification } from '../contexts/NotificationContext';

const AddContactModal = ({ isOpen, onClose }) => {
  const { addContact } = useContacts();
  const { showSuccess, showError } = useNotification();
  const [emailOrPhone, setEmailOrPhone] = useState('');
  const [name, setName] = useState('');
  const [errors, setErrors] = useState({});

  if (!isOpen) return null;

  const validate = () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Name is required';

    if (!emailOrPhone) {
      errs.emailOrPhone = 'Email or phone is required';
    } else {
      const isEmail = /[^\s@]+@[^\s@]+\.[^\s@]+/.test(emailOrPhone);
      const isPhone = /^\+?\d{7,15}$/.test(emailOrPhone);
      if (!isEmail && !isPhone) {
        errs.emailOrPhone = 'Enter a valid email or phone number';
      }
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    const payload = /@/.test(emailOrPhone)
      ? { name, email: emailOrPhone, phone: '' }
      : { name, email: '', phone: emailOrPhone };

    const res = await addContact(payload);
    if (res?.success) {
      showSuccess('Contact added');
      onClose();
      setName('');
      setEmailOrPhone('');
    } else {
      showError(res?.error || 'Failed to add contact');
    }
  };

  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 10000 }}>
      <div style={{ background: 'white', padding: 20, borderRadius: 12, width: 420, boxShadow: 'var(--shadow-lg)' }}>
        <h3 style={{ marginTop: 0 }}>Add Contact</h3>
        <form onSubmit={handleAdd}>
          <div className="form-group">
            <label className="form-label">Name</label>
            <input className="form-input" value={name} onChange={(e) => setName(e.target.value)} />
            {errors.name && <div className="error-message">{errors.name}</div>}
          </div>
          <div className="form-group">
            <label className="form-label">Email or Phone</label>
            <input className="form-input" value={emailOrPhone} onChange={(e) => setEmailOrPhone(e.target.value)} placeholder="you@example.com or +1234567890" />
            {errors.emailOrPhone && <div className="error-message">{errors.emailOrPhone}</div>}
          </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
            <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn btn-primary">Add</button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default AddContactModal;
