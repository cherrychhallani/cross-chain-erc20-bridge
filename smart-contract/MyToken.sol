// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

// Import OpenZeppelin ERC20 implementation
import "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract MyToken is ERC20 {

    constructor(uint256 initialSupply) ERC20("Bridge Token", "BRG") {
        // Mint initial supply to the deployer (you)
        _mint(msg.sender, initialSupply);
    }
}
