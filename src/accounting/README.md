# Accounting System - Node.js Implementation

## Overview

This is a modernized Node.js implementation of the legacy COBOL Student Account Management System. It preserves all original business logic, data integrity, and menu-driven interface while leveraging contemporary web technologies.

## Features

✅ **Menu-Driven Interface** - 4-option main menu (View Balance, Credit, Debit, Exit)  
✅ **Balance Operations** - View current account balance  
✅ **Credit Transactions** - Deposit funds to account  
✅ **Debit Transactions** - Withdraw funds with insufficient funds validation  
✅ **Data Persistence** - Balance maintained across operations within session  
✅ **Business Logic Preservation** - Exact replication of COBOL logic  

## Project Structure

```
src/accounting/
├── index.js              # Main application and business logic
├── index.test.js         # Unit and integration tests
└── package.json          # Node.js dependencies
```

## Installation

```bash
cd src/accounting
npm install
```

## Running the Application

### Interactive Mode

```bash
npm start
```

### From Repository Root

```bash
node src/accounting/index.js
```

## Running Tests

### Run All Tests

```bash
npm test
```

### Run Tests in Watch Mode

```bash
npm run test:watch
```

## Debugging with VSCode

The `.vscode/launch.json` configuration provides three debug configurations:

1. **Launch Accounting App** - Run the application normally
2. **Debug Accounting App** - Run with debugging enabled
3. **Jest - Run All Tests** - Run tests with debugger

### To Debug:

1. Open the application file: `src/accounting/index.js`
2. Set breakpoints by clicking on line numbers
3. Press `F5` or select your debug configuration from the Debug panel
4. The debugger will pause at breakpoints

## Architecture

### Three-Tier Architecture (Mirroring COBOL Design)

#### 1. Data Storage Layer (AccountDataStore)
- Manages account balance storage
- READ: Retrieves current balance
- WRITE: Updates account balance
- Equivalent to `data.cob`

#### 2. Operations Layer (AccountOperations)
- Implements business logic
- `viewBalance()`: Display current balance
- `creditAccount(amount)`: Deposit funds
- `debitAccount(amount)`: Withdraw funds with validation
- Equivalent to `operations.cob`

#### 3. Presentation Layer (AccountManagementSystem)
- Menu-driven user interface
- Input processing and routing
- Maintains application loop
- Equivalent to `main.cob`

## Business Rules

### Account Initialization
- All accounts start with balance of **$1000.00**

### Balance Constraints
- **Minimum Balance:** $0.00 (no overdrafts)
- **Maximum Balance:** Theoretically unlimited (practical limits: JavaScript number precision)
- **Decimal Precision:** Two decimal places (cents)

### Transaction Rules

#### Credit Transactions
- Accepts positive amounts
- Always succeeds (no upper limit checks)
- Displays confirmation with new balance
- Cannot be negative

#### Debit Transactions
- Validates sufficient funds before processing
- Rejects if balance < requested amount
- Prevents overdrafts
- Cannot be negative
- Only modifies balance on successful validation

## Usage Example

```
$ npm start

--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 1
Current balance: 1000.00

--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 2
Enter credit amount: 500
Amount credited. New balance: 1500.00

--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 3
Enter debit amount: 200
Amount debited. New balance: 1300.00

--------------------------------
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 4
Exiting the program. Goodbye!
```

## Test Coverage

### Unit Tests (24 tests)

- **Data Store:** Initialization, read, write, reset
- **View Balance:** Current balance retrieval
- **Credit Operations:** Valid amounts, decimals, zero, negative, large amounts, multiple credits
- **Debit Operations:** Valid amounts, full balance, insufficient funds, edge cases, multiple debits
- **Data Integrity:** Failed transactions don't corrupt data
- **Mixed Operations:** Complex transaction sequences

All tests pass ✅

## Migration from COBOL

### Preserved from Original COBOL

| Feature | COBOL | Node.js | Status |
|---------|-------|---------|--------|
| Initial Balance | 1000.00 | 1000.00 | ✅ |
| Menu Options | 4 options | 4 options | ✅ |
| View Balance | TOTAL operation | viewBalance() | ✅ |
| Credit Account | CREDIT operation | creditAccount() | ✅ |
| Debit Account | DEBIT operation | debitAccount() | ✅ |
| Data Storage | STORAGE-BALANCE | storageBalance | ✅ |
| Overdraft Prevention | Business rule | Validation logic | ✅ |
| Decimal Precision | 2 decimals | toFixed(2) | ✅ |

### Improvements in Node.js Implementation

- **Better Code Organization:** Clear separation of concerns
- **Testability:** Comprehensive unit and integration tests
- **Error Handling:** Structured error handling with result objects
- **Input Validation:** Proper validation of numeric inputs
- **Extensibility:** Easy to add features (logging, database, API)
- **Maintainability:** Modern JavaScript with clear documentation

## Related Documentation

- See `docs/README.md` for detailed COBOL program documentation
- See `docs/TESTPLAN.md` for comprehensive test plan
- See sequence diagrams in `docs/README.md` for visual data flow

## Dependencies

### Production
- **Node.js:** >=14.0.0

### Development
- **Jest:** ^29.0.0 (Testing framework)

## Future Enhancements

1. **Database Integration:** Replace in-memory storage with persistent database
2. **REST API:** Expose accounting operations via HTTP API
3. **Authentication:** Add user authentication and authorization
4. **Transaction Logging:** Audit trail for all transactions
5. **Multi-Account Support:** Handle multiple student accounts
6. **Advanced Reporting:** Transaction history and analytics

## Support

For questions about this application or the modernization effort, please contact the development team.

---

**Version:** 1.0.0  
**Last Updated:** December 2026  
**Status:** ✅ Fully Functional
