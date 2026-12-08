# Test Plan: Student Account Management System

**Application:** Legacy COBOL Account Management System  
**Date Created:** December 2026  
**Objective:** Comprehensive testing of all business logic and operations  
**Purpose:** Validate functionality for stakeholders and provide basis for Node.js modernization

---

## Test Coverage Overview

This test plan covers all core functionality:
- Menu navigation and user input handling
- Balance inquiry operations
- Credit (deposit) transactions
- Debit (withdrawal) transactions with validation
- Insufficient funds error handling
- Data persistence and state management

---

## Test Cases

| Test Case ID | Test Case Description | Pre-conditions | Test Steps | Expected Result | Actual Result | Status | Comments |
|---|---|---|---|---|---|---|---|
| TC-001 | Display Main Menu on Application Start | Application not yet started | 1. Launch the application | Main menu displays with options 1-4 (View Balance, Credit Account, Debit Account, Exit) | | | |
| TC-002 | Invalid Menu Selection - Below Range | Main menu is displayed | 1. Enter 0 as menu choice | Error message "Invalid choice, please select 1-4." displays and menu re-prompts | | | |
| TC-003 | Invalid Menu Selection - Above Range | Main menu is displayed | 1. Enter 5 as menu choice | Error message "Invalid choice, please select 1-4." displays and menu re-prompts | | | |
| TC-004 | Invalid Menu Selection - Non-Numeric Input | Main menu is displayed | 1. Enter "A" as menu choice | System handles gracefully (error or re-prompt) | | | |
| TC-005 | Exit Application Cleanly | Main menu is displayed | 1. Enter 4 (Exit) | Message "Exiting the program. Goodbye!" displays and application terminates | | | |
| TC-006 | View Balance - Initial Balance | Application started, no transactions performed | 1. Select Option 1 (View Balance) | Display shows "Current balance: 1000.00" | | | Initial account balance is $1000.00 |
| TC-007 | View Balance - After Credit Transaction | Account has balance of $1000.00 | 1. Perform a credit of $500 2. Select Option 1 (View Balance) | Display shows "Current balance: 1500.00" | | | Verifies balance persistence after credit |
| TC-008 | View Balance - After Debit Transaction | Account has balance of $1000.00 | 1. Perform a debit of $200 2. Select Option 1 (View Balance) | Display shows "Current balance: 800.00" | | | Verifies balance persistence after debit |
| TC-009 | View Balance - Multiple Sequential Views | Account has balance of $1500.00 | 1. Select Option 1 2. Return to menu 3. Select Option 1 again | Both times display "Current balance: 1500.00" | | | Verifies consistent balance across multiple reads |
| TC-010 | Credit Account - Positive Amount | Account has balance of $1000.00 | 1. Select Option 2 (Credit Account) 2. Enter amount: 500 | Display shows "Amount credited. New balance: 1500.00" and balance updates | | | Standard credit operation |
| TC-011 | Credit Account - Zero Amount | Account has balance of $1000.00 | 1. Select Option 2 2. Enter amount: 0 | System accepts and credits $0 (balance remains $1000.00 or increments by 0) | | | Edge case: zero amount credit |
| TC-012 | Credit Account - Large Amount | Account has balance of $1000.00 | 1. Select Option 2 2. Enter amount: 100000 | Display shows "Amount credited. New balance: 101000.00" | | | Tests system capacity for large amounts |
| TC-013 | Credit Account - Decimal Amount | Account has balance of $1000.00 | 1. Select Option 2 2. Enter amount: 123.45 | Display shows "Amount credited. New balance: 1123.45" | | | Tests decimal precision (cents) handling |
| TC-014 | Credit Account - Multiple Sequential Credits | Account has balance of $1000.00 | 1. Credit $500 (balance: $1500) 2. Credit $300 (balance: $1800) 3. Credit $200 (balance: $2000) | Each credit updates correctly and final balance is $2000.00 | | | Verifies accumulation of multiple credits |
| TC-015 | Credit Account - Exceeds Maximum Balance | Account has balance of $900000 | 1. Select Option 2 2. Enter amount: 500000 | Either success (balance: 1400000) or error if limit is enforced | | | Tests maximum balance constraint (999,999.99) |
| TC-016 | Debit Account - Valid Amount Within Balance | Account has balance of $1000.00 | 1. Select Option 3 (Debit Account) 2. Enter amount: 200 | Display shows "Amount debited. New balance: 800.00" and balance updates | | | Standard debit operation |
| TC-017 | Debit Account - Full Balance | Account has balance of $1000.00 | 1. Select Option 3 2. Enter amount: 1000 | Display shows "Amount debited. New balance: 0.00" | | | Debit entire balance |
| TC-018 | Debit Account - Insufficient Funds | Account has balance of $1000.00 | 1. Select Option 3 2. Enter amount: 1500 | Display shows "Insufficient funds for this debit." and balance remains $1000.00 | | | Critical business rule: prevent overdrafts |
| TC-019 | Debit Account - Exactly 1 Cent More Than Balance | Account has balance of $1000.00 | 1. Select Option 3 2. Enter amount: 1000.01 | Display shows "Insufficient funds for this debit." and balance remains $1000.00 | | | Edge case: amount exceeds by minimal amount |
| TC-020 | Debit Account - Zero Amount | Account has balance of $1000.00 | 1. Select Option 3 2. Enter amount: 0 | Display shows "Amount debited. New balance: 1000.00" (no change) or specific handling | | | Edge case: zero amount debit |
| TC-021 | Debit Account - Negative Amount | Account has balance of $1000.00 | 1. Select Option 3 2. Enter amount: -500 | System rejects or handles gracefully (not increasing balance) | | | Edge case: negative debit attempt |
| TC-022 | Debit Account - Multiple Sequential Debits | Account has balance of $1000.00 | 1. Debit $200 (balance: $800) 2. Debit $300 (balance: $500) 3. Debit $100 (balance: $400) | Each debit updates correctly and final balance is $400.00 | | | Verifies sequential debit accumulation |
| TC-023 | Debit Account - Decimal Amount | Account has balance of $1000.00 | 1. Select Option 3 2. Enter amount: 456.78 | Display shows "Amount debited. New balance: 543.22" | | | Tests decimal precision in debits |
| TC-024 | Mixed Transaction Sequence 1 | Account starts at $1000.00 | 1. Credit $500 (→ $1500) 2. Debit $200 (→ $1300) 3. View Balance | Balance shows $1300.00 | | | Integration: credit then debit |
| TC-025 | Mixed Transaction Sequence 2 | Account starts at $1000.00 | 1. Debit $300 (→ $700) 2. Credit $400 (→ $1100) 3. View Balance | Balance shows $1100.00 | | | Integration: debit then credit |
| TC-026 | Mixed Transaction Sequence 3 | Account starts at $1000.00 | 1. Credit $1000 (→ $2000) 2. Debit $500 (→ $1500) 3. Debit $600 (→ $900) 4. Credit $100 (→ $1000) | Final balance returns to $1000.00 | | | Integration: complex multi-step scenario |
| TC-027 | Menu Loop - Continuous Operations | Application started | 1. Perform View Balance 2. Return to menu 3. Perform Credit 4. Return to menu 5. Perform Debit 6. Return to menu 7. Exit | Menu re-appears after each operation and allows continuous selections until exit | | | Tests menu loop stability |
| TC-028 | Invalid Numeric Input in Credit Amount | At credit amount prompt | 1. Select Option 2 2. Enter "ABC" | System handles gracefully (re-prompt, error, or default) | | | Input validation for non-numeric values |
| TC-029 | Invalid Numeric Input in Debit Amount | At debit amount prompt | 1. Select Option 3 2. Enter "XYZ" | System handles gracefully (re-prompt, error, or default) | | | Input validation for non-numeric values |
| TC-030 | Precision Test - Cents Handling in Credit | Account has balance of $1000.00 | 1. Credit $0.01 | Balance becomes $1000.01 | | | Tests minimum decimal unit handling |
| TC-031 | Precision Test - Cents Handling in Debit | Account has balance of $1000.50 | 1. Debit $0.50 | Balance becomes $1000.00 | | | Tests decimal subtraction accuracy |
| TC-032 | Precision Test - Multiple Decimal Operations | Account has balance of $1000.00 | 1. Credit $100.50 2. Credit $200.25 3. Debit $50.75 | Balance should be: $1000 + $100.50 + $200.25 - $50.75 = $1250.00 | | | Tests cumulative precision with decimals |
| TC-033 | Debit - Insufficient Funds Prevents Write | Account has balance of $500.00 | 1. Attempt debit of $600 2. View balance | Display shows "Insufficient funds" then balance remains $500.00 (not updated) | | | Verifies no data corruption on failed debit |
| TC-034 | Boundary Test - Maximum Account Balance | Various balances | 1. Attempt to credit account to exceed $999,999.99 | Either succeeds (if no limit) or error (if limit enforced) | | | Tests max balance boundary |
| TC-035 | Boundary Test - Minimum Account Balance | Account has balance of $0.00 | 1. Attempt to debit any amount | Display shows "Insufficient funds" and balance remains $0.00 | | | Tests min balance constraint |
| TC-036 | Data Integrity - Balance After Invalid Menu Choice | Account has balance of $1500.00 | 1. Enter invalid choice 5 2. View balance | Balance still shows $1500.00 (no change) | | | Verifies invalid menu entry doesn't affect data |
| TC-037 | Program Output Format - Balance Display | Account has balance of $1234.56 | 1. View balance | Output displays in format "Current balance: 1234.56" or similar standard format | | | Tests output formatting consistency |
| TC-038 | Menu Re-display After Each Operation | Any operation completed | After viewing balance, crediting, or debiting | Main menu re-appears allowing next selection | | | Tests menu loop recovery |
| TC-039 | Debit - Exact Balance Amount | Account has balance of $1234.56 | 1. Debit exactly $1234.56 | Display shows success and balance becomes $0.00 | | | Edge case: debit exact balance |
| TC-040 | Credit to Zero Balance Account | Account has balance of $0.00 | 1. Credit $500 | Display shows "Amount credited. New balance: 500.00" | | | Recovery from zero balance |

---

## Test Execution Summary

| Category | Total Tests | Passed | Failed | Comments |
|---|---|---|---|---|
| Menu Navigation & Input Validation | 5 | | | TC-001 to TC-005 |
| View Balance Operations | 4 | | | TC-006 to TC-009 |
| Credit Account Operations | 6 | | | TC-010 to TC-015 |
| Debit Account Operations | 8 | | | TC-016 to TC-023 |
| Mixed/Integration Scenarios | 3 | | | TC-024 to TC-026 |
| Menu Loop & Continuity | 1 | | | TC-027 |
| Input Validation & Error Handling | 2 | | | TC-028 to TC-029 |
| Decimal Precision | 3 | | | TC-030 to TC-032 |
| Data Integrity | 2 | | | TC-033, TC-036 |
| Boundary Conditions | 2 | | | TC-034 to TC-035 |
| Format & Output | 2 | | | TC-037 to TC-038 |
| Edge Cases | 2 | | | TC-039 to TC-040 |
| **TOTAL** | **40** | | | |

---

## Key Business Rules Covered

✅ **Initial Balance:** Account starts at $1000.00  
✅ **Minimum Balance:** No negative balances allowed (overdraft prevention)  
✅ **Maximum Balance:** System supports up to $999,999.99  
✅ **Decimal Precision:** Two decimal places (cents) for all amounts  
✅ **Credit Operations:** Always succeed, add to balance  
✅ **Debit Operations:** Validated before execution to prevent overdrafts  
✅ **Data Persistence:** Balance persists across multiple operations within session  
✅ **Menu Loop:** Returns to menu after each operation  
✅ **Exit Handling:** Clean termination with goodbye message

---

## Priority Classification

### Critical Tests (Must Pass)
- TC-006: Initial balance is correct
- TC-010: Credit operation adds correctly
- TC-016: Debit operation subtracts correctly
- TC-018: Insufficient funds rejection
- TC-024 to TC-026: Integration scenarios

### High Priority Tests (Should Pass)
- TC-007 to TC-009: Balance persistence
- TC-014: Multiple sequential credits
- TC-022: Multiple sequential debits
- TC-033: Failed debit doesn't corrupt data

### Medium Priority Tests (Nice to Pass)
- TC-011 to TC-013: Edge cases for credits
- TC-020 to TC-023: Edge cases for debits
- TC-030 to TC-032: Decimal precision

### Low Priority Tests (Informational)
- TC-002 to TC-005: Menu input validation
- TC-028 to TC-029: Non-numeric input handling
- TC-034 to TC-040: Boundary and format tests

---

## Notes for Node.js Implementation

When implementing this test plan in Node.js, consider:

1. **Unit Tests:** Test individual functions (viewBalance, credit, debit, validateAmount)
2. **Integration Tests:** Test operation sequences and data persistence
3. **Mock Data:** Create fixtures for initial account states
4. **Assertion Library:** Use Jest, Mocha, or similar for test execution
5. **Database:** Current COBOL uses in-memory storage; Node.js should use persistent DB
6. **Error Handling:** Implement proper exception handling for validation failures
7. **API Contracts:** Define clear input/output specifications for each operation

---

## Related Documentation

- See [docs/README.md](./README.md) for detailed program documentation
- See sequence diagrams in README.md for visual data flow representation

**Test Plan Version:** 1.0  
**Last Updated:** December 2026
