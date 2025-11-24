/**
 * Stock Management Strategy Pattern
 * Implements FIFO, LIFO, and FEFO algorithms
 */

import { StockMethod } from "../index";

export interface StockBatch {
  id: string;
  quantity: number;
  batchNumber?: string | null;
  expiryDate?: Date | null;
  unitPrice?: number | null;
  updatedAt: Date;
}

export interface StockAllocation {
  batchId: string;
  quantity: number;
  unitPrice?: number | null;
}

// STRATEGY INTERFACE
export interface StockStrategy {
  allocate(batches: StockBatch[], requestedQty: number): StockAllocation[];
}

// FIFO STRATEGY (First In First Out)
export const createFIFOStrategy = (): StockStrategy => ({
  allocate: (batches, requestedQty) => {
    // Sort by updatedAt ascending (oldest first)
    const sortedBatches = [...batches].sort(
      (a, b) => a.updatedAt.getTime() - b.updatedAt.getTime()
    );

    return allocateFromBatches(sortedBatches, requestedQty);
  },
});

// LIFO STRATEGY (Last In First Out)
export const createLIFOStrategy = (): StockStrategy => ({
  allocate: (batches, requestedQty) => {
    // Sort by updatedAt descending (newest first)
    const sortedBatches = [...batches].sort(
      (a, b) => b.updatedAt.getTime() - a.updatedAt.getTime()
    );

    return allocateFromBatches(sortedBatches, requestedQty);
  },
});

// FEFO STRATEGY (First Expired First Out)
export const createFEFOStrategy = (): StockStrategy => ({
  allocate: (batches, requestedQty) => {
    // Filter out batches without expiry date
    const batchesWithExpiry = batches.filter((b) => b.expiryDate);
    const batchesWithoutExpiry = batches.filter((b) => !b.expiryDate);

    // Sort by expiry date ascending (earliest expiry first)
    const sortedByExpiry = [...batchesWithExpiry].sort((a, b) => {
      const dateA = a.expiryDate?.getTime() ?? 0;
      const dateB = b.expiryDate?.getTime() ?? 0;
      return dateA - dateB;
    });

    // Prioritize expiring batches, then non-expiring
    const sortedBatches = [...sortedByExpiry, ...batchesWithoutExpiry];

    return allocateFromBatches(sortedBatches, requestedQty);
  },
});

// STRATEGY FACTORY
export const createStockStrategy = (method: StockMethod): StockStrategy => {
  switch (method) {
    case "FIFO":
      return createFIFOStrategy();
    case "LIFO":
      return createLIFOStrategy();
    case "FEFO":
      return createFEFOStrategy();
    default:
      throw new Error(`Unknown stock method: ${method}`);
  }
};

// SHARED ALLOCATION LOGIC
const allocateFromBatches = (
  sortedBatches: StockBatch[],
  requestedQty: number
): StockAllocation[] => {
  const allocations: StockAllocation[] = [];
  let remaining = requestedQty;

  for (const batch of sortedBatches) {
    if (remaining <= 0) break;

    const allocateQty = Math.min(batch.quantity, remaining);

    allocations.push({
      batchId: batch.id,
      quantity: allocateQty,
      unitPrice: batch.unitPrice,
    });

    remaining -= allocateQty;
  }

  if (remaining > 0) {
    throw new Error(
      `Insufficient stock. Requested: ${requestedQty}, Available: ${requestedQty - remaining}`
    );
  }

  return allocations;
};

// STOCK VALIDATION
export const validateStockAvailability = (
  batches: StockBatch[],
  requestedQty: number
): { available: boolean; totalStock: number } => {
  const totalStock = batches.reduce((sum, batch) => sum + batch.quantity, 0);
  return {
    available: totalStock >= requestedQty,
    totalStock,
  };
};

// EXPIRY CHECK
export const checkExpiringSoon = (
  batches: StockBatch[],
  daysThreshold: number = 30
): StockBatch[] => {
  const now = new Date();
  const thresholdDate = new Date();
  thresholdDate.setDate(now.getDate() + daysThreshold);

  return batches.filter((batch) => {
    if (!batch.expiryDate) return false;
    return batch.expiryDate <= thresholdDate && batch.expiryDate > now;
  });
};

export const checkExpired = (batches: StockBatch[]): StockBatch[] => {
  const now = new Date();
  return batches.filter((batch) => {
    if (!batch.expiryDate) return false;
    return batch.expiryDate <= now;
  });
};
