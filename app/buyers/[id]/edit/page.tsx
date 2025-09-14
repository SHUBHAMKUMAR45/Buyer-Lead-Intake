'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import BuyerForm from '@/components/buyers/BuyerForm';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { useAuth } from '@/components/providers/AuthProvider';
import { FileText } from 'lucide-react';
import type { SelectBuyer, InsertBuyer } from '@/lib/db/schema';
import { toast } from 'sonner';

export default function EditBuyerPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [buyer, setBuyer] = useState<SelectBuyer | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buyerId = params.id as string;

  useEffect(() => {
    async function fetchBuyer() {
      if (!user) return;

      try {
        const response = await fetch(`/api/buyers/${buyerId}`, {
          headers: {
            'Authorization': `Bearer ${user.session?.access_token}`,
          },
        });

        if (response.status === 404) {
          setError('Buyer not found');
          return;
        }

        if (response.status === 403) {
          setError("You don't have permission to edit this buyer");
          return;
        }

        if (!response.ok) {
          throw new Error('Failed to fetch buyer');
        }

        const buyerData = await response.json();
        
        // Check if user owns this buyer
        if (buyerData.ownerId !== user.id) {
          setError("You don't have permission to edit this buyer");
          return;
        }

        setBuyer(buyerData);
      } catch (error) {
        console.error('Error fetching buyer:', error);
        setError('Failed to load buyer details');
        toast.error('Failed to load buyer details');
      } finally {
        setLoading(false);
      }
    }

    fetchBuyer();
  }, [buyerId, user]);

  const handleSubmit = async (data: InsertBuyer) => {
    if (!buyer) return;

    setSaving(true);
    try {
      const response = await fetch(`/api/buyers/${buyerId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${user?.session?.access_token}`,
        },
        body: JSON.stringify({
          ...data,
          updatedAt: buyer.updatedAt, // For optimistic concurrency control
        }),
      });

      if (response.status === 409) {
        toast.error('This buyer has been modified by another user. Please refresh the page and try again.');
        return;
      }

      if (!response.ok) {
        const result = await response.json();
        throw new Error(result.error || 'Failed to update buyer');
      }

      toast.success('Buyer lead updated successfully!');
      router.push(`/buyers/${buyerId}`);
    } catch (error) {
      console.error('Error updating buyer:', error);
      toast.error(error instanceof Error ? error.message : 'Failed to update buyer lead');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-center justify-center h-64">
            <LoadingSpinner size="lg" />
          </div>
        </div>
      </div>
    );
  }

  if (error || !buyer) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <EmptyState
            icon={<FileText className="w-12 h-12" />}
            title="Cannot Edit Buyer"
            description={error || "The buyer you're trying to edit doesn't exist or you don't have permission to edit it."}
            action={{
              label: 'Back to Leads',
              href: '/buyers',
            }}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Edit Lead</h1>
          <p className="text-gray-600">Update {buyer.fullName}'s information</p>
        </div>

        <BuyerForm
          initialData={buyer}
          onSubmit={handleSubmit}
          submitLabel="Update Lead"
          isLoading={saving}
        />
      </div>
    </div>
  );
}