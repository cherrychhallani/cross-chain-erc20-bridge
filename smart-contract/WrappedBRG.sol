// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

contract WrappedBRG is ERC20, Ownable {

    constructor() ERC20("Wrapped BRG", "wBRG") Ownable(msg.sender) {}

    // Mint is controlled by GatewayAmoy
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    // User burns their own wrapped tokens
    function burnFrom(address from, uint256 amount) external onlyOwner {
        _burn(from, amount);
    }
}
