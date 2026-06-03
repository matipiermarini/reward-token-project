// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title RewardToken
 * @author Reward Token Project
 * @notice ERC20 token minted exclusively by the configured RewardVault contract.
 * @dev The owner can configure the vault address once deployed. Minting is
 * restricted to the current vault address through the `onlyVault` modifier.
 */
contract RewardToken is ERC20, Ownable {
    /// @notice Address of the contract authorized to mint rewards.
    address public vault;

    /**
     * @notice Emitted when the authorized vault address is updated.
     * @param previousVault Previous authorized vault address.
     * @param newVault New authorized vault address.
     */
    event VaultUpdated(address indexed previousVault, address indexed newVault);

    /**
     * @notice Emitted when the vault mints reward tokens.
     * @param to Account that receives the minted tokens.
     * @param amount Amount of tokens minted, using 18 decimals.
     */
    event RewardsMinted(address indexed to, uint256 amount);

    /**
     * @notice Reverts when a zero address is used where a real address is required.
     */
    error RewardTokenInvalidAddress();

    /**
     * @notice Reverts when an account other than the configured vault tries to mint.
     * @param caller Account that attempted the restricted operation.
     */
    error RewardTokenUnauthorizedMinter(address caller);

    /**
     * @notice Reverts when a mint amount is zero.
     */
    error RewardTokenInvalidAmount();

    /**
     * @notice Reverts when trying to configure the vault more than once.
     */
    error RewardTokenVaultAlreadySet();

    /**
     * @notice Deploys the Reward Token ERC20.
     * @dev Sets the deployer as the initial owner and initializes name and symbol.
     */
    constructor() ERC20("Reward Token", "RWT") Ownable(msg.sender) {}

    /**
     * @notice Restricts a function so only the configured RewardVault can call it.
     * @dev Reverts with `RewardTokenUnauthorizedMinter` when `msg.sender` is not `vault`.
     */
    modifier onlyVault() {
        if (msg.sender != vault) {
            revert RewardTokenUnauthorizedMinter(msg.sender);
        }
        _;
    }

    /**
     * @notice Sets the RewardVault contract authorized to mint tokens.
     * @dev Only the owner can set the vault, and it can only be configured once.
     * The new address cannot be zero.
     * @param newVault Address of the RewardVault contract.
     */
    function setVault(address newVault) external onlyOwner {
        if (newVault == address(0)) {
            revert RewardTokenInvalidAddress();
        }
        if (vault != address(0)) {
            revert RewardTokenVaultAlreadySet();
        }

        address previousVault = vault;
        vault = newVault;

        emit VaultUpdated(previousVault, newVault);
    }

    /**
     * @notice Mints reward tokens to an account.
     * @dev Can only be called by the configured RewardVault contract.
     * @param to Account that receives the minted tokens.
     * @param amount Amount of tokens to mint, using 18 decimals.
     */
    function mintReward(address to, uint256 amount) external onlyVault {
        if (to == address(0)) {
            revert RewardTokenInvalidAddress();
        }
        if (amount == 0) {
            revert RewardTokenInvalidAmount();
        }

        _mint(to, amount);

        emit RewardsMinted(to, amount);
    }
}
