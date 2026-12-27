import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { Button, EmptyState } from '../../components/ui/index.js';

export function NotFoundPage() {
  return (
    <EmptyState
      icon={Compass}
      title="Route not found"
      description="The requested workspace route does not exist. Use the sidebar or return to Overview."
      action={
        <Link to="/">
          <Button variant="primary" size="sm">
            Back to Overview
          </Button>
        </Link>
      }
    />
  );
}
