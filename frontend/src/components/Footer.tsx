import React from 'react';
import './Footer.css';

const Footer: React.FC = () => {
  return (
    <footer className="app-footer">
      <div className="app-footer-divider" />
      <p className="app-footer-text">PromptDeck &copy; {new Date().getFullYear()}</p>
    </footer>
  );
};

export default Footer;
