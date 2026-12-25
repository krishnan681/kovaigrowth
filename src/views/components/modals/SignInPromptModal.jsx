import React from 'react';
import { Link } from 'react-router-dom';
import { Lock, LogIn } from 'lucide-react';
import { Modal } from './Modal';

export function SignInPromptModal({
  isOpen,
  onClose,
  company = null,
  title = 'Sign In Required',
  message = 'Please sign in to view full business details.'
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} maxWidth={440}>
      <div className="d-flex flex-column align-items-center text-center gap-3 py-1">
        <div
          style={{
            width: 52,
            height: 52,
            borderRadius: 'var(--radius-md)',
            backgroundColor: 'var(--color-primary-tint)',
            color: 'var(--color-primary)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}
          aria-hidden="true"
        >
          <Lock size={22} />
        </div>

        <div>
          {company?.name && (
            <div className="fw-700 mb-1" style={{ color: 'var(--color-text-primary)', fontSize: '1rem' }}>
              {company.name}
            </div>
          )}
          <p className="text-sm text-muted mb-0">{message}</p>
        </div>

        <div className="d-flex gap-2 justify-content-center flex-wrap w-100 mt-1">
          <Link to="/login" className="btn btn-primary" onClick={onClose}>
            <LogIn size={16} aria-hidden="true" />
            <span>Sign In</span>
          </Link>
          <Link to="/register" className="btn btn-outline" onClick={onClose}>
            Create Account
          </Link>
        </div>
      </div>
    </Modal>
  );
}
