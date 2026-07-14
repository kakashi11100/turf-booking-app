import { ArrowLeft, MapPinOff } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <section className="panel not-found">
      <MapPinOff size={42} />
      <h1>Page not found</h1>
      <p>The page you requested does not exist in this prototype.</p>
      <Link className="primary-button" to="/"><ArrowLeft size={18} /> Return to booking</Link>
    </section>
  );
}
