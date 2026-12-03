type DeploymentMode = 'saas' | 'vpc' | 'airgapped';

export function deploymentMode(configured?: string): DeploymentMode {
  if (configured === 'vpc') return 'vpc';
  if (configured === 'airgapped') return 'airgapped';
  return 'saas';
}

const labels: Record<DeploymentMode, string> = {
  saas: 'Hosted SaaS',
  vpc: 'Private VPC',
  airgapped: 'On-prem',
};

export function DeploymentSignInNotice({ mode, helpUrl }: { mode: DeploymentMode; helpUrl?: string }) {
  const safeHelpUrl = helpUrl?.startsWith('https://') ? helpUrl : undefined;
  return (
    <div className="auth-deployment-notice">
      <p><strong>{labels[mode]}</strong></p>
      <p>{mode === 'saas'
        ? 'If your organization uses a private or on-prem installation, sign in using the URL provided by your administrator.'
        : 'Sign in with the account provided for this deployment. Contact your administrator if you need access.'}</p>
      {safeHelpUrl && <p><a href={safeHelpUrl}>Sign-in help</a></p>}
    </div>
  );
}
