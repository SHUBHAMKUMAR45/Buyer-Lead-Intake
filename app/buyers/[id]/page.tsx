'use client';

import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import Header from '@/components/layout/Header';
import { LoadingSpinner } from '@/components/ui/loading-spinner';
import { EmptyState } from '@/components/ui/empty-state';
import { useAuth } from '@/components/providers/AuthProvider';
import { Edit, ArrowLeft, Phone, Mail, MapPin, Calendar, DollarSign, Clock, Tag, FileText, History } from 'lucide-react';
import { formatCurrency, formatDate } from '@/lib/utils/formatters';
import { cn } from '@/lib/utils';
import type { SelectBuyer } from '@/lib/db/schema';
import { toast } from 'sonner';

const statusColors = {
  'New': 'bg-blue-100 text-blue-800',
  'Qualified': 'bg-yellow-100 text-yellow-800',
  'Contacted': 'bg-purple-100 text-purple-800',
  'Visited': 'bg-orange-100 text-orange-800',
  'Negotiation': 'bg-indigo-100 text-indigo-800',
  'Converted': 'bg-green-100 text-green-800',
  'Dropped': 'bg-red-100 text-red-800',
};

interface HistoryEntry {
  id: string;
  changedAt: string;
  changedBy: string;
  changedByEmail: string;
  diff: Record<string, { old: any; new: any }>;
}

export default function BuyerDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const [buyer, setBuyer] = useState<SelectBuyer | null>(null);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const buyerId = params.id as string;
  const canEdit = user && buyer && buyer.ownerId === user.id;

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

        if (!response.ok) {
          throw new Error('Failed to fetch buyer');
        }

        const buyerData = await response.json();
        setBuyer(buyerData);

        // Fetch history
        setHistoryLoading(true);
        try {
          const historyResponse = await fetch(`/api/buyers/${buyerId}/history`, {
            headers: {
              'Authorization': `Bearer ${user.session?.access_token}`,
            },
          });

          if (historyResponse.ok) {
            const historyData = await historyResponse.json();
            setHistory(historyData);
          }
        } catch (error) {
          console.error('Failed to fetch history:', error);
        } finally {
          setHistoryLoading(false);
        }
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
            title="Buyer Not Found"
            description={error || "The buyer you're looking for doesn't exist or you don't have permission to view it."}
            action={{
              label: 'Back to Leads',
              href: '/buyers',
            }}
          />
        </div>
      </div>
    );
  }

  const formatFieldName = (field: string): string => {
    const fieldNames: Record<string, string> = {
      fullName: 'Full Name',
      propertyType: 'Property Type',
      budgetMin: 'Budget Minimum',
      budgetMax: 'Budget Maximum',
      // Add more mappings as needed
    };
    return fieldNames[field] || field.charAt(0).toUpperCase() + field.slice(1);
  };

  const formatFieldValue = (field: string, value: any): string => {
    if (value === null || value === undefined) return 'Not set';
    
    switch (field) {
      case 'budgetMin':
      case 'budgetMax':
        return typeof value === 'number' ? formatCurrency(value) : value.toString();
      case 'tags':
        return Array.isArray(value) ? value.join(', ') : value.toString();
      default:
        return value.toString();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center space-x-4">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.back()}
              className="flex items-center space-x-2"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back</span>
            </Button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{buyer.fullName}</h1>
              <p className="text-gray-600">Lead Details</p>
            </div>
          </div>
          
          {canEdit && (
            <Button asChild>
              <Link href={`/buyers/${buyer.id}/edit`}>
                <Edit className="w-4 h-4 mr-2" />
                Edit Lead
              </Link>
            </Button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Details */}
          <div className="lg:col-span-2 space-y-6">
            {/* Contact Information */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Phone className="w-5 h-5" />
                  <span>Contact Information</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Phone</label>
                    <div className="flex items-center space-x-2 mt-1">
                      <Phone className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">{buyer.phone}</span>
                    </div>
                  </div>
                  
                  {buyer.email && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">Email</label>
                      <div className="flex items-center space-x-2 mt-1">
                        <Mail className="w-4 h-4 text-gray-400" />
                        <span className="font-medium">{buyer.email}</span>
                      </div>
                    </div>
                  )}
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500">City</label>
                    <div className="flex items-center space-x-2 mt-1">
                      <MapPin className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">{buyer.city}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Property Requirements */}
            <Card>
              <CardHeader>
                <CardTitle>Property Requirements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Property Type</label>
                    <div className="mt-1 font-medium">{buyer.propertyType}</div>
                  </div>
                  
                  {buyer.bhk && (
                    <div>
                      <label className="text-sm font-medium text-gray-500">BHK</label>
                      <div className="mt-1 font-medium">{buyer.bhk}</div>
                    </div>
                  )}
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500">Purpose</label>
                    <div className="mt-1 font-medium">{buyer.purpose}</div>
                  </div>
                </div>

                {(buyer.budgetMin || buyer.budgetMax) && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Budget Range</label>
                    <div className="flex items-center space-x-2 mt-1">
                      <DollarSign className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">
                        {buyer.budgetMin && formatCurrency(buyer.budgetMin)}
                        {buyer.budgetMin && buyer.budgetMax && ' - '}
                        {buyer.budgetMax && formatCurrency(buyer.budgetMax)}
                      </span>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Additional Information */}
            <Card>
              <CardHeader>
                <CardTitle>Additional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Timeline</label>
                    <div className="flex items-center space-x-2 mt-1">
                      <Clock className="w-4 h-4 text-gray-400" />
                      <span className="font-medium">{buyer.timeline}</span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500">Source</label>
                    <div className="mt-1 font-medium">{buyer.source}</div>
                  </div>
                </div>

                {buyer.tags && buyer.tags.length > 0 && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Tags</label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {buyer.tags.map((tag, index) => (
                        <Badge key={index} variant="outline">
                          <Tag className="w-3 h-3 mr-1" />
                          {tag}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {buyer.notes && (
                  <div>
                    <label className="text-sm font-medium text-gray-500">Notes</label>
                    <div className="mt-1 text-gray-900 whitespace-pre-wrap">
                      {buyer.notes}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Status & Dates */}
            <Card>
              <CardHeader>
                <CardTitle>Lead Status</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <label className="text-sm font-medium text-gray-500">Current Status</label>
                  <div className="mt-2">
                    <Badge
                      variant="secondary"
                      className={cn('text-sm', statusColors[buyer.status as keyof typeof statusColors])}
                    >
                      {buyer.status}
                    </Badge>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Created</label>
                    <div className="flex items-center space-x-2 mt-1">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{formatDate(buyer.createdAt)}</span>
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-sm font-medium text-gray-500">Last Updated</label>
                    <div className="flex items-center space-x-2 mt-1">
                      <Calendar className="w-4 h-4 text-gray-400" />
                      <span className="text-sm">{formatDate(buyer.updatedAt)}</span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Change History */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <History className="w-5 h-5" />
                  <span>Recent Changes</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {historyLoading ? (
                  <div className="flex items-center justify-center py-4">
                    <LoadingSpinner size="sm" />
                  </div>
                ) : history.length > 0 ? (
                  <div className="space-y-3">
                    {history.map((entry) => (
                      <div key={entry.id} className="border-l-2 border-gray-200 pl-4 pb-3 last:pb-0">
                        <div className="flex items-center justify-between">
                          <span className="text-sm font-medium text-gray-900">
                            {entry.changedBy || 'Unknown User'}
                          </span>
                          <span className="text-xs text-gray-500">
                            {formatDate(entry.changedAt)}
                          </span>
                        </div>
                        
                        <div className="mt-1 space-y-1">
                          {Object.entries(entry.diff).map(([field, change]) => (
                            <div key={field} className="text-xs text-gray-600">
                              <span className="font-medium">{formatFieldName(field)}:</span>
                              {' '}
                              <span className="text-red-600">
                                {formatFieldValue(field, change.old)}
                              </span>
                              {' → '}
                              <span className="text-green-600">
                                {formatFieldValue(field, change.new)}
                              </span>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-gray-500">No changes recorded yet.</p>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}