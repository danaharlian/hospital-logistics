import { prisma } from "../index";
import { createBaseRepository } from "./base.repository";
import type {
  Brand,
  Category,
  Component,
  Item,
  Prisma,
  Stock,
  Unit,
  Warehouse,
} from "../index";

const baseRepo = createBaseRepository<Item>("item");

type ItemWithRelations = Item & {
  category: Category | null;
  unit: Unit | null;
  brand: Brand | null;
  warehouse: Warehouse | null;
  component: Component | null;
};

type ItemWithRelationsByWarehouse = Item & {
  category: Category | null;
  unit: Unit | null;
  brand: Brand | null;
};

type ItemWithStockInfo = Item & {
  stocks: Stock[];
  warehouse: Warehouse | null;
  unit: Unit | null;
  currentStock: number;
  needsReorder: boolean;
  deficit: number;
};

type ItemWithSearchRelations = Item & {
  category: Category | null;
  unit: Unit | null;
  warehouse: Warehouse | null;
};

export const itemRepository = {
  ...baseRepo,

  // Find by code
  findByCode: async (code: string): Promise<ItemWithRelations | null> => {
    return prisma.item.findUnique({
      where: { code },
      include: {
        category: true,
        unit: true,
        brand: true,
        warehouse: true,
        component: true,
      },
    });
  },

  // Find by warehouse
  findByWarehouse: async (
    warehouseId: string
  ): Promise<ItemWithRelationsByWarehouse[]> => {
    return prisma.item.findMany({
      where: {
        warehouseId,
        deletedAt: null,
        isActive: true,
      },
      include: {
        category: true,
        unit: true,
        brand: true,
      },
      orderBy: { name: "asc" },
    });
  },

  // Find low stock items
  findLowStock: async (warehouseId?: string): Promise<ItemWithStockInfo[]> => {
    const where: Prisma.ItemWhereInput = {
      deletedAt: null,
      isActive: true,
    };

    if (warehouseId) {
      where.warehouseId = warehouseId;
    }

    const items = await prisma.item.findMany({
      where,
      include: {
        stocks: true,
        warehouse: true,
        unit: true,
      },
    });

    // Filter items where total stock < minStock
    return items
      .map((item) => {
        const totalStock = item.stocks.reduce((sum, s) => sum + s.quantity, 0);
        return {
          ...item,
          currentStock: totalStock,
          needsReorder: totalStock < item.minStock,
          deficit: item.minStock - totalStock,
        };
      })
      .filter((item) => item.needsReorder);
  },

  // Search items
  search: async (
    query: string,
    warehouseId?: string
  ): Promise<ItemWithSearchRelations[]> => {
    const where: Prisma.ItemWhereInput = {
      deletedAt: null,
      isActive: true,
      OR: [
        { name: { contains: query, mode: "insensitive" } },
        { code: { contains: query, mode: "insensitive" } },
      ],
    };

    if (warehouseId) {
      where.warehouseId = warehouseId;
    }

    return prisma.item.findMany({
      where,
      include: {
        category: true,
        unit: true,
        warehouse: true,
      },
      take: 20,
    });
  },
};
