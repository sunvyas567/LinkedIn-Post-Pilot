import { useAuth } from '../../context/AuthContext';
import LinkedInWorkspace from './components/LinkedInWorkspace';

export default function Workspace() {
  const { user, isDemo } = useAuth();
  return <LinkedInWorkspace user={user} isDemo={isDemo} />;
}
