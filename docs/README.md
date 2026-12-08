# COBOL Legacy Code Documentation

## Overview

This documentation provides a comprehensive guide to the COBOL programs that make up the Student Account Management System. The system manages student account operations including balance inquiries, credit transactions, and debit transactions.

---

## COBOL Files

### 1. main.cob - MainProgram
**Location:** `/src/cobol/main.cob`

**Purpose:**
The entry point of the Account Management System. This program presents a menu-driven interface for users to interact with student accounts and directs them to appropriate operations.

**Key Functions:**
- **Menu Presentation:** Displays a user-friendly menu with options (1-4)
- **Choice Processing:** Accepts user input and routes to corresponding operations
- **Program Flow Control:** Manages the main loop until user chooses to exit
- **Operation Dispatch:** Calls the `Operations` program with operation type parameters

**Menu Options:**
1. **View Balance** - Retrieves and displays the current account balance
2. **Credit Account** - Adds funds to the student account
3. **Debit Account** - Withdraws funds from the student account
4. **Exit** - Terminates the program

**Data Structures:**
- `USER-CHOICE` (PIC 9): Numeric input for menu selection
- `CONTINUE-FLAG` (PIC X(3)): Controls the main loop execution

**Business Rules:**
- Input validation occurs via EVALUATE statement for choices 1-4
- Invalid menu choices display an error message and re-prompt
- Program terminates cleanly with exit message

---

### 2. operations.cob - Operations
**Location:** `/src/cobol/operations.cob`

**Purpose:**
Implements the core business logic for account operations. This program handles balance inquiries, credit transactions, and debit transactions. It acts as the intermediary between the main menu program and the data management program.

**Key Functions:**

#### View Balance (TOTAL)
- Calls `DataProgram` to read the current balance
- Displays the balance to the user
- No data modification

#### Credit Account (CREDIT)
- Prompts user for the credit amount
- Retrieves current balance from `DataProgram`
- Adds the amount to the current balance
- Writes the updated balance back to storage
- Displays confirmation with new balance
- **Business Rule:** Accepts any positive amount without upper limit checks

#### Debit Account (DEBIT)
- Prompts user for the debit amount
- Retrieves current balance from `DataProgram`
- **Validates** that account has sufficient funds before processing
- If valid: Subtracts amount and updates storage
- If invalid: Displays "Insufficient funds" error without modifying balance
- **Business Rule:** Prevents overdrafts - maintains non-negative balances

**Data Structures:**
- `OPERATION-TYPE` (PIC X(6)): Identifies the type of operation ('TOTAL ', 'CREDIT', 'DEBIT ')
- `AMOUNT` (PIC 9(6)V99): Transaction amount with 2 decimal places
- `FINAL-BALANCE` (PIC 9(6)V99): Current account balance (initialized to 1000.00)

**Inter-Program Communication:**
- Receives `PASSED-OPERATION` parameter from `MainProgram`
- Makes calls to `DataProgram` for READ/WRITE operations
- Uses LINKAGE SECTION for parameter passing

---

### 3. data.cob - DataProgram
**Location:** `/src/cobol/data.cob`

**Purpose:**
Manages persistent data storage and retrieval for student account information. This program acts as a data abstraction layer, centralizing all balance storage logic.

**Key Functions:**

#### READ Operation
- Retrieves the current balance from `STORAGE-BALANCE`
- Returns balance to the calling program via LINKAGE SECTION
- Used by `Operations` program before displaying or modifying account data

#### WRITE Operation
- Accepts a new balance value from the calling program
- Stores it in `STORAGE-BALANCE`
- Persists the change for subsequent operations

**Data Structures:**
- `STORAGE-BALANCE` (PIC 9(6)V99): The persistent account balance
  - Initial value: 1000.00
  - Supports up to 999,999.99
  - Decimal precision: 2 places (cents)
- `OPERATION-TYPE` (PIC X(6)): Identifies READ or WRITE operation
- `PASSED-OPERATION` (LINKAGE): Receives operation type from caller
- `BALANCE` (LINKAGE): Receives/returns balance values

**Business Rules:**
- Balance is initialized to 1000.00 for new accounts
- Balance persists within a single program execution session
- READ operations do not modify data
- WRITE operations replace the entire balance value

---

## Business Rules for Student Accounts

### Account Initialization
- All student accounts start with an initial balance of **$1000.00**

### Balance Constraints
- **Minimum Balance:** 0.00 (no negative/overdraft balances allowed)
- **Maximum Balance:** 999,999.99 (system limitation)
- **Precision:** Two decimal places (representing cents)

### Transaction Rules

#### Credit Transactions
- Accepts positive amounts
- No upper limit enforced at the program level
- Always succeeds (no validation beyond amount input)
- Displays confirmation with updated balance

#### Debit Transactions
- Validates sufficient funds before processing
- **Rejects** debit if: `FINAL-BALANCE < REQUESTED-AMOUNT`
- Prevents overdrafts and negative balances
- Provides user feedback if transaction is declined
- Only modifies balance upon successful validation

### Operation Flow
1. User selects operation from main menu
2. `MainProgram` calls `Operations` with operation type
3. `Operations` retrieves current balance via `DataProgram` READ
4. `Operations` processes the transaction
5. For CREDIT/DEBIT: `Operations` writes updated balance via `DataProgram` WRITE
6. User receives confirmation with transaction result

---

## System Architecture

### Program Call Hierarchy
```
MainProgram
    ↓
    └── Operations (CALL with operation type)
            ↓
            └── DataProgram (CALL with READ/WRITE operations)
```

### Data Flow
1. **User Input** → MainProgram → Operations
2. **Data Retrieval** → Operations → DataProgram (READ)
3. **Data Update** → Operations → DataProgram (WRITE)
4. **Display Output** → Operations → User

---

## Modernization Considerations

When modernizing this legacy COBOL system, consider:

1. **Data Persistence:** Current implementation only persists within session. Migrate to persistent database (SQL, NoSQL, etc.)

2. **Input Validation:** Add comprehensive validation for:
   - Numeric input ranges
   - Decimal precision handling
   - Negative amount prevention

3. **Error Handling:** Implement structured exception handling instead of simple display messages

4. **Concurrency:** Add support for multiple simultaneous user sessions

5. **Audit Trail:** Implement transaction logging for compliance and troubleshooting

6. **API Layer:** Consider exposing functionality via REST API or similar interface

7. **Testing:** Add unit and integration tests for all business logic

---

## Usage Example

```
Account Management System
1. View Balance
2. Credit Account
3. Debit Account
4. Exit
--------------------------------
Enter your choice (1-4): 1
Current balance: 1000.00

Enter your choice (1-4): 2
Enter credit amount: 500
Amount credited. New balance: 1500.00

Enter your choice (1-4): 3
Enter debit amount: 200
Amount debited. New balance: 1300.00

Enter your choice (1-4): 4
Exiting the program. Goodbye!
```

---

## Sequence Diagrams

### Overall Application Flow

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram

    User->>MainProgram: Select Menu Option (1-4)
    MainProgram->>MainProgram: Validate Choice
    alt Valid Choice (1-3)
        MainProgram->>Operations: CALL with Operation Type
        Operations->>Operations: Process Operation
        alt Operation Complete
            Operations-->>MainProgram: GOBACK
        end
        MainProgram-->>User: Display Result
    else Invalid Choice
        MainProgram-->>User: Display Error Message
    else Exit Choice (4)
        MainProgram->>User: "Exiting... Goodbye!"
        MainProgram->>MainProgram: STOP RUN
    end
```

### View Balance (TOTAL) Sequence

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram

    User->>MainProgram: Select Option 1 (View Balance)
    MainProgram->>Operations: CALL 'Operations' USING 'TOTAL '
    
    Operations->>DataProgram: CALL 'DataProgram' USING 'READ'
    DataProgram->>DataProgram: Retrieve STORAGE-BALANCE
    DataProgram-->>Operations: Return Current Balance
    
    Operations->>Operations: Format Balance Output
    Operations->>User: Display "Current balance: $1000.00"
    Operations-->>MainProgram: GOBACK
    
    MainProgram-->>User: Return to Menu
```

### Credit Account (CREDIT) Sequence

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram

    User->>MainProgram: Select Option 2 (Credit Account)
    MainProgram->>Operations: CALL 'Operations' USING 'CREDIT'
    
    Operations->>User: "Enter credit amount: "
    User->>Operations: 500.00
    
    Operations->>DataProgram: CALL 'DataProgram' USING 'READ'
    DataProgram-->>Operations: Return Balance (1000.00)
    
    Operations->>Operations: ADD 500.00 to Balance<br/>(Calculate: 1000.00 + 500.00 = 1500.00)
    
    Operations->>DataProgram: CALL 'DataProgram' USING 'WRITE'<br/>with New Balance (1500.00)
    DataProgram->>DataProgram: STORAGE-BALANCE = 1500.00
    DataProgram-->>Operations: GOBACK
    
    Operations->>User: Display "Amount credited.<br/>New balance: $1500.00"
    Operations-->>MainProgram: GOBACK
    
    MainProgram-->>User: Return to Menu
```

### Debit Account (DEBIT) Sequence - Successful

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram

    User->>MainProgram: Select Option 3 (Debit Account)
    MainProgram->>Operations: CALL 'Operations' USING 'DEBIT '
    
    Operations->>User: "Enter debit amount: "
    User->>Operations: 200.00
    
    Operations->>DataProgram: CALL 'DataProgram' USING 'READ'
    DataProgram-->>Operations: Return Balance (1000.00)
    
    Operations->>Operations: Validate: BALANCE >= AMOUNT?<br/>(1000.00 >= 200.00 = YES)
    
    Operations->>Operations: SUBTRACT 200.00 from Balance<br/>(Calculate: 1000.00 - 200.00 = 800.00)
    
    Operations->>DataProgram: CALL 'DataProgram' USING 'WRITE'<br/>with New Balance (800.00)
    DataProgram->>DataProgram: STORAGE-BALANCE = 800.00
    DataProgram-->>Operations: GOBACK
    
    Operations->>User: Display "Amount debited.<br/>New balance: $800.00"
    Operations-->>MainProgram: GOBACK
    
    MainProgram-->>User: Return to Menu
```

### Debit Account (DEBIT) Sequence - Insufficient Funds

```mermaid
sequenceDiagram
    actor User
    participant MainProgram
    participant Operations
    participant DataProgram

    User->>MainProgram: Select Option 3 (Debit Account)
    MainProgram->>Operations: CALL 'Operations' USING 'DEBIT '
    
    Operations->>User: "Enter debit amount: "
    User->>Operations: 1500.00
    
    Operations->>DataProgram: CALL 'DataProgram' USING 'READ'
    DataProgram-->>Operations: Return Balance (1000.00)
    
    Operations->>Operations: Validate: BALANCE >= AMOUNT?<br/>(1000.00 >= 1500.00 = NO)
    
    Operations->>User: Display "Insufficient funds<br/>for this debit."
    Note over Operations: NO CALL TO WRITE<br/>Balance remains unchanged
    
    Operations-->>MainProgram: GOBACK
    
    MainProgram-->>User: Return to Menu
```

---

## Support and Contact

For questions about this legacy COBOL system or its modernization, please contact the development team.

**Last Updated:** December 2026
