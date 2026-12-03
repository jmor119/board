import { useState } from 'react';
import { createPortal } from 'react-dom';
import { Settings } from 'lucide-react';
import { Modal } from './ui';
import { colorSchemes, currentColorScheme, selectColorScheme } from './color-scheme';

export default function AccountSettings({
  displayName,
  email,
}: {
  displayName: string | null;
  email: string | null;
}) {
  const [open, setOpen] = useState(false);
  const [scheme, setScheme] = useState(currentColorScheme);
  const [saved, setSaved] = useState(true);

  return (
    <>
      <button
        className="account-settings-button"
        aria-label={`Settings for ${displayName || email || 'your account'}`}
        aria-haspopup="dialog"
        aria-expanded={open}
        title="Settings"
        onClick={(event) => {
          // Safari does not focus buttons on pointer clicks; Modal restores this focus.
          event.currentTarget.focus();
          setScheme(currentColorScheme());
          setOpen(true);
        }}
      >
        <span className="avatar">{(displayName || email || 'Y').slice(0, 1).toUpperCase()}</span>
        <span className="account-settings-name">
          <b>{displayName || 'Your account'}</b>
          <small>{email}</small>
        </span>
        <Settings size={14} className="account-settings-icon" aria-hidden="true" />
      </button>
      {open &&
        createPortal(
          <Modal
            title="Settings"
            subtitle="Make Board feel like your space."
            onClose={() => setOpen(false)}
          >
            <fieldset className="appearance-settings">
              <legend>Colour scheme</legend>
              <p className="muted" id="colour-scheme-help">
                Choose a palette to apply it instantly. Your choice is saved in this browser.
              </p>
              <div className="scheme-options" aria-describedby="colour-scheme-help">
                {colorSchemes.map((option) => (
                  <label className="scheme-option" data-color-scheme={option.id} key={option.id}>
                    <input
                      type="radio"
                      name="colour-scheme"
                      value={option.id}
                      checked={scheme === option.id}
                      onChange={() => {
                        setScheme(option.id);
                        setSaved(selectColorScheme(option.id));
                      }}
                    />
                    <span className="scheme-preview" aria-hidden="true">
                      <i />
                      <i />
                      <i />
                    </span>
                    <span className="scheme-name">{option.name}</span>
                    <span className="scheme-description">{option.description}</span>
                  </label>
                ))}
              </div>
            </fieldset>
            <p className="appearance-status" role="status">
              {saved
                ? 'Your palette changes only how Board looks for you.'
                : 'Applied for now. Browser storage is unavailable, so this choice may reset when you reload.'}
            </p>
            <button className="primary full-width" onClick={() => setOpen(false)}>
              Done
            </button>
          </Modal>,
          document.body,
        )}
    </>
  );
}
