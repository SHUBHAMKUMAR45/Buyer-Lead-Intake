'use client';

import { useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Card, CardContent } from '@/components/ui/card';
import { Eye, Edit, Phone, Mail, MapPin } from 'lucide-react';
import { type SelectBuyer } from '@/lib/db/schema';
import { formatCurrency, formatDate } from '@/lib/utils/formatters';
import { cn } from '@/lib/utils';

interface BuyerTableProps {
  buyers: SelectBuyer[];
  currentUserId?: string;
}

const statusColors = {
  'New': 'bg-blue-100 text-blue-800',
  'Qualified': 'bg-yellow-100 text-yellow-800', 
  'Contacted': 'bg-purple-100 text-purple-800',
  'Visited': 'bg-orange-100 text-orange-800',
  'Negotiation': 'bg-indigo-100 text-indigo-800',
  'Converted': 'bg-green-100 text-green-800',
  'Dropped': 'bg-red-100 text-red-800',
};

export default function BuyerTable({ buyers, currentUserId }: BuyerTableProps) {
  if (buyers.length === 0) {
    return (
      <Card>
        <CardContent className="py-8">
          <div className="text-center text-gray-500">
            <p>No buyer leads found matching your criteria.</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="bg-white shadow-sm rounded-lg border">
      {/* Desktop Table */}
      <div className="hidden md:block overflow-x-auto">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name & Contact</TableHead>
              <TableHead>Location</TableHead>
              <TableHead>Property Details</TableHead>
              <TableHead>Budget Range</TableHead>
              <TableHead>Timeline</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Last Updated</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {buyers.map((buyer) => {
              const canEdit = currentUserId === buyer.ownerId;
              
              return (
                <TableRow key={buyer.id} className="hover:bg-gray-50">
                  <TableCell>
                    <div className="space-y-1">
                      <div className="font-medium text-gray-900">{buyer.fullName}</div>
                      <div className="flex items-center space-x-3 text-sm text-gray-600">
                        <div className="flex items-center space-x-1">
                          <Phone className="w-3 h-3" />
                          <span>{buyer.phone}</span>
                        </div>
                        {buyer.email && (
                          <div className="flex items-center space-x-1">
                            <Mail className="w-3 h-3" />
                            <span>{buyer.email}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center space-x-1 text-sm">
                      <MapPin className="w-3 h-3 text-gray-400" />
                      <span>{buyer.city}</span>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="space-y-1">
                      <div className="text-sm font-medium">{buyer.propertyType}</div>
                      <div className="text-xs text-gray-600">
                        {buyer.bhk && `${buyer.bhk} BHK • `}{buyer.purpose}
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="text-sm">
                      {buyer.budgetMin || buyer.budgetMax ? (
                        <div>
                          {buyer.budgetMin && formatCurrency(buyer.budgetMin)}
                          {buyer.budgetMin && buyer.budgetMax && ' - '}
                          {buyer.budgetMax && formatCurrency(buyer.budgetMax)}
                        </div>
                      ) : (
                        <span className="text-gray-400">Not specified</span>
                      )}
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <span className="text-sm">{buyer.timeline}</span>
                  </TableCell>
                  
                  <TableCell>
                    <Badge 
                      variant="secondary"
                      className={cn(statusColors[buyer.status as keyof typeof statusColors])}
                    >
                      {buyer.status}
                    </Badge>
                  </TableCell>
                  
                  <TableCell>
                    <span className="text-sm text-gray-600">
                      {formatDate(buyer.updatedAt)}
                    </span>
                  </TableCell>
                  
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end space-x-2">
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="h-8 w-8 p-0"
                      >
                        <Link href={`/buyers/${buyer.id}`}>
                          <Eye className="w-4 h-4" />
                          <span className="sr-only">View lead</span>
                        </Link>
                      </Button>
                      {canEdit && (
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="h-8 w-8 p-0"
                        >
                          <Link href={`/buyers/${buyer.id}/edit`}>
                            <Edit className="w-4 h-4" />
                            <span className="sr-only">Edit lead</span>
                          </Link>
                        </Button>
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden">
        {buyers.map((buyer) => {
          const canEdit = currentUserId === buyer.ownerId;
          
          return (
            <div key={buyer.id} className="p-4 border-b last:border-b-0">
              <div className="space-y-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-medium text-gray-900">{buyer.fullName}</h3>
                    <p className="text-sm text-gray-600">{buyer.phone}</p>
                    {buyer.email && (
                      <p className="text-sm text-gray-600">{buyer.email}</p>
                    )}
                  </div>
                  <Badge 
                    variant="secondary"
                    className={cn('text-xs', statusColors[buyer.status as keyof typeof statusColors])}
                  >
                    {buyer.status}
                  </Badge>
                </div>
                
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <span className="text-gray-500">Location:</span>
                    <div className="font-medium">{buyer.city}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Property:</span>
                    <div className="font-medium">
                      {buyer.propertyType}
                      {buyer.bhk && ` (${buyer.bhk} BHK)`}
                    </div>
                  </div>
                  <div>
                    <span className="text-gray-500">Timeline:</span>
                    <div className="font-medium">{buyer.timeline}</div>
                  </div>
                  <div>
                    <span className="text-gray-500">Updated:</span>
                    <div className="font-medium">{formatDate(buyer.updatedAt)}</div>
                  </div>
                </div>
                
                {(buyer.budgetMin || buyer.budgetMax) && (
                  <div className="text-sm">
                    <span className="text-gray-500">Budget:</span>
                    <div className="font-medium">
                      {buyer.budgetMin && formatCurrency(buyer.budgetMin)}
                      {buyer.budgetMin && buyer.budgetMax && ' - '}
                      {buyer.budgetMax && formatCurrency(buyer.budgetMax)}
                    </div>
                  </div>
                )}
                
                <div className="flex space-x-2 pt-2">
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="flex-1"
                  >
                    <Link href={`/buyers/${buyer.id}`}>
                      <Eye className="w-4 h-4 mr-2" />
                      View
                    </Link>
                  </Button>
                  {canEdit && (
                    <Button
                      asChild
                      variant="outline"
                      size="sm"
                      className="flex-1"
                    >
                      <Link href={`/buyers/${buyer.id}/edit`}>
                        <Edit className="w-4 h-4 mr-2" />
                        Edit
                      </Link>
                    </Button>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}