import { usePersona } from '../../context/PersonaContext';
import { CustomCursor } from './CustomCursor';
import { RecruiterCursor } from '../recruiter/RecruiterCursor';

// Recruiters get their own cursor wherever they go on the site; everyone else keeps the default one.
export const SiteCursor = () => {
  const { persona } = usePersona();
  return persona === 'recruiter' ? <RecruiterCursor /> : <CustomCursor />;
};
