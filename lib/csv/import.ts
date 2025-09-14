import { z } from 'zod';
import { csvImportSchema, type InsertBuyer } from '@/lib/db/schema';

export interface CSVImportResult {
  validRows: InsertBuyer[];
  errors: Array<{
    row: number;
    data: any;
    errors: string[];
  }>;
  summary: {
    total: number;
    valid: number;
    invalid: number;
  };
}

export function parseCSV(csvContent: string): string[][] {
  const lines = csvContent.trim().split('\n');
  const rows = lines.map(line => {
    const values = [];
    let current = '';
    let inQuotes = false;
    
    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      
      if (char === '"') {
        inQuotes = !inQuotes;
      } else if (char === ',' && !inQuotes) {
        values.push(current.trim());
        current = '';
      } else {
        current += char;
      }
    }
    
    values.push(current.trim());
    return values;
  });
  
  return rows;
}

export function validateCSVImport(csvContent: string, ownerId: string): CSVImportResult {
  if (!csvContent || !csvContent.trim()) {
    throw new Error('CSV content is empty');
  }

  const rows = parseCSV(csvContent);
  
  if (rows.length === 0) {
    throw new Error('No data found in CSV');
  }
  
  if (rows.length > 201) { // 200 data rows + header
    throw new Error('CSV file contains too many rows. Maximum 200 rows allowed.');
  }

  const [headerRow, ...dataRows] = rows;
  const expectedHeaders = [
    'fullName', 'email', 'phone', 'city', 'propertyType', 'bhk', 
    'purpose', 'budgetMin', 'budgetMax', 'timeline', 'source', 'notes', 'tags', 'status'
  ];

  // Validate headers (case-insensitive)
  const normalizedHeaders = headerRow.map(h => h.toLowerCase().trim());
  const missingHeaders = expectedHeaders.filter(
    header => !normalizedHeaders.includes(header.toLowerCase())
  );
  
  if (missingHeaders.length > 0) {
    throw new Error(`Missing required headers: ${missingHeaders.join(', ')}`);
  }

  const validRows: InsertBuyer[] = [];
  const errors: Array<{ row: number; data: any; errors: string[] }> = [];

  dataRows.forEach((row, index) => {
    const rowNumber = index + 2; // +2 because index starts at 0 and we skip header
    
    if (row.every(cell => !cell || cell.trim() === '')) {
      return; // Skip empty rows
    }

    try {
      const rowData: any = {};
      
      headerRow.forEach((header, headerIndex) => {
        const normalizedHeader = header.toLowerCase().trim();
        const cellValue = row[headerIndex]?.trim() || '';
        
        switch (normalizedHeader) {
          case 'fullname':
            rowData.fullName = cellValue;
            break;
          case 'email':
            rowData.email = cellValue;
            break;
          case 'phone':
            rowData.phone = cellValue;
            break;
          case 'city':
            rowData.city = cellValue;
            break;
          case 'propertytype':
            rowData.propertyType = cellValue;
            break;
          case 'bhk':
            rowData.bhk = cellValue || undefined;
            break;
          case 'purpose':
            rowData.purpose = cellValue;
            break;
          case 'budgetmin':
            rowData.budgetMin = cellValue ? parseInt(cellValue) : undefined;
            break;
          case 'budgetmax':
            rowData.budgetMax = cellValue ? parseInt(cellValue) : undefined;
            break;
          case 'timeline':
            rowData.timeline = cellValue;
            break;
          case 'source':
            rowData.source = cellValue;
            break;
          case 'notes':
            rowData.notes = cellValue;
            break;
          case 'tags':
            rowData.tags = cellValue ? cellValue.split(',').map(tag => tag.trim()) : [];
            break;
          case 'status':
            rowData.status = cellValue || 'New';
            break;
        }
      });

      // Add owner ID
      rowData.ownerId = ownerId;

      // Validate the row data
      const validatedRow = csvImportSchema.parse(rowData);
      
      // Convert to InsertBuyer format
      const insertBuyer: InsertBuyer = {
        fullName: validatedRow.fullName,
        email: validatedRow.email || '',
        phone: validatedRow.phone,
        city: validatedRow.city,
        propertyType: validatedRow.propertyType,
        bhk: validatedRow.bhk,
        purpose: validatedRow.purpose,
        budgetMin: validatedRow.budgetMin,
        budgetMax: validatedRow.budgetMax,
        timeline: validatedRow.timeline,
        source: validatedRow.source,
        status: validatedRow.status,
        notes: validatedRow.notes || '',
        tags: validatedRow.tags || [],
        ownerId,
      };

      validRows.push(insertBuyer);
    } catch (error) {
      let errorMessages: string[] = [];
      
      if (error instanceof z.ZodError) {
        errorMessages = error.errors.map(err => 
          `${err.path.join('.')}: ${err.message}`
        );
      } else if (error instanceof Error) {
        errorMessages = [error.message];
      } else {
        errorMessages = ['Unknown validation error'];
      }

      errors.push({
        row: rowNumber,
        data: row,
        errors: errorMessages,
      });
    }
  });

  return {
    validRows,
    errors,
    summary: {
      total: dataRows.length,
      valid: validRows.length,
      invalid: errors.length,
    },
  };
}