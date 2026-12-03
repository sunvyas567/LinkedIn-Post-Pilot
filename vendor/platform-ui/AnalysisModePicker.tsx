import type { BrowserAIAvailability } from './browserAI';

export type AnalysisMode = 'On-device rules' | 'On-device AI' | 'Cloud AI';

const browserStatus = {
  checking: 'Checking availability',
  unavailable: 'Unavailable on this browser or device',
  downloadable: 'Available after model download',
  downloading: 'Model downloading',
  available: 'Ready',
};

interface Props {
  mode: AnalysisMode;
  onChange: (mode: AnalysisMode) => void;
  availability: BrowserAIAvailability | 'checking';
  cloudAllowed: boolean;
  cloudUnavailableMessage?: string;
  disabled?: boolean;
}

export function AnalysisModePicker({ mode, onChange, availability, cloudAllowed, cloudUnavailableMessage, disabled }: Props) {
  const browserAllowed = availability !== 'unavailable' && availability !== 'checking';
  return (
    <div className="space-y-1 text-xs text-slate-600">
      <label className="flex w-fit flex-col gap-1 font-semibold text-slate-700">
        Analysis mode
        <select value={mode} disabled={disabled}
          className="rounded-lg border border-slate-300 bg-white p-2"
          onChange={event => onChange(event.target.value as AnalysisMode)}>
          <option>On-device rules</option>
          <option disabled={!browserAllowed}>On-device AI</option>
          {cloudAllowed && <option>Cloud AI</option>}
        </select>
      </label>
      <p role="status"><strong>On-device AI</strong> · {browserStatus[availability]}</p>
      {browserAllowed && <p>Model supplied by your browser. The exact version is unspecified.</p>}
      {!cloudAllowed && cloudUnavailableMessage && <p>{cloudUnavailableMessage}</p>}
    </div>
  );
}
