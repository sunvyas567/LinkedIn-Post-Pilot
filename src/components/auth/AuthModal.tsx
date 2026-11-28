import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Login from '../../pages/Login';

export default function AuthModal() {
  const { authModalMode, closeAuthModal } = useAuth();
  const dialog = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (authModalMode && !dialog.current?.open) dialog.current?.showModal();
    if (!authModalMode && dialog.current?.open) dialog.current.close();
  }, [authModalMode]);

  return (
    <dialog ref={dialog} className="platform-dialog" aria-label="Account access" onCancel={closeAuthModal}>
      <button type="button" onClick={closeAuthModal}>Close</button>
      {authModalMode === 'login' && <Login onSuccess={closeAuthModal} />}
      {authModalMode === 'register' && (
        <Link to={'/register' + (new URLSearchParams(window.location.search).has('invite') ? window.location.search : '')} onClick={closeAuthModal}>
          Continue to registration
        </Link>
      )}
    </dialog>
  );
}
