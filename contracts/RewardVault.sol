// SPDX-License-Identifier: MIT
pragma solidity ^0.8.28;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {RewardToken} from "./RewardToken.sol";

/**
 * @title RewardVault
 * @author Reward Token Project
 * @notice Accepts ETH deposits and mints Reward Token rewards at a fixed rate.
 * @dev Uses OpenZeppelin Ownable and ReentrancyGuard. State updates are performed
 * before external interactions to follow the Checks-Effects-Interactions pattern.
 */
contract RewardVault is Ownable, ReentrancyGuard {
    /// @notice Number of Reward Token units minted per deposited ETH.
    uint256 public constant TOKENS_PER_ETH = 100;

    /// @notice ERC20 reward token minted by this vault.
    RewardToken public immutable rewardToken;

    /// @notice Total ETH deposited through `deposit`.
    uint256 public totalDeposited;

    /// @notice Total ETH withdrawn by the owner.
    uint256 public totalWithdrawn;

    /// @notice Total reward tokens minted for depositors.
    uint256 public totalRewardsMinted;

    /**
     * @notice Emitted when a user deposits ETH and receives reward tokens.
     * @param account Account that deposited ETH.
     * @param ethAmount Amount of ETH deposited.
     * @param rewardAmount Amount of reward tokens minted, using 18 decimals.
     */
    event Deposited(address indexed account, uint256 ethAmount, uint256 rewardAmount);

    /**
     * @notice Emitted when the owner withdraws ETH from the vault.
     * @param owner Account that withdrew ETH.
     * @param amount Amount of ETH withdrawn.
     */
    event Withdrawn(address indexed owner, uint256 amount);

    /**
     * @notice Reverts when a zero address is used where a real address is required.
     */
    error RewardVaultInvalidAddress();

    /**
     * @notice Reverts when a zero ETH amount is provided.
     */
    error RewardVaultInvalidAmount();

    /**
     * @notice Reverts when the vault does not have enough ETH for a withdrawal.
     * @param available Current ETH balance held by the vault.
     * @param requested Requested ETH withdrawal amount.
     */
    error RewardVaultInsufficientBalance(uint256 available, uint256 requested);

    /**
     * @notice Reverts when an ETH withdrawal transfer fails.
     */
    error RewardVaultWithdrawFailed();

    /**
     * @notice Reverts when ETH is sent directly instead of through `deposit`.
     */
    error RewardVaultDirectEthTransfer();

    /**
     * @notice Deploys the vault and stores the reward token address.
     * @dev The deployer becomes the initial owner.
     * @param rewardTokenAddress Address of the deployed RewardToken contract.
     */
    constructor(address rewardTokenAddress) Ownable(msg.sender) {
        if (rewardTokenAddress == address(0)) {
            revert RewardVaultInvalidAddress();
        }

        rewardToken = RewardToken(rewardTokenAddress);
    }

    /**
     * @notice Deposits ETH and mints Reward Token rewards to the sender.
     * @dev Mints 100 RWT per 1 ETH. Follows CEI by validating first, updating
     * accounting state second, and calling the reward token contract last.
     */
    function deposit() external payable nonReentrant {
        if (msg.value == 0) {
            revert RewardVaultInvalidAmount();
        }

        uint256 rewardAmount = msg.value * TOKENS_PER_ETH;

        totalDeposited += msg.value;
        totalRewardsMinted += rewardAmount;

        rewardToken.mintReward(msg.sender, rewardAmount);

        emit Deposited(msg.sender, msg.value, rewardAmount);
    }

    /**
     * @notice Withdraws ETH from the vault to the owner account.
     * @dev Only the owner can withdraw. Follows CEI by checking balance and
     * updating accounting before transferring ETH.
     * @param amount Amount of ETH to withdraw.
     */
    function withdraw(uint256 amount) external onlyOwner nonReentrant {
        if (amount == 0) {
            revert RewardVaultInvalidAmount();
        }

        uint256 available = address(this).balance;
        if (available < amount) {
            revert RewardVaultInsufficientBalance(available, amount);
        }

        totalWithdrawn += amount;

        (bool success,) = payable(owner()).call{value: amount}("");
        if (!success) {
            revert RewardVaultWithdrawFailed();
        }

        emit Withdrawn(owner(), amount);
    }

    /**
     * @notice Rejects direct ETH transfers.
     * @dev Users must call `deposit` so rewards can be minted consistently.
     */
    receive() external payable {
        revert RewardVaultDirectEthTransfer();
    }
}
