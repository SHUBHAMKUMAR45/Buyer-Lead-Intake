import { Suspense } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Header from '@/components/layout/Header';
import BuyerTable from '@/components/buyers/BuyerTable';
import BuyerFilters from '@/components/buyers/BuyerFilters';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { Plus, Users, Download, Upload } from 'lucide-react';

// This will be replaced with actual data fetching
const mockBuyers = [
  {
    id: '1',
    fullName: 'John Doe',
    email: 'john@example.com',
    phone: '9876543210',
    city: 'Chandigarh' as const,
    propertyType: 'Apartment' as const,
    bhk: '3' as const,
    purpose: 'Buy' as const,
    budgetMin: 5000000,
    budgetMax: 8000000,
    timeline: '0-3m' as const,
    source: 'Website' as const,
    status: 'New' as const,
    notes: 'Looking for a 3BHK apartment in Chandigarh',
    tags: ['urgent', 'high-budget'],
    ownerId: 'user-1',
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

interface PageProps {
  searchParams: {
    page?: string;
    search?: string;
    city?: string;
    propertyType?: string;
    status?: string;
    timeline?: string;
  };
}

export default function BuyersPage({ searchParams }: PageProps) {
  const currentPage = parseInt(searchParams.page || '1');
  const searchQuery = searchParams.search || '';
  const cityFilter = searchParams.city;
  const propertyTypeFilter = searchParams.propertyType;
  const statusFilter = searchParams.status;
  const timelineFilter = searchParams.timeline;

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header Section */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Buyer Leads</h1>
            <p className="text-gray-600">Manage and track your real estate buyer leads</p>
          </div>
          
          <div className="flex items-center space-x-3">
            <Button variant="outline" size="sm">
              <Upload className="w-4 h-4 mr-2" />
              Import CSV
            </Button>
            <Button variant="outline" size="sm">
              <Download className="w-4 h-4 mr-2" />
              Export CSV
            </Button>
            <Button asChild>
              <Link href="/buyers/new">
                <Plus className="w-4 h-4 mr-2" />
                New Lead
              </Link>
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-blue-100 rounded-lg">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Total Leads</p>
                  <p className="text-2xl font-semibold text-gray-900">1,247</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-green-100 rounded-lg">
                  <Users className="w-6 h-6 text-green-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">Converted</p>
                  <p className="text-2xl font-semibold text-gray-900">87</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-yellow-100 rounded-lg">
                  <Users className="w-6 h-6 text-yellow-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">In Progress</p>
                  <p className="text-2xl font-semibold text-gray-900">432</p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card>
            <CardContent className="p-6">
              <div className="flex items-center">
                <div className="p-2 bg-red-100 rounded-lg">
                  <Users className="w-6 h-6 text-red-600" />
                </div>
                <div className="ml-4">
                  <p className="text-sm text-gray-600">New This Week</p>
                  <p className="text-2xl font-semibold text-gray-900">23</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Filters */}
        <Suspense fallback={<div className="mb-6 h-16 bg-gray-100 rounded-lg animate-pulse" />}>
          <BuyerFilters />
        </Suspense>

        {/* Buyers Table */}
        <Suspense
          fallback={
            <Card>
              <CardContent className="py-8">
                <div className="flex items-center justify-center">
                  <LoadingSpinner size="lg" />
                </div>
              </CardContent>
            </Card>
          }
        >
          <BuyerTable buyers={mockBuyers} currentUserId="user-1" />
        </Suspense>

        {/* Pagination */}
        <div className="mt-6 flex items-center justify-between">
          <p className="text-sm text-gray-600">
            Showing 1 to 10 of 1,247 results
          </p>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm" disabled>
              Previous
            </Button>
            <Button variant="outline" size="sm">
              1
            </Button>
            <Button variant="outline" size="sm">
              2
            </Button>
            <Button variant="outline" size="sm">
              3
            </Button>
            <Button variant="outline" size="sm">
              Next
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}