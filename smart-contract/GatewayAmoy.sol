// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";
import "./WrappedBRG.sol";

contract GatewayAmoy is Ownable, ReentrancyGuard {
    WrappedBRG public wrappedToken;
    address public relayer;

    // Nonce used for Burn -> Unlock flow (Amoy -> Sepolia)
    uint256 public nonce;

    // Replay protection for minting (Sepolia -> Amoy)
    mapping(uint256 => bool) public processedNonces;

    /* ================= EVENTS ================= */

    event Minted(
        address indexed receiver,
        uint256 amount,
        uint256 sourceNonce,
        uint256 timestamp
    );

    event Burned(
        address indexed sender,
        address indexed receiver,
        uint256 amount,
        uint256 nonce,
        uint256 timestamp
    );

    /* ================= CONSTRUCTOR ================= */

    constructor(address _wrappedToken) Ownable(msg.sender) {
        wrappedToken = WrappedBRG(_wrappedToken);
    }

    /* ================= MINT (FROM SEPOLIA) ================= */
    modifier onlyRelayer() {
        require(msg.sender == relayer, "Caller is not relayer");
        _;
    }

    function mintWrapped(
        address receiver,
        uint256 amount,
        uint256 sourceNonce
    ) external onlyRelayer nonReentrant {
        require(!processedNonces[sourceNonce], "Nonce already used");
        require(receiver != address(0), "Invalid receiver");
        require(amount > 0, "Amount must be greater than zero");

        processedNonces[sourceNonce] = true;
        wrappedToken.mint(receiver, amount);

        emit Minted(
            receiver,
            amount,
            sourceNonce,
            block.timestamp
        );
    }

    /* ================= BURN (BACK TO SEPOLIA) ================= */

    function burnWrapped(
        uint256 amount,
        address receiver
    ) external nonReentrant {
        require(amount > 0, "Amount must be greater than zero");
        require(receiver != address(0), "Invalid receiver");

        // Burn wrapped tokens from the caller
        wrappedToken.burnFrom(msg.sender, amount);

        // Emit proof-of-burn event
        emit Burned(
            msg.sender,
            receiver,
            amount,
            nonce,
            block.timestamp
        );

        // Increment nonce for replay protection
        nonce += 1;
    }

    function setRelayer(address _relayer) external onlyOwner {
        require(_relayer != address(0), "Invalid relayer");
        relayer = _relayer;
    }

}
