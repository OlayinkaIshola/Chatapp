import React from 'react';

const MessageStatusIcon = ({ status }) => {
  if (status === 'sending') return <span title="Sending">⏳</span>;
  if (status === 'delivered') return <span title="Delivered">✓</span>;
  if (status === 'read') return <span title="Read">✓✓</span>;
  return null;
};

export default MessageStatusIcon;
