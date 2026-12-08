const {
  AccountManagementSystem,
  AccountOperations,
  AccountDataStore
} = require('./index');

describe('AccountDataStore', () => {
  let store;

  beforeEach(() => {
    store = new AccountDataStore();
  });

  test('should initialize with balance of 1000.00', () => {
    expect(store.read()).toBe(1000.00);
  });

  test('should write and read balance correctly', () => {
    store.write(1500.00);
    expect(store.read()).toBe(1500.00);
  });

  test('should reset balance to initial value', () => {
    store.write(5000.00);
    store.reset();
    expect(store.read()).toBe(1000.00);
  });
});

describe('AccountOperations', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  describe('viewBalance', () => {
    test('should return current balance', () => {
      const result = operations.viewBalance();
      expect(result.success).toBe(true);
      expect(result.balance).toBe(1000.00);
      expect(result.message).toContain('1000.00');
    });

    test('should return updated balance after credit', () => {
      dataStore.write(1500.00);
      const result = operations.viewBalance();
      expect(result.balance).toBe(1500.00);
    });
  });

  describe('creditAccount', () => {
    test('should credit valid amount to balance', () => {
      const result = operations.creditAccount(500);
      expect(result.success).toBe(true);
      expect(result.balance).toBe(1500.00);
      expect(result.message).toContain('1500.00');
    });

    test('should credit decimal amounts correctly', () => {
      const result = operations.creditAccount(123.45);
      expect(result.success).toBe(true);
      expect(result.balance).toBe(1123.45);
    });

    test('should credit zero amount', () => {
      const result = operations.creditAccount(0);
      expect(result.success).toBe(true);
      expect(result.balance).toBe(1000.00);
    });

    test('should reject negative credit amount', () => {
      const result = operations.creditAccount(-500);
      expect(result.success).toBe(false);
      expect(result.balance).toBe(1000.00);
    });

    test('should handle large credit amounts', () => {
      const result = operations.creditAccount(100000);
      expect(result.success).toBe(true);
      expect(result.balance).toBe(101000.00);
    });

    test('should accumulate multiple credits', () => {
      operations.creditAccount(500);
      operations.creditAccount(300);
      operations.creditAccount(200);
      const result = operations.viewBalance();
      expect(result.balance).toBe(2000.00);
    });
  });

  describe('debitAccount', () => {
    test('should debit valid amount from balance', () => {
      const result = operations.debitAccount(200);
      expect(result.success).toBe(true);
      expect(result.balance).toBe(800.00);
      expect(result.message).toContain('800.00');
    });

    test('should debit decimal amounts correctly', () => {
      const result = operations.debitAccount(456.78);
      expect(result.success).toBe(true);
      expect(result.balance).toBe(543.22);
    });

    test('should debit full balance', () => {
      const result = operations.debitAccount(1000.00);
      expect(result.success).toBe(true);
      expect(result.balance).toBe(0.00);
    });

    test('should reject debit exceeding balance', () => {
      const result = operations.debitAccount(1500);
      expect(result.success).toBe(false);
      expect(result.balance).toBe(1000.00);
      expect(result.message).toContain('Insufficient funds');
    });

    test('should reject debit by one cent more than balance', () => {
      const result = operations.debitAccount(1000.01);
      expect(result.success).toBe(false);
      expect(result.balance).toBe(1000.00);
    });

    test('should debit zero amount', () => {
      const result = operations.debitAccount(0);
      expect(result.success).toBe(true);
      expect(result.balance).toBe(1000.00);
    });

    test('should reject negative debit amount', () => {
      const result = operations.debitAccount(-500);
      expect(result.success).toBe(false);
      expect(result.balance).toBe(1000.00);
    });

    test('should accumulate multiple debits', () => {
      operations.debitAccount(200);
      operations.debitAccount(300);
      operations.debitAccount(100);
      const result = operations.viewBalance();
      expect(result.balance).toBe(400.00);
    });

    test('should not modify balance on failed debit', () => {
      operations.debitAccount(1500); // Should fail
      const result = operations.viewBalance();
      expect(result.balance).toBe(1000.00); // Should remain unchanged
    });
  });

  describe('mixed operations', () => {
    test('should handle credit then debit sequence', () => {
      operations.creditAccount(500);
      expect(operations.viewBalance().balance).toBe(1500.00);
      operations.debitAccount(200);
      expect(operations.viewBalance().balance).toBe(1300.00);
    });

    test('should handle debit then credit sequence', () => {
      operations.debitAccount(300);
      expect(operations.viewBalance().balance).toBe(700.00);
      operations.creditAccount(400);
      expect(operations.viewBalance().balance).toBe(1100.00);
    });

    test('should handle complex transaction sequence', () => {
      operations.creditAccount(1000); // 2000
      operations.debitAccount(500); // 1500
      operations.debitAccount(600); // 900
      operations.creditAccount(100); // 1000
      expect(operations.viewBalance().balance).toBe(1000.00);
    });

    test('should handle recovery from zero balance', () => {
      operations.debitAccount(1000.00);
      expect(operations.viewBalance().balance).toBe(0.00);
      operations.creditAccount(500);
      expect(operations.viewBalance().balance).toBe(500.00);
    });
  });
});
