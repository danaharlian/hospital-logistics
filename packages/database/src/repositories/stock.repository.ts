import { prisma } from "../index";
import type { Item, Prisma, Stock, Unit, Warehouse } from "../index";

type StockWithItem = Stock & {
  item: Item & {
    unit: Unit | null;
    warehouse: Warehouse | null;
  };
};

export const stockRepository = {
  // Find stock by item
  findByItem: async (itemId: string, warehouseId: string): Promise<Stock[]> => {
    return prisma.stock.findMany({
      where: {
        itemId,
        warehouseId,
        quantity: { gt: 0 },
      },
      orderBy: { updatedAt: "asc" },
    });
  },

  // Get total stock
  getTotalStock: async (
    itemId: string,
    warehouseId: string
  ): Promise<number> => {
    const stocks = await prisma.stock.findMany({
      where: {
        itemId,
        warehouseId,
      },
    });

    return stocks.reduce((sum, stock) => sum + stock.quantity, 0);
  },

  //   Update or create stock
  upsert: async (data: {
    itemId: string;
    warehouseId: string;
    quantity: number;
    batchNumber?: string;
    expiryDate?: Date;
    location?: string;
    unitPrice?: number;
  }): Promise<Stock> => {
    const { itemId, warehouseId, batchNumber, ...updateData } = data;

    return prisma.stock.upsert({
      where: {
        itemId_warehouseId_batchNumber: {
          itemId,
          warehouseId,
          batchNumber: batchNumber ?? "",
        },
      },
      create: {
        itemId,
        warehouseId,
        batchNumber,
        ...updateData,
      },
      update: updateData,
    });
  },

  // Increase stock
  increaseStock: async (stockId: string, quantity: number): Promise<Stock> => {
    return prisma.stock.update({
      where: { id: stockId },
      data: {
        quantity: { increment: quantity },
      },
    });
  },

  // Decrease stock
  decreaseStock: async (stockId: string, quantity: number): Promise<Stock> => {
    const stock = await prisma.stock.findUnique({
      where: {
        id: stockId,
      },
    });

    if (!stock) {
      throw new Error("Stock not found");
    }

    if (stock.quantity < quantity) {
      throw new Error("Insufficient stock");
    }

    return prisma.stock.update({
      where: { id: stockId },
      data: {
        quantity: { decrement: quantity },
      },
    });
  },

  // Get expiring stocks
  findExpiringSoon: async (
    daysThreshold: number = 30,
    warehouseId?: string
  ): Promise<StockWithItem[]> => {
    const now = new Date();
    const thresholdDate = new Date();
    thresholdDate.setDate(now.getDate() + daysThreshold);

    const where: Prisma.StockWhereInput = {
      quantity: { gt: 0 },
      expiryDate: {
        gte: now,
        lte: thresholdDate,
      },
    };

    if (warehouseId) {
      where.warehouseId = warehouseId;
    }

    return prisma.stock.findMany({
      where,
      include: {
        item: {
          include: {
            unit: true,
            warehouse: true,
          },
        },
      },
      orderBy: { expiryDate: "asc" },
    });
  },

  // Get expired stocks
  findExpired: async (warehouseId?: string): Promise<StockWithItem[]> => {
    const now = new Date();

    const where: Prisma.StockWhereInput = {
      quantity: { gt: 0 },
      expiryDate: { lte: now },
    };

    if (warehouseId) {
      where.warehouseId = warehouseId;
    }

    return prisma.stock.findMany({
      where,
      include: {
        item: {
          include: {
            unit: true,
            warehouse: true,
          },
        },
      },
      orderBy: { expiryDate: "asc" },
    });
  },
};
