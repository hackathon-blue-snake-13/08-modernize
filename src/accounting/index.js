const readline = require('readline');

/**
 * Student Account Management System - Node.js Implementation
 * Converted from legacy COBOL application
 * 
 * This application replicates the original COBOL functionality:
 * - main.cob: Menu-driven interface
 * - operations.cob: Business logic for operations
 * - data.cob: Data storage and retrieval
 */

// ============================================================================
// DATA STORAGE LAYER (equivalent to data.cob)
// ============================================================================

class AccountDataStore {
  constructor() {
    // STORAGE-BALANCE from COBOL application (PIC 9(6)V99)
    this.storageBalance = 1000.00;
  }

  /**
   * READ Operation - Retrieve current balance
   * @returns {number} Current account balance
   */
  read() {
    return this.storageBalance;
  }

  /**
   * WRITE Operation - Update account balance
   * @param {number} newBalance - New balance value to store
   */
  write(newBalance) {
    this.storageBalance = newBalance;
  }

  /**
   * Reset balance to initial value
   */
  reset() {
    this.storageBalance = 1000.00;
  }
}

// ============================================================================
// OPERATIONS LAYER (equivalent to operations.cob)
// ============================================================================

class AccountOperations {
  constructor(dataStore) {
    this.dataStore = dataStore;
  }

  /**
   * View Current Balance (TOTAL operation from COBOL)
   * @returns {object} Operation result with message
   */
  viewBalance() {
    const currentBalance = this.dataStore.read();
    return {
      success: true,
      message: `Current balance: ${currentBalance.toFixed(2)}`,
      balance: currentBalance
    };
  }

  /**
   * Credit Account Operation (CREDIT operation from COBOL)
   * Adds amount to current balance
   * 
   * @param {number} amount - Amount to credit
   * @returns {object} Operation result with message and new balance
   */
  creditAccount(amount) {
    // Validate amount
    if (amount < 0) {
      return {
        success: false,
        message: 'Credit amount cannot be negative.',
        balance: this.dataStore.read()
      };
    }

    if (amount === 0) {
      return {
        success: true,
        message: `Amount credited. New balance: ${this.dataStore.read().toFixed(2)}`,
        balance: this.dataStore.read()
      };
    }

    // Read current balance
    const currentBalance = this.dataStore.read();

    // Add amount to balance
    const newBalance = currentBalance + amount;

    // Write updated balance
    this.dataStore.write(newBalance);

    return {
      success: true,
      message: `Amount credited. New balance: ${newBalance.toFixed(2)}`,
      balance: newBalance
    };
  }

  /**
   * Debit Account Operation (DEBIT operation from COBOL)
   * Subtracts amount from current balance with validation
   * Prevents overdrafts - critical business rule
   * 
   * @param {number} amount - Amount to debit
   * @returns {object} Operation result with message and new balance
   */
  debitAccount(amount) {
    // Validate amount
    if (amount < 0) {
      return {
        success: false,
        message: 'Debit amount cannot be negative.',
        balance: this.dataStore.read()
      };
    }

    if (amount === 0) {
      return {
        success: true,
        message: `Amount debited. New balance: ${this.dataStore.read().toFixed(2)}`,
        balance: this.dataStore.read()
      };
    }

    // Read current balance
    const currentBalance = this.dataStore.read();

    // Business Rule: Prevent overdrafts
    // Validate sufficient funds before processing
    if (currentBalance < amount) {
      return {
        success: false,
        message: 'Insufficient funds for this debit.',
        balance: currentBalance
      };
    }

    // Subtract amount from balance
    const newBalance = currentBalance - amount;

    // Write updated balance only on successful validation
    this.dataStore.write(newBalance);

    return {
      success: true,
      message: `Amount debited. New balance: ${newBalance.toFixed(2)}`,
      balance: newBalance
    };
  }
}

// ============================================================================
// MAIN APPLICATION INTERFACE (equivalent to main.cob)
// ============================================================================

class AccountManagementSystem {
  constructor() {
    this.dataStore = new AccountDataStore();
    this.operations = new AccountOperations(this.dataStore);
    this.rl = readline.createInterface({
      input: process.stdin,
      output: process.stdout
    });
    this.continueFlag = true;
  }

  /**
   * Display main menu
   */
  displayMenu() {
    console.log('--------------------------------');
    console.log('Account Management System');
    console.log('1. View Balance');
    console.log('2. Credit Account');
    console.log('3. Debit Account');
    console.log('4. Exit');
    console.log('--------------------------------');
  }

  /**
   * Process menu choice and dispatch to appropriate operation
   * @param {number} choice - User's menu selection
   */
  async processChoice(choice) {
    const choiceNum = parseInt(choice, 10);

    switch (choiceNum) {
      case 1:
        // View Balance (TOTAL operation)
        {
          const result = this.operations.viewBalance();
          console.log(result.message);
        }
        break;

      case 2:
        // Credit Account (CREDIT operation)
        await this.processCreditOperation();
        break;

      case 3:
        // Debit Account (DEBIT operation)
        await this.processDebitOperation();
        break;

      case 4:
        // Exit
        this.continueFlag = false;
        console.log('Exiting the program. Goodbye!');
        break;

      default:
        // Invalid choice
        console.log('Invalid choice, please select 1-4.');
    }
  }

  /**
   * Handle credit account operation with user input
   */
  processDebitOperation() {
    return new Promise((resolve) => {
      this.rl.question('Enter debit amount: ', (input) => {
        const amount = parseFloat(input);

        if (Number.isNaN(amount)) {
          console.log('Invalid amount entered.');
          resolve();
          return;
        }

        const result = this.operations.debitAccount(amount);
        console.log(result.message);
        resolve();
      });
    });
  }

  /**
   * Handle credit account operation with user input
   */
  processCreditOperation() {
    return new Promise((resolve) => {
      this.rl.question('Enter credit amount: ', (input) => {
        const amount = parseFloat(input);

        if (Number.isNaN(amount)) {
          console.log('Invalid amount entered.');
          resolve();
          return;
        }

        const result = this.operations.creditAccount(amount);
        console.log(result.message);
        resolve();
      });
    });
  }

  /**
   * Main application loop
   */
  async run() {
    while (this.continueFlag) {
      this.displayMenu();

      await new Promise((resolve) => {
        this.rl.question('Enter your choice (1-4): ', async (choice) => {
          await this.processChoice(choice);
          resolve();
        });
      });
    }

    this.rl.close();
  }

  /**
   * Close the application
   */
  close() {
    if (this.rl && !this.rl.closed) {
      this.rl.close();
    }
  }
}

// ============================================================================
// APPLICATION ENTRY POINT
// ============================================================================

// Only run if this file is executed directly (not imported as a module)
if (require.main === module) {
  const app = new AccountManagementSystem();

  // Handle graceful shutdown
  process.on('SIGINT', () => {
    app.close();
    process.exit(0);
  });

  app.run().catch((error) => {
    console.error('Application error:', error);
    app.close();
    process.exit(1);
  });
}

// Export classes for testing
module.exports = {
  AccountManagementSystem,
  AccountOperations,
  AccountDataStore
};
