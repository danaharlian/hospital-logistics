import { describe, it, expect } from "vitest";
import {
  createFEFOStrategy,
  createFIFOStrategy,
  createLIFOStrategy,
  StockBatch,
} from "../domain/stock-strategy";

describe("Stock Allocation Strategies", () => {
  const mockBatches: StockBatch[] = [
    {
      id: "1",
      quantity: 50,
      batchNumber: "BATCH-001",
      expiryDate: new Date("2025-12-31"),
      unitPrice: 100,
      updatedAt: new Date("2024-01-01"),
    },
    {
      id: "2",
      quantity: 30,
      batchNumber: "BATCH-002",
      expiryDate: new Date("2025-06-30"),
      unitPrice: 105,
      updatedAt: new Date("2024-02-01"),
    },
    {
      id: "3",
      quantity: 20,
      batchNumber: "BATCH-003",
      expiryDate: new Date("2025-03-31"),
      unitPrice: 110,
      updatedAt: new Date("2024-03-01"),
    },
  ];

  describe("FIFO Strategy", () => {
    it("should allocate form oldest batch first", () => {
      const strategy = createFIFOStrategy();
      const allocations = strategy.allocate(mockBatches, 60);

      console.log("FIFO", allocations);

      expect(allocations).toEqual([
        { batchId: "1", quantity: 50, unitPrice: 100 },
        { batchId: "2", quantity: 10, unitPrice: 105 },
      ]);
    });
  });

  describe("LIFO Strategy", () => {
    it("should allocate from newest batch first", () => {
      const strategy = createLIFOStrategy();
      const allocations = strategy.allocate(mockBatches, 60);

      console.log("LIFO", allocations);

      expect(allocations).toEqual([
        { batchId: "3", quantity: 20, unitPrice: 110 },
        { batchId: "2", quantity: 30, unitPrice: 105 },
        { batchId: "1", quantity: 10, unitPrice: 100 },
      ]);
    });
  });

  describe("FEFO Strategy", () => {
    it("should allocate from earliest expiry first", () => {
      const strategy = createFEFOStrategy();
      const allocations = strategy.allocate(mockBatches, 60);

      expect(allocations).toEqual([
        { batchId: "3", quantity: 20, unitPrice: 110 }, // Expires 2025-03-31
        { batchId: "2", quantity: 30, unitPrice: 105 }, // Expires 2025-06-30
        { batchId: "1", quantity: 10, unitPrice: 100 }, // Expires 2025-12-31
      ]);
    });
  });
});
