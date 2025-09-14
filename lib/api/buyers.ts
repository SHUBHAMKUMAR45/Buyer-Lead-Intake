import { db } from '@/lib/db';
import { buyers, buyerHistory, users } from '@/lib/db/schema';
import { eq, desc, asc, and, or, ilike, sql, count } from 'drizzle-orm';
import type { InsertBuyer, SelectBuyer, UpdateBuyer } from '@/lib/db/schema';

export interface BuyerFilters {
  search?: string;
  city?: string;
  propertyType?: string;
  status?: string;
  timeline?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface BuyerListResponse {
  buyers: SelectBuyer[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export async function getBuyers(filters: BuyerFilters = {}): Promise<BuyerListResponse> {
  const {
    search = '',
    city,
    propertyType,
    status,
    timeline,
    page = 1,
    limit = 10,
    sortBy = 'updatedAt',
    sortOrder = 'desc'
  } = filters;

  const offset = (page - 1) * limit;

  // Build where conditions
  const conditions = [];

  if (search) {
    conditions.push(
      or(
        ilike(buyers.fullName, `%${search}%`),
        ilike(buyers.email, `%${search}%`),
        ilike(buyers.phone, `%${search}%`)
      )
    );
  }

  if (city) {
    conditions.push(eq(buyers.city, city as any));
  }

  if (propertyType) {
    conditions.push(eq(buyers.propertyType, propertyType as any));
  }

  if (status) {
    conditions.push(eq(buyers.status, status as any));
  }

  if (timeline) {
    conditions.push(eq(buyers.timeline, timeline as any));
  }

  const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

  // Build order by
  const orderByColumn = buyers[sortBy as keyof typeof buyers] || buyers.updatedAt;
  const orderBy = sortOrder === 'asc' ? asc(orderByColumn) : desc(orderByColumn);

  // Get total count
  const [{ count: total }] = await db
    .select({ count: count() })
    .from(buyers)
    .where(whereClause);

  // Get buyers with pagination
  const buyersList = await db
    .select()
    .from(buyers)
    .where(whereClause)
    .orderBy(orderBy)
    .limit(limit)
    .offset(offset);

  const totalPages = Math.ceil(total / limit);

  return {
    buyers: buyersList,
    total,
    page,
    limit,
    totalPages,
  };
}

export async function getBuyerById(id: string): Promise<SelectBuyer | null> {
  const [buyer] = await db
    .select()
    .from(buyers)
    .where(eq(buyers.id, id));

  return buyer || null;
}

export async function createBuyer(data: InsertBuyer): Promise<SelectBuyer> {
  const [newBuyer] = await db
    .insert(buyers)
    .values(data)
    .returning();

  // Create audit trail entry
  await db.insert(buyerHistory).values({
    buyerId: newBuyer.id,
    changedBy: data.ownerId,
    diff: { created: { old: null, new: newBuyer } },
  });

  return newBuyer;
}

export async function updateBuyer(
  id: string, 
  data: Partial<UpdateBuyer>, 
  userId: string
): Promise<SelectBuyer> {
  // Get current buyer data for audit trail
  const currentBuyer = await getBuyerById(id);
  if (!currentBuyer) {
    throw new Error('Buyer not found');
  }

  // Check for concurrent modification
  if (data.updatedAt && new Date(data.updatedAt).getTime() !== new Date(currentBuyer.updatedAt).getTime()) {
    throw new Error('STALE_DATA');
  }

  // Remove updatedAt from update data as it will be handled by trigger
  const { updatedAt, ...updateData } = data;

  const [updatedBuyer] = await db
    .update(buyers)
    .set(updateData)
    .where(eq(buyers.id, id))
    .returning();

  // Create audit trail entry
  const diff: Record<string, { old: any; new: any }> = {};
  Object.keys(updateData).forEach((key) => {
    const oldValue = currentBuyer[key as keyof SelectBuyer];
    const newValue = updateData[key as keyof typeof updateData];
    if (JSON.stringify(oldValue) !== JSON.stringify(newValue)) {
      diff[key] = { old: oldValue, new: newValue };
    }
  });

  if (Object.keys(diff).length > 0) {
    await db.insert(buyerHistory).values({
      buyerId: id,
      changedBy: userId,
      diff,
    });
  }

  return updatedBuyer;
}

export async function deleteBuyer(id: string): Promise<void> {
  await db.delete(buyers).where(eq(buyers.id, id));
}

export async function getBuyerHistory(buyerId: string, limit: number = 5) {
  const history = await db
    .select({
      id: buyerHistory.id,
      changedAt: buyerHistory.changedAt,
      diff: buyerHistory.diff,
      changedBy: users.fullName,
      changedByEmail: users.email,
    })
    .from(buyerHistory)
    .leftJoin(users, eq(buyerHistory.changedBy, users.id))
    .where(eq(buyerHistory.buyerId, buyerId))
    .orderBy(desc(buyerHistory.changedAt))
    .limit(limit);

  return history;
}

export async function getBuyerStats() {
  const stats = await db
    .select({
      status: buyers.status,
      count: count(),
    })
    .from(buyers)
    .groupBy(buyers.status);

  const total = stats.reduce((sum, stat) => sum + stat.count, 0);
  const converted = stats.find(s => s.status === 'Converted')?.count || 0;
  const inProgress = stats.filter(s => 
    ['Qualified', 'Contacted', 'Visited', 'Negotiation'].includes(s.status)
  ).reduce((sum, stat) => sum + stat.count, 0);

  // Get new leads this week
  const weekAgo = new Date();
  weekAgo.setDate(weekAgo.getDate() - 7);
  
  const [{ count: newThisWeek }] = await db
    .select({ count: count() })
    .from(buyers)
    .where(
      and(
        eq(buyers.status, 'New'),
        sql`${buyers.createdAt} >= ${weekAgo}`
      )
    );

  return {
    total,
    converted,
    inProgress,
    newThisWeek,
  };
}