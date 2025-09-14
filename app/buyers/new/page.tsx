'use client';

import { useRouter } from 'next/navigation';
import Header from '@/components/layout/Header';
import BuyerForm from '@/components/buyers/BuyerForm';
import { type InsertBuyer } from '@/lib/db/schema';
import { toast } from 'sonner';

export default function NewBuyerPage() {
  const router = useRouter();

  const handleSubmit = async (data: InsertBuyer) => {
    try {
      // TODO: Replace with actual API call
      console.log('Creating buyer:', data);
      
      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      toast.success('Buyer lead created successfully!');
      router.push('/buyers');
    } catch (error) {
      console.error('Error creating buyer:', error);
      toast.error('Failed to create buyer lead. Please try again.');
      throw error;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-bold text-gray-900">Create New Lead</h1>
          <p className="text-gray-600">Add a new buyer lead to the system</p>
        </div>

        <BuyerForm 
          onSubmit={handleSubmit}
          submitLabel="Create Lead"
        />
      </div>
    </div>
  );
}