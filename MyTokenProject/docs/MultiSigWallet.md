# Multi-Signature Wallet Documentation

## Overview
This multi-signature (multi-sig) wallet smart contract requires multiple owners to approve (confirm) a transaction before it can be executed. Multi-sig wallets are crucial in decentralized finance (DeFi) and decentralized autonomous organizations (DAOs) for preventing single points of failure (e.g., unauthorized access or key loss). 

By requiring multiple distinct parties to sign off on token transfers or arbitrary transactions, the risk of a single compromised private key allowing total fund drainage is mitigated.

## Contract Design
- **State Data**:
  - `owners`: Array containing addresses of valid owners.
  - `isOwner`: Mapping to check owner validation efficiently.
  - `numConfirmationsRequired`: The threshold limit of signatures required to execute a transaction.
  - `transactions`: Log of all proposed transactions.
  - `isConfirmed`: Mapping connecting a transaction to its corresponding owners and whether they confirmed.
- **Transaction Flow**:
  1. **Deployment**: Contract initialized with owners and the required confirmation threshold.
  2. **Submission**: Any owner can call `submitTransaction` proposing a transaction.
  3. **Confirmation**: Other owners verify off-chain and call `confirmTransaction`.
  4. **Revocation**: Until execution, a signature can be revoked by calling `revokeConfirmation`.
  5. **Execution**: Any owner can call `executeTransaction` once the transaction accrues enough confirmations.

## Security Considerations
1. **Checks-Effects-Interactions Pattern**: In `executeTransaction`, the state variable `transaction.executed` is set to `true` (effect) *before* the external call is made (interaction). This prevents re-entrancy attacks if the receiving contract were malicious.
2. **Strict Modifiers**: The contract uses custom modifiers to perform security checks uniformly, reducing code duplication securely.
  - `onlyOwner`: Restricts operation to mapped owners.
  - `txExists`: Guards out-of-bound array accesses for fake transactions.
  - `notExecuted` & `notConfirmed`: Prevents double-execution or double-signature vulnerabilities.
3. **No Optional Owners Modifications**: By omitting `addOwner` and `removeOwner` from the core design, we reduce complexity and potential manipulation of owner structures dynamically, enhancing strict security.

## How to Interact (Hardhat)
To interact with the contract using Hardhat scripts:
1. **Compile**: `npx hardhat compile`
2. **Test**: `npx hardhat test`
3. **Deploy (Local Network)**:
   ```bash
   npx hardhat node
   npx hardhat run scripts/deploy.js --network localhost
   ```
