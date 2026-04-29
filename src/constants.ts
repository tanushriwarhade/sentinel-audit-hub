import { SecurityPattern } from './types';

export const DEFAULT_SOLIDITY_TEMPLATE = `// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title VulnerableVault
 * @dev A contract that allows deposits and withdrawals but contains bugs.
 */
contract VulnerableVault {
    mapping(address => uint256) public balances;
    
    // Deposit funds
    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    // Withdrawal funds - VULNERABLE TO REENTRANCY
    function withdraw() public {
        uint256 amount = balances[msg.sender];
        require(amount > 0, "Insufficient balance");
        
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");
        
        balances[msg.sender] = 0;
    }

    // Owner only - MISSING ACCESS CONTROL
    function emergencyWithdraw() public {
        payable(msg.sender).transfer(address(this).balance);
    }
}`;

export const SECURITY_PATTERNS: SecurityPattern[] = [
  {
    id: 'reentrancy-guard',
    title: 'Reentrancy Guard',
    category: 'Logic',
    description: 'Prevents functions from being called repeatedly before the first execution is finished.',
    code: `// Use OpenZeppelin's ReentrancyGuard or manual check
bool private _locked;
modifier nonReentrant() {
    require(!_locked, "ReentrancyGuard: reentrant call");
    _locked = true;
    _;
    _locked = false;
}`,
    why: 'Essential for functions that make external calls and update state. Always update state BEFORE the external call (CEI pattern).'
  },
  {
    id: 'ownable-rbac',
    title: 'Ownable (RBAC)',
    category: 'Access Control',
    description: 'Basic role-based access control for administrative functions.',
    code: `address public owner;
constructor() {
    owner = msg.sender;
}
modifier onlyOwner() {
    require(msg.sender == owner, "Caller is not the owner");
    _;
}`,
    why: 'Prevents unauthorized users from calling administrative functions like upgrading or emergency withdrawals.'
  },
  {
    id: 'checks-effects-interactions',
    title: 'CEI Pattern',
    category: 'Logic',
    description: 'The Checks-Effects-Interactions pattern is a security fundamental.',
    code: `function withdraw(uint amount) public {
    // 1. Checks
    require(balances[msg.sender] >= amount);
    
    // 2. Effects (Update state)
    balances[msg.sender] -= amount;
    
    // 3. Interactions (External call)
    (bool success, ) = msg.sender.call{value: amount}("");
    require(success);
}`,
    why: 'Even without a ReentrancyGuard, an attacker cannot exploit a contract if the state is updated before the call.'
  }
];

export const GAS_TIPS = [
  {
    title: "Use uint256 instead of smaller uints for math",
    tip: "EVM operates on 256-bit slots. Using uint8 requires extra instructions to mask the value."
  },
  {
    title: "Batch operations",
    tip: "Gas costs for reading/writing state are high. Batching multiple updates into one transaction saves the base cost."
  },
  {
    title: "Use 'external' for functions called only from outside",
    tip: "External functions can be more efficient because they read arguments directly from calldata."
  },
  {
    title: "Avoid repeating state reads",
    tip: "Cache a storage variable in local memory (stack) if you use it more than once in a function."
  }
];
