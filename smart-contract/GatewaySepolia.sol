// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract GatewaySepolia is Ownable, ReentrancyGuard {
    IERC20 public token;

    uint256 public nonce;
    mapping(uint256 => bool) public processedNonces;

    /* ================= EVENTS ================= */

    event Locked(
        address indexed sender,
        address indexed receiver,
        uint256 amount,
        uint256 nonce,
        uint256 timestamp
    );

    event Unlocked(
        address indexed receiver,
        uint256 amount,
        uint256 nonce,
        uint256 timestamp
    );

    /* ================= CONSTRUCTOR ================= */

    constructor(address _token) Ownable(msg.sender) {
        token = IERC20(_token);
    }

    /* ================= LOCK ================= */

    function lockTokens(
        uint256 amount,
        address receiver
    ) external nonReentrant {
        require(amount > 0, "Amount must be > 0");
        require(receiver != address(0), "Invalid receiver");

        token.transferFrom(msg.sender, address(this), amount);

        emit Locked(
            msg.sender,
            receiver,
            amount,
            nonce,
            block.timestamp
        );

        nonce += 1;
    }

    /* ================= UNLOCK ================= */

    function unlockTokens(
        uint256 amount,
        address receiver,
        uint256 burnNonce
    ) external onlyOwner nonReentrant {
        require(!processedNonces[burnNonce], "Nonce already processed");
        require(receiver != address(0), "Invalid receiver");

        processedNonces[burnNonce] = true;
        token.transfer(receiver, amount);

        emit Unlocked(
            receiver,
            amount,
            burnNonce,
            block.timestamp
        );
    }
}
