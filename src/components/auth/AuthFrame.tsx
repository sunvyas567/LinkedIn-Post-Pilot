import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { appDefaults } from '../../app.config';
import { APP_NAME, AUTH_IMAGE_URL, AUTH_LOGO_URL } from '../../platform/config';

export default function AuthFrame({ children, compact = false, invitation = false }: {
  children: ReactNode;
  compact?: boolean;
  invitation?: boolean;
}) {
  const mark = (
    <span className={`auth-symbol ${invitation ? 'auth-symbol--invite' : 'auth-symbol--lock'}`}>
      <span />
    </span>
  );

  return (
    <div className={`auth-view${compact ? ' auth-view--compact' : ''}`}>
      <div className="auth-card-frame">
        <section className="platform-form auth-form">
          <div className="auth-brand">
            <img className="auth-logo" src={AUTH_LOGO_URL} alt="" width="36" height="36" />
            {appDefaults.hasWelcomePage && !compact ? <Link to="/">{APP_NAME}</Link> : <strong>{APP_NAME}</strong>}
          </div>
          {children}
        </section>
        {!compact && (
          <div className="auth-art" aria-hidden="true">
            <img className="auth-art-image" src={AUTH_IMAGE_URL} alt="" />
            <div className="auth-art-mark">{mark}</div>
          </div>
        )}
      </div>
    </div>
  );
}
