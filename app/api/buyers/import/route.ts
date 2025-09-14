import { NextRequest, NextResponse } from 'next/server';
import { createBuyer } from '@/lib/api/buyers';
import { validateCSVImport } from '@/lib/csv/import';
import { supabaseServer } from '@/lib/supabase/server';
import { db } from '@/lib/db';

export async function POST(request: NextRequest) {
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

    const formData = await request.formData();
    const file = formData.get('file') as File;

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 });
    }

    if (file.type !== 'text/csv' && !file.name.endsWith('.csv')) {
      return NextResponse.json({ error: 'Only CSV files are allowed' }, { status: 400 });
    }

    const csvContent = await file.text();
    
    // Validate CSV content
    let importResult;
    try {
      importResult = validateCSVImport(csvContent, user.id);
    } catch (error) {
      return NextResponse.json(
        { 
          error: error instanceof Error ? error.message : 'Invalid CSV format',
          validationErrors: true 
        }, 
        { status: 400 }
      );
    }

    // If there are no valid rows, return early
    if (importResult.validRows.length === 0) {
      return NextResponse.json({
        ...importResult,
        imported: 0,
        message: 'No valid rows found to import',
      });
    }

    // Import valid rows using database transaction
    const importedBuyers = [];
    const importErrors = [];

    try {
      await db.transaction(async (tx) => {
        for (const buyerData of importResult.validRows) {
          try {
            const newBuyer = await createBuyer(buyerData);
            importedBuyers.push(newBuyer);
          } catch (error) {
            console.error('Error creating buyer:', error);
            importErrors.push({
              data: buyerData,
              error: error instanceof Error ? error.message : 'Unknown error'
            });
          }
        }
      });
    } catch (error) {
      console.error('Transaction error:', error);
      return NextResponse.json(
        { error: 'Database transaction failed' },
        { status: 500 }
      );
    }

    return NextResponse.json({
      ...importResult,
      imported: importedBuyers.length,
      importErrors,
      message: `Successfully imported ${importedBuyers.length} out of ${importResult.validRows.length} valid rows`,
    });
  } catch (error) {
    console.error('POST /api/buyers/import error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}