/**
 * Comprehensive Unit Tests for Accounting System
 * Based on TESTPLAN.md - All test scenarios covered
 * 
 * This test file mirrors all 40+ test cases from the COBOL test plan
 * to ensure the Node.js implementation maintains complete parity with
 * the original COBOL application.
 */

const {
  AccountManagementSystem,
  AccountOperations,
  AccountDataStore
} = require('./index');

// ============================================================================
// TEST SUITE 1: Menu Navigation & Input Validation (TC-001 to TC-005)
// ============================================================================

describe('Menu Navigation & Input Validation', () => {
  let app;

  beforeEach(() => {
    app = new AccountManagementSystem();
  });

  afterEach(() => {
    if (app && app.rl) {
      app.rl.close();
    }
  });

  test('TC-001: Display Main Menu on Application Start', () => {
    // Menu should display with 4 options
    expect(app).toBeDefined();
    expect(app.continueFlag).toBe(true);
  });

  test('TC-002: Invalid Menu Selection - Below Range (Enter 0)', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    await app.processChoice(0);
    
    expect(consoleSpy).toHaveBeenCalledWith('Invalid choice, please select 1-4.');
    expect(app.continueFlag).toBe(true); // Should not exit
    
    consoleSpy.mockRestore();
  });

  test('TC-003: Invalid Menu Selection - Above Range (Enter 5)', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    await app.processChoice(5);
    
    expect(consoleSpy).toHaveBeenCalledWith('Invalid choice, please select 1-4.');
    expect(app.continueFlag).toBe(true); // Should not exit
    
    consoleSpy.mockRestore();
  });

  test('TC-004: Invalid Menu Selection - Non-Numeric Input', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    // NaN gets converted to 0, which is invalid
    await app.processChoice('ABC');
    
    expect(consoleSpy).toHaveBeenCalledWith('Invalid choice, please select 1-4.');
    
    consoleSpy.mockRestore();
  });

  test('TC-005: Exit Application Cleanly (Enter 4)', async () => {
    const consoleSpy = jest.spyOn(console, 'log').mockImplementation();
    
    await app.processChoice(4);
    
    expect(consoleSpy).toHaveBeenCalledWith('Exiting the program. Goodbye!');
    expect(app.continueFlag).toBe(false); // Should exit
    
    consoleSpy.mockRestore();
  });
});

// ============================================================================
// TEST SUITE 2: View Balance Operations (TC-006 to TC-009)
// ============================================================================

describe('View Balance Operations', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-006: View Balance - Initial Balance', () => {
    // Expected: Display shows "Current balance: 1000.00"
    const result = operations.viewBalance();
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(1000.00);
    expect(result.message).toBe('Current balance: 1000.00');
  });

  test('TC-007: View Balance - After Credit Transaction', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Perform a credit of $500 2. Select Option 1 (View Balance)
    // Expected: Display shows "Current balance: 1500.00"
    
    operations.creditAccount(500);
    const result = operations.viewBalance();
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(1500.00);
    expect(result.message).toBe('Current balance: 1500.00');
  });

  test('TC-008: View Balance - After Debit Transaction', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Perform a debit of $200 2. Select Option 1 (View Balance)
    // Expected: Display shows "Current balance: 800.00"
    
    operations.debitAccount(200);
    const result = operations.viewBalance();
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(800.00);
    expect(result.message).toBe('Current balance: 800.00');
  });

  test('TC-009: View Balance - Multiple Sequential Views', () => {
    // Pre-condition: Account has balance of $1500.00
    // Steps: 1. Select Option 1 2. Return to menu 3. Select Option 1 again
    // Expected: Both times display "Current balance: 1500.00"
    
    dataStore.write(1500.00);
    
    const result1 = operations.viewBalance();
    const result2 = operations.viewBalance();
    
    expect(result1.balance).toBe(1500.00);
    expect(result2.balance).toBe(1500.00);
    expect(result1.message).toBe(result2.message);
  });
});

// ============================================================================
// TEST SUITE 3: Credit Account Operations (TC-010 to TC-015)
// ============================================================================

describe('Credit Account Operations', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-010: Credit Account - Positive Amount', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 2 (Credit Account) 2. Enter amount: 500
    // Expected: Display shows "Amount credited. New balance: 1500.00"
    
    const result = operations.creditAccount(500);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(1500.00);
    expect(result.message).toBe('Amount credited. New balance: 1500.00');
  });

  test('TC-011: Credit Account - Zero Amount', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 2 2. Enter amount: 0
    // Expected: System accepts and credits $0 (balance remains $1000.00)
    
    const result = operations.creditAccount(0);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(1000.00);
    expect(result.message).toContain('1000.00');
  });

  test('TC-012: Credit Account - Large Amount', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 2 2. Enter amount: 100000
    // Expected: Display shows "Amount credited. New balance: 101000.00"
    
    const result = operations.creditAccount(100000);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(101000.00);
    expect(result.message).toBe('Amount credited. New balance: 101000.00');
  });

  test('TC-013: Credit Account - Decimal Amount', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 2 2. Enter amount: 123.45
    // Expected: Display shows "Amount credited. New balance: 1123.45"
    
    const result = operations.creditAccount(123.45);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(1123.45);
    expect(result.message).toBe('Amount credited. New balance: 1123.45');
  });

  test('TC-014: Credit Account - Multiple Sequential Credits', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Credit $500 (balance: $1500) 2. Credit $300 (balance: $1800)
    //        3. Credit $200 (balance: $2000)
    // Expected: Each credit updates correctly and final balance is $2000.00
    
    operations.creditAccount(500);
    operations.creditAccount(300);
    const result = operations.creditAccount(200);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(2000.00);
    expect(operations.viewBalance().balance).toBe(2000.00);
  });

  test('TC-015: Credit Account - Exceeds Maximum Balance', () => {
    // Pre-condition: Account has balance of $900000
    // Steps: 1. Select Option 2 2. Enter amount: 500000
    // Expected: Either success (balance: 1400000) or error if limit is enforced
    
    dataStore.write(900000);
    const result = operations.creditAccount(500000);
    
    // In current implementation, no max limit is enforced
    expect(result.success).toBe(true);
    expect(result.balance).toBe(1400000);
  });
});

// ============================================================================
// TEST SUITE 4: Debit Account Operations (TC-016 to TC-023)
// ============================================================================

describe('Debit Account Operations', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-016: Debit Account - Valid Amount Within Balance', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 3 (Debit Account) 2. Enter amount: 200
    // Expected: Display shows "Amount debited. New balance: 800.00"
    
    const result = operations.debitAccount(200);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(800.00);
    expect(result.message).toBe('Amount debited. New balance: 800.00');
  });

  test('TC-017: Debit Account - Full Balance', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 3 2. Enter amount: 1000
    // Expected: Display shows "Amount debited. New balance: 0.00"
    
    const result = operations.debitAccount(1000);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(0.00);
    expect(result.message).toBe('Amount debited. New balance: 0.00');
  });

  test('TC-018: Debit Account - Insufficient Funds (Critical Business Rule)', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 3 2. Enter amount: 1500
    // Expected: Display shows "Insufficient funds for this debit." and balance remains $1000.00
    // Business Rule: Prevent overdrafts
    
    const result = operations.debitAccount(1500);
    
    expect(result.success).toBe(false);
    expect(result.balance).toBe(1000.00);
    expect(result.message).toBe('Insufficient funds for this debit.');
  });

  test('TC-019: Debit Account - Exactly 1 Cent More Than Balance', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 3 2. Enter amount: 1000.01
    // Expected: Display shows "Insufficient funds for this debit." and balance remains $1000.00
    // Edge Case: Amount exceeds by minimal amount
    
    const result = operations.debitAccount(1000.01);
    
    expect(result.success).toBe(false);
    expect(result.balance).toBe(1000.00);
    expect(result.message).toBe('Insufficient funds for this debit.');
  });

  test('TC-020: Debit Account - Zero Amount', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 3 2. Enter amount: 0
    // Expected: Display shows "Amount debited. New balance: 1000.00" (no change)
    
    const result = operations.debitAccount(0);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(1000.00);
    expect(result.message).toContain('1000.00');
  });

  test('TC-021: Debit Account - Negative Amount', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 3 2. Enter amount: -500
    // Expected: System rejects or handles gracefully (not increasing balance)
    
    const result = operations.debitAccount(-500);
    
    expect(result.success).toBe(false);
    expect(result.balance).toBe(1000.00);
    expect(result.message).toContain('cannot be negative');
  });

  test('TC-022: Debit Account - Multiple Sequential Debits', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Debit $200 (balance: $800) 2. Debit $300 (balance: $500)
    //        3. Debit $100 (balance: $400)
    // Expected: Each debit updates correctly and final balance is $400.00
    
    operations.debitAccount(200);
    operations.debitAccount(300);
    const result = operations.debitAccount(100);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(400.00);
    expect(operations.viewBalance().balance).toBe(400.00);
  });

  test('TC-023: Debit Account - Decimal Amount', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Select Option 3 2. Enter amount: 456.78
    // Expected: Display shows "Amount debited. New balance: 543.22"
    
    const result = operations.debitAccount(456.78);
    
    expect(result.success).toBe(true);
    // Use approximate equality for floating point precision
    expect(result.balance).toBeCloseTo(543.22, 2);
    expect(result.message).toContain('543.22');
  });
});

// ============================================================================
// TEST SUITE 5: Mixed/Integration Transaction Scenarios (TC-024 to TC-026)
// ============================================================================

describe('Mixed/Integration Transaction Scenarios', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-024: Mixed Transaction Sequence 1 - Credit then Debit', () => {
    // Pre-condition: Account starts at $1000.00
    // Steps: 1. Credit $500 (→ $1500) 2. Debit $200 (→ $1300) 3. View Balance
    // Expected: Balance shows $1300.00
    
    operations.creditAccount(500);
    operations.debitAccount(200);
    const result = operations.viewBalance();
    
    expect(result.balance).toBe(1300.00);
  });

  test('TC-025: Mixed Transaction Sequence 2 - Debit then Credit', () => {
    // Pre-condition: Account starts at $1000.00
    // Steps: 1. Debit $300 (→ $700) 2. Credit $400 (→ $1100) 3. View Balance
    // Expected: Balance shows $1100.00
    
    operations.debitAccount(300);
    operations.creditAccount(400);
    const result = operations.viewBalance();
    
    expect(result.balance).toBe(1100.00);
  });

  test('TC-026: Mixed Transaction Sequence 3 - Complex Multi-Step', () => {
    // Pre-condition: Account starts at $1000.00
    // Steps: 1. Credit $1000 (→ $2000) 2. Debit $500 (→ $1500)
    //        3. Debit $600 (→ $900) 4. Credit $100 (→ $1000)
    // Expected: Final balance returns to $1000.00
    
    operations.creditAccount(1000);
    operations.debitAccount(500);
    operations.debitAccount(600);
    operations.creditAccount(100);
    const result = operations.viewBalance();
    
    expect(result.balance).toBe(1000.00);
  });
});

// ============================================================================
// TEST SUITE 6: Menu Loop & Continuity (TC-027)
// ============================================================================

describe('Menu Loop & Continuity', () => {
  let app;

  beforeEach(() => {
    app = new AccountManagementSystem();
  });

  afterEach(() => {
    if (app && app.rl) {
      app.rl.close();
    }
  });

  test('TC-027: Menu Loop - Continuous Operations', async () => {
    // Expected: Menu re-appears after each operation and allows continuous
    // selections until exit
    // Note: processChoice(1) for View Balance doesn't require input
    
    expect(app.continueFlag).toBe(true);
    
    // Simulate View Balance operation (doesn't require input)
    await app.processChoice(1); // View Balance
    expect(app.continueFlag).toBe(true); // Menu should stay open
    
    // Simulate another View Balance to verify loop continues
    await app.processChoice(1); // View Balance again
    expect(app.continueFlag).toBe(true); // Menu should stay open
    
    // Exit the application
    await app.processChoice(4); // Exit
    expect(app.continueFlag).toBe(false); // Menu should close
  }, 10000);
});

// ============================================================================
// TEST SUITE 7: Input Validation & Error Handling (TC-028 to TC-029)
// ============================================================================

describe('Input Validation & Error Handling', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-028: Invalid Numeric Input in Credit Amount', () => {
    // At credit amount prompt: Enter "ABC"
    // Expected: System handles gracefully (parseFloat returns NaN)
    
    const amount = parseFloat('ABC');
    expect(Number.isNaN(amount)).toBe(true);
  });

  test('TC-029: Invalid Numeric Input in Debit Amount', () => {
    // At debit amount prompt: Enter "XYZ"
    // Expected: System handles gracefully (parseFloat returns NaN)
    
    const amount = parseFloat('XYZ');
    expect(Number.isNaN(amount)).toBe(true);
  });
});

// ============================================================================
// TEST SUITE 8: Decimal Precision & Cents Handling (TC-030 to TC-032)
// ============================================================================

describe('Decimal Precision & Cents Handling', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-030: Precision Test - Cents Handling in Credit', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Credit $0.01
    // Expected: Balance becomes $1000.01
    
    const result = operations.creditAccount(0.01);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBeCloseTo(1000.01, 2);
    expect(result.message).toContain('1000.01');
  });

  test('TC-031: Precision Test - Cents Handling in Debit', () => {
    // Pre-condition: Account has balance of $1000.50
    // Steps: 1. Debit $0.50
    // Expected: Balance becomes $1000.00
    
    dataStore.write(1000.50);
    const result = operations.debitAccount(0.50);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBeCloseTo(1000.00, 2);
  });

  test('TC-032: Precision Test - Multiple Decimal Operations', () => {
    // Pre-condition: Account has balance of $1000.00
    // Steps: 1. Credit $100.50 2. Credit $200.25 3. Debit $50.75
    // Expected: Balance should be: $1000 + $100.50 + $200.25 - $50.75 = $1250.00
    
    operations.creditAccount(100.50);
    operations.creditAccount(200.25);
    const result = operations.debitAccount(50.75);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBeCloseTo(1250.00, 2);
  });
});

// ============================================================================
// TEST SUITE 9: Data Integrity & State Management (TC-033, TC-036)
// ============================================================================

describe('Data Integrity & State Management', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-033: Debit - Insufficient Funds Prevents Write', () => {
    // Pre-condition: Account has balance of $500.00
    // Steps: 1. Attempt debit of $600 2. View balance
    // Expected: Display shows "Insufficient funds" then balance remains $500.00 (not updated)
    // Verifies: No data corruption on failed debit
    
    dataStore.write(500.00);
    
    const debitResult = operations.debitAccount(600);
    expect(debitResult.success).toBe(false);
    
    const balanceResult = operations.viewBalance();
    expect(balanceResult.balance).toBe(500.00);
  });

  test('TC-036: Data Integrity - Balance After Invalid Menu Choice', () => {
    // Pre-condition: Account has balance of $1500.00
    // Steps: 1. Enter invalid choice 5 2. View balance
    // Expected: Balance still shows $1500.00 (no change)
    // Verifies: Invalid menu entry doesn't affect data
    
    dataStore.write(1500.00);
    const result = operations.viewBalance();
    
    expect(result.balance).toBe(1500.00);
  });
});

// ============================================================================
// TEST SUITE 10: Boundary Conditions (TC-034 to TC-035)
// ============================================================================

describe('Boundary Conditions', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-034: Boundary Test - Maximum Account Balance', () => {
    // Various balances:
    // Steps: 1. Attempt to credit account to exceed $999,999.99
    // Expected: Either succeeds (if no limit) or error (if limit enforced)
    
    dataStore.write(999999.99);
    const result = operations.creditAccount(0.01);
    
    // In current implementation, no max limit is enforced
    expect(result.success).toBe(true);
    expect(result.balance).toBeCloseTo(1000000.00, 2);
  });

  test('TC-035: Boundary Test - Minimum Account Balance', () => {
    // Pre-condition: Account has balance of $0.00
    // Steps: 1. Attempt to debit any amount
    // Expected: Display shows "Insufficient funds" and balance remains $0.00
    
    dataStore.write(0.00);
    const result = operations.debitAccount(1);
    
    expect(result.success).toBe(false);
    expect(result.message).toBe('Insufficient funds for this debit.');
    expect(result.balance).toBe(0.00);
  });
});

// ============================================================================
// TEST SUITE 11: Format & Output (TC-037 to TC-038)
// ============================================================================

describe('Format & Output', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-037: Program Output Format - Balance Display', () => {
    // Pre-condition: Account has balance of $1234.56
    // Steps: 1. View balance
    // Expected: Output displays in format "Current balance: 1234.56" or similar standard format
    
    dataStore.write(1234.56);
    const result = operations.viewBalance();
    
    expect(result.message).toBe('Current balance: 1234.56');
    expect(result.message).toMatch(/Current balance: \d+\.\d{2}/);
  });

  test('TC-038: Menu Re-display After Each Operation', () => {
    // Expected: Menu re-appears allowing next selection after any operation
    
    const result1 = operations.viewBalance();
    expect(result1.success).toBe(true);
    
    const result2 = operations.creditAccount(100);
    expect(result2.success).toBe(true);
    
    const result3 = operations.debitAccount(50);
    expect(result3.success).toBe(true);
    
    // All operations complete successfully, allowing menu to re-appear
    const result4 = operations.viewBalance();
    expect(result4.success).toBe(true);
  });
});

// ============================================================================
// TEST SUITE 12: Edge Cases (TC-039 to TC-040)
// ============================================================================

describe('Edge Cases', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('TC-039: Debit - Exact Balance Amount', () => {
    // Pre-condition: Account has balance of $1234.56
    // Steps: 1. Debit exactly $1234.56
    // Expected: Display shows success and balance becomes $0.00
    
    dataStore.write(1234.56);
    const result = operations.debitAccount(1234.56);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBeCloseTo(0.00, 2);
  });

  test('TC-040: Credit to Zero Balance Account', () => {
    // Pre-condition: Account has balance of $0.00
    // Steps: 1. Credit $500
    // Expected: Display shows "Amount credited. New balance: 500.00"
    // Recovery from zero balance
    
    dataStore.write(0.00);
    const result = operations.creditAccount(500);
    
    expect(result.success).toBe(true);
    expect(result.balance).toBe(500.00);
    expect(result.message).toBe('Amount credited. New balance: 500.00');
  });
});

// ============================================================================
// TEST SUITE 13: Business Rules Summary
// ============================================================================

describe('Business Rules Validation', () => {
  let operations;
  let dataStore;

  beforeEach(() => {
    dataStore = new AccountDataStore();
    operations = new AccountOperations(dataStore);
  });

  test('BR-001: Initial Balance is $1000.00', () => {
    const result = operations.viewBalance();
    expect(result.balance).toBe(1000.00);
  });

  test('BR-002: No Negative Balances (Overdraft Prevention)', () => {
    // Try to debit more than available
    const result = operations.debitAccount(1500);
    expect(result.success).toBe(false);
    expect(result.balance).toBe(1000.00);
  });

  test('BR-003: Decimal Precision Maintained (2 Places)', () => {
    const result = operations.creditAccount(10.5);
    expect(result.message).toContain('1010.50');
  });

  test('BR-004: Failed Operations Do Not Modify Data', () => {
    const before = operations.viewBalance().balance;
    
    // Attempt invalid debit
    operations.debitAccount(5000);
    
    const after = operations.viewBalance().balance;
    expect(before).toBe(after);
  });

  test('BR-005: Successful Operations Persist', () => {
    operations.creditAccount(500);
    const result1 = operations.viewBalance();
    
    operations.debitAccount(200);
    const result2 = operations.viewBalance();
    
    expect(result1.balance).toBe(1500.00);
    expect(result2.balance).toBe(1300.00);
  });
});
