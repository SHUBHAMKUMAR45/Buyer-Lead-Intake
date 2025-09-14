'use client';

import { useAuth } from '@/components/providers/AuthProvider';
import SignInForm from '@/components/auth/SignInForm';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import DashboardContent from '@/components/dashboard/DashboardContent';

export default function DashboardPage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!user) {
    return <SignInForm />;
  }

  return <DashboardContent />;
}