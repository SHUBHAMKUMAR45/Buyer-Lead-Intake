import { NextRequest, NextResponse } from 'next/server';
import { getBuyers } from '@/lib/api/buyers';
import { supabaseServer } from '@/lib/supabase/server';

export async function GET(request: NextRequest) {
  try {
    // Get user from auth header
    const authHeader = request.headers.get('authorization');
    if (!authHeader) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const token = authHeader.replace('Bearer ', '');
    const { data: { user }, error } = await supabaseServer.auth.getUser(token);
    
    if (error || !user) {
      return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const filters = {
      search: searchParams.get('search') || undefined,
      city: searchParams.get('city') || undefined,
      propertyType: searchParams.get('propertyType') || undefined,
      status: searchParams.get('status') || undefined,
      timeline: searchParams.get('timeline') || undefined,
      page: 1,
      limit: 10000, // Export all filtered results
      sortBy: searchParams.get('sortBy') || 'updatedAt',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    };

    const result = await getBuyers(filters);
    
    // Generate CSV content
    const headers = [
      'fullName', 'email', 'phone', 'city', 'propertyType', 'bhk',
      'purpose', 'budgetMin', 'budgetMax', 'timeline', 'source', 
      'status', 'notes', 'tags', 'createdAt', 'updatedAt'
    ];
    
    let csvContent = headers.join(',') + '\n';
    
    result.buyers.forEach(buyer => {
      const row = [
        `"${buyer.fullName}"`,
        `"${buyer.email || ''}"`,
        `"${buyer.phone}"`,
        `"${buyer.city}"`,
        `"${buyer.propertyType}"`,
        `"${buyer.bhk || ''}"`,
        `"${buyer.purpose}"`,
        buyer.budgetMin || '',
        buyer.budgetMax || '',
        `"${buyer.timeline}"`,
        `"${buyer.source}"`,
        `"${buyer.status}"`,
        `"${(buyer.notes || '').replace(/"/g, '""')}"`,
        `"${Array.isArray(buyer.tags) ? buyer.tags.join(', ') : ''}"`,
        `"${buyer.createdAt.toISOString()}"`,
        `"${buyer.updatedAt.toISOString()}"`
      ];
      csvContent += row.join(',') + '\n';
    });

    const filename = `buyer-leads-${new Date().toISOString().split('T')[0]}.csv`;
    
    return new NextResponse(csvContent, {
      status: 200,
      headers: {
        'Content-Type': 'text/csv',
        'Content-Disposition': `attachment; filename="${filename}"`,
        'Content-Length': csvContent.length.toString(),
      },
    });
  } catch (error) {
    console.error('GET /api/buyers/export error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}