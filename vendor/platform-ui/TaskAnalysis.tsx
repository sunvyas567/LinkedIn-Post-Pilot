import { useEffect, useState } from 'react';
import { AnalysisModePicker, type AnalysisMode } from './AnalysisModePicker';
import { CloudAnalysisConsent, type CloudProviderOption } from './CloudAnalysisConsent';
import { browserAIAvailability, runBrowserAI, type BrowserAIAvailability } from './browserAI';

interface AIClient {
  get<T>(path: string): Promise<T>;
  post<T>(path: string, body: object, options?: { headers?: Record<string, string> }): Promise<T>;
}

interface Props<Input extends object> {
  client: AIClient;
  task: string;
  token: string | null;
  isDemo: boolean;
  airgapped: boolean;
  getInput: () => Input;
  rules: (input: Input) => string;
  browserInstruction: string;
  actionLabel: string;
}

export function TaskAnalysis<Input extends object>({
  client, task, token, isDemo, airgapped, getInput, rules, browserInstruction, actionLabel,
}: Props<Input>) {
  const [mode, setMode] = useState<AnalysisMode>('On-device rules');
  const [availability, setAvailability] = useState<BrowserAIAvailability | 'checking'>('checking');
  const [access, setAccess] = useState<{ token: string; providers: CloudProviderOption[] }>();
  const [preview, setPreview] = useState<{ task: string; input: Input }>();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState<{ content: string; source: string }>();
  const providers = !isDemo && !airgapped && access && access.token === token ? access.providers : [];
  const browserStatus = airgapped && availability !== 'available' ? 'unavailable' : availability;
  const selectedMode = mode === 'Cloud AI' && !providers.length ? 'On-device rules' : mode;

  useEffect(() => {
    let active = true;
    browserAIAvailability().then(status => {
      if (active) setAvailability(status);
    }).catch(() => {
      if (active) setAvailability('unavailable');
    });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!token || isDemo || airgapped) return;
    let active = true;
    client.get<{ cloud_enabled: boolean; tasks: string[]; providers: CloudProviderOption[] }>('/api/v1/ai/capabilities')
      .then(data => {
        if (active && data.cloud_enabled && data.tasks.includes(task)) setAccess({ token, providers: data.providers });
      }).catch(() => {
        if (active) setAccess(undefined);
      });
    return () => { active = false; };
  }, [client, token, task, isDemo, airgapped]);

  async function run(input: Input, selected: AnalysisMode, key?: string, provider?: string) {
    if (selected === 'Cloud AI' && !providers.some(option => option.id === provider)) return;
    setPreview(undefined);
    setError('');
    setResult(undefined);
    setBusy(true);
    try {
      if (selected === 'Cloud AI') {
        const response = await client.post<{ content: string; provider: string; model: string }>(
          '/api/v1/ai/run', { task, input, provider }, {
            headers: key ? { 'X-AI-Api-Key': key } : undefined,
          },
        );
        const label = providers.find(option => option.id === response.provider)?.label ?? response.provider;
        setResult({ content: response.content, source: `${label} · ${response.model}` });
      } else if (selected === 'On-device AI') {
        const content = await runBrowserAI(`${browserInstruction}\n${JSON.stringify(input)}`);
        setResult({ content, source: selected });
      } else {
        setResult({ content: rules(input), source: selected });
      }
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'This action could not be completed.');
    } finally {
      if (selected === 'On-device AI') {
        browserAIAvailability().then(setAvailability).catch(() => setAvailability('unavailable'));
      }
      setBusy(false);
    }
  }

  function start() {
    setError('');
    try {
      const input = getInput();
      if (selectedMode === 'Cloud AI') {
        setPreview({ task, input });
        return;
      }
      if (selectedMode === 'On-device AI' && browserStatus !== 'available') {
        if (browserStatus !== 'downloadable' && browserStatus !== 'downloading') {
          setError('On-device AI is unavailable. Choose on-device rules.');
          return;
        }
        if (!window.confirm('Prepare the browser AI model? Your browser may need to download it.')) return;
        setAvailability('downloading');
      }
      void run(input, selectedMode);
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'Check your inputs and try again.');
    }
  }

  return (
    <div className="space-y-3">
      <AnalysisModePicker mode={selectedMode} onChange={setMode} availability={browserStatus}
        cloudAllowed={providers.length > 0} disabled={busy || !!preview}
        cloudUnavailableMessage="Cloud AI is unavailable for this session." />
      {preview && providers.length > 0 ? (
        <CloudAnalysisConsent payload={preview} recipient="PlatformCore" providers={providers}
          confirmLabel="Send and run" onConfirm={(key, provider) => void run(preview.input, 'Cloud AI', key, provider)}
          onUseLocal={() => void run(preview.input, 'On-device rules')} onCancel={() => setPreview(undefined)} />
      ) : (
        <button type="button" disabled={busy} onClick={start}
          className="rounded-lg px-4 py-2 font-semibold disabled:opacity-50"
          style={{ backgroundColor: '#1d4ed8', color: '#fff' }}>
          {busy ? 'Working…' : actionLabel}
        </button>
      )}
      {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      {result && (
        <div className="rounded-lg border border-slate-200 bg-slate-50 p-3" role="status">
          <p className="mb-2 text-xs font-semibold text-slate-600">{result.source}</p>
          <p className="whitespace-pre-wrap break-words text-sm text-slate-900">{result.content}</p>
        </div>
      )}
    </div>
  );
}
