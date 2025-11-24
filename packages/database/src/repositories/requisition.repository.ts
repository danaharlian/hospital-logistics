import { prisma } from "../index";
import { createBaseRepository, type PaginationParams } from "./base.repository";
import type {
  Item,
  Prisma,
  Unit,
  Warehouse,
  Requisition,
  User,
  Department,
  RequisitionItem,
  RequisitionStatus,
} from "../index";

type RequisitionWithDetails = Requisition & {
  requestor: User;
  department: Department;
  warehouse: Warehouse;
  items: (RequisitionItem & {
    item: Item & {
      unit: Unit | null;
    };
  })[];
  approvedBy: User | null;
};

type RequisitionWithItems = Requisition & {
  requestor: User;
  department: Department;
  warehouse: Warehouse;
  items: (RequisitionItem & {
    item: Item;
  })[];
};

type RequisitionWithItemsCreated = Requisition & {
  items: (RequisitionItem & {
    item: Item;
  })[];
};

const baseRepo = createBaseRepository<Requisition>("requisition");

export const requisitionRepository = {
  ...baseRepo,

  // Find by requisition number
  findByNumber: async (
    requisitionNo: string
  ): Promise<RequisitionWithDetails | null> => {
    return prisma.requisition.findUnique({
      where: { requisitionNo },
      include: {
        requestor: true,
        department: true,
        warehouse: true,
        items: {
          include: {
            item: {
              include: {
                unit: true,
              },
            },
          },
        },
        approvedBy: true,
      },
    });
  },

  // Find by status
  findByStatus: async (
    status: RequisitionStatus,
    warehouseId?: string,
    pagination?: PaginationParams
  ): Promise<
    RequisitionWithItems[] | Awaited<ReturnType<typeof baseRepo.findPaginated>>
  > => {
    const where: Prisma.RequisitionWhereInput = {
      status,
      deletedAt: null,
    };

    if (warehouseId) {
      where.warehouseId = warehouseId;
    }

    if (pagination) {
      return baseRepo.findPaginated(pagination, where);
    }

    return prisma.requisition.findMany({
      where,
      include: {
        requestor: true,
        department: true,
        warehouse: true,
        items: {
          include: {
            item: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
    });
  },

  // Generate requisition number
  generateRequisitionNo: async (warehouseCode: string): Promise<string> => {
    const now = new Date();
    const year = now.getFullYear().toString().slice(-2);
    const month = (now.getMonth() + 1).toString().padStart(2, "0");

    const prefix = `REQ-${warehouseCode}-${year}${month}`;

    const lastRequisition = await prisma.requisition.findFirst({
      where: {
        requisitionNo: { startsWith: prefix },
      },
      orderBy: { requisitionNo: "desc" },
    });

    let sequence = 1;
    if (lastRequisition) {
      const lastSequence = parseInt(
        lastRequisition.requisitionNo.split("-").pop() || "0"
      );
      sequence = lastSequence + 1;
    }

    return `${prefix}-${sequence.toString().padStart(4, "0")}`;
  },

  // Create with items
  createWithItems: async (data: {
    requisition: Omit<Prisma.RequisitionCreateInput, "items">;
    items: Prisma.RequisitionItemCreateWithoutRequisitionInput[];
  }): Promise<RequisitionWithItemsCreated> => {
    return prisma.requisition.create({
      data: {
        ...data.requisition,
        items: {
          create: data.items,
        },
      },
      include: {
        items: {
          include: {
            item: true,
          },
        },
      },
    });
  },

  // Approve requisition
  approve: async (
    id: string,
    approvedById: string,
    itemApprovals: { itemId: string; approvedQty: number }[]
  ): Promise<Requisition> => {
    return prisma.$transaction(async (tx) => {
      // Update requisition status
      const requisition = await tx.requisition.update({
        where: { id },
        data: {
          status: "APPROVED",
          approvedById,
          approvedAt: new Date(),
        },
      });

      // Update each item's approval
      for (const approval of itemApprovals) {
        await tx.requisitionItem.updateMany({
          where: {
            requisitionId: id,
            itemId: approval.itemId,
          },
          data: {
            approvedQty: approval.approvedQty,
            status: approval.approvedQty > 0 ? "APPROVED" : "REJECTED",
          },
        });
      }

      return requisition;
    });
  },

  // Reject requisition
  reject: async (
    id: string,
    approvedById: string,
    reason: string
  ): Promise<Requisition> => {
    return prisma.requisition.update({
      where: { id },
      data: {
        status: "REJECTED",
        approvedById,
        approvedAt: new Date(),
        rejectionReason: reason,
      },
    });
  },
};
