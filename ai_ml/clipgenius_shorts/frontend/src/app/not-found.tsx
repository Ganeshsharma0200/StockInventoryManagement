import Link from 'next/link';
import Button from '@/components/ui/Button';

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-background text-center px-4">
      <div className="w-24 h-24 rounded-2xl gradient-primary flex items-center justify-center mb-8">
        <span className="text-4xl font-bold text-white">404</span>
      </div>
      <h1 className="text-3xl font-bold text-foreground mb-3">Page Not Found</h1>
      <p className="text-muted-foreground mb-8 max-w-md">
        The page you&apos;re looking for doesn&apos;t exist or has been moved.
      </p>
      <Link href="/dashboard">
        <Button size="lg">Back to Dashboard</Button>
      </Link>
    </div>
  );
}
