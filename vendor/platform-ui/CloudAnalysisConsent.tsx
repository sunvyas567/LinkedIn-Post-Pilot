import { useId, useRef, useState } from 'react';
import type { FormEvent } from 'react';

export interface CloudProviderOption {
  id: string;
  label: string;
  model: string;
  credential_modes: ('byok' | 'deployment')[];
}

interface Props {
  payload: object;
  recipient: string;
  note?: string;
  keyProvider?: string;
  requiresOwnKey?: boolean;
  confirmLabel?: string;
  providers?: CloudProviderOption[];
  onConfirm: (apiKey?: string, providerId?: string) => void;
  onUseLocal: () => void;
  onCancel: () => void;
}

export function CloudAnalysisConsent({ payload, recipient, note, keyProvider, requiresOwnKey = false, confirmLabel = 'Send and analyze', providers, onConfirm, onUseLocal, onCancel }: Props) {
  const titleId = useId();
  const [useOwnKey, setUseOwnKey] = useState(requiresOwnKey);
  const [providerId, setProviderId] = useState(providers?.[0]?.id);
  const provider = providers?.find(option => option.id === providerId) ?? providers?.[0];
  const needsKey = provider ? !provider.credential_modes.includes('deployment') : requiresOwnKey;
  const usingKey = needsKey || useOwnKey;
  const keyLabel = provider?.label ?? keyProvider;
  const keyInput = useRef<HTMLInputElement>(null);

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const key = keyInput.current?.value.trim();
    if (usingKey && !key) {
      keyInput.current?.setCustomValidity('Enter your API key.');
      keyInput.current?.reportValidity();
      return;
    }
    if (keyInput.current) keyInput.current.value = '';
    onConfirm(usingKey ? key : undefined, provider?.id);
  }

  return (
    <form onSubmit={submit} aria-labelledby={titleId}
      className="space-y-2 rounded-xl border border-indigo-200 bg-indigo-50 p-3 text-xs">
      <h5 id={titleId} className="font-bold">Send this summary to Cloud AI?</h5>
      {provider && (
        <label className="block">
          Provider
          <select className="ml-2 rounded border border-slate-300 bg-white p-2" value={provider.id}
            onChange={event => {
              if (keyInput.current) keyInput.current.value = '';
              setProviderId(event.target.value);
              setUseOwnKey(false);
            }}>
            {providers?.map(option => <option key={option.id} value={option.id}>{option.label}</option>)}
          </select>
          <span className="ml-2">{provider.model}</span>
        </label>
      )}
      <p>{recipient}{provider ? ` and ${provider.label}` : ''} will receive the summary below. {note}</p>
      <pre className="max-h-48 overflow-auto rounded bg-white p-2">{JSON.stringify(provider ? { ...payload, provider: provider.id } : payload, null, 2)}</pre>
      {keyLabel && (
        <>
          {!needsKey && <label className="flex items-center gap-2">
            <input type="checkbox" checked={useOwnKey} onChange={event => setUseOwnKey(event.target.checked)} />
            Use my {keyLabel} key for this run
          </label>}
          {usingKey ? (
            <label className="block">
              {keyLabel} API key
              <input ref={keyInput} type="password" autoComplete="off" spellCheck={false} required maxLength={512}
                className="mt-1 block w-full rounded border border-slate-300 bg-white p-2"
                onInput={event => event.currentTarget.setCustomValidity('')} />
              <span className="mt-1 block">The server will use this key for this request and discard it afterward.</span>
            </label>
          ) : <p>This run uses the key configured by the app.</p>}
        </>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className="rounded bg-indigo-700 px-3 py-2 text-white">{confirmLabel}</button>
        <button type="button" className="rounded border border-indigo-300 px-3 py-2" onClick={onUseLocal}>Run on-device rules</button>
        <button type="button" className="px-3 py-2 underline" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}
