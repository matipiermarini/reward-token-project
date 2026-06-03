import { expect } from "chai";
import { network } from "hardhat";

const { ethers, networkHelpers } = await network.create();

describe("RewardSystem", function () {
  async function deployTokenFixture() {
    const [owner, user, other] = await ethers.getSigners();
    const rewardToken = await ethers.deployContract("RewardToken");

    return { rewardToken, owner, user, other };
  }

  async function deployRewardSystemFixture() {
    const [owner, user, other] = await ethers.getSigners();
    const rewardToken = await ethers.deployContract("RewardToken");
    const rewardVault = await ethers.deployContract("RewardVault", [
      await rewardToken.getAddress(),
    ]);

    await rewardToken.setVault(await rewardVault.getAddress());

    return { rewardToken, rewardVault, owner, user, other };
  }

  it("RewardToken has the name Reward Token", async function () {
    const { rewardToken } = await networkHelpers.loadFixture(deployTokenFixture);

    expect(await rewardToken.name()).to.equal("Reward Token");
  });

  it("RewardToken has the symbol RWT", async function () {
    const { rewardToken } = await networkHelpers.loadFixture(deployTokenFixture);

    expect(await rewardToken.symbol()).to.equal("RWT");
  });

  it("allows the owner to execute setVault", async function () {
    const { rewardToken, user } = await networkHelpers.loadFixture(deployTokenFixture);

    await rewardToken.setVault(user.address);

    expect(await rewardToken.vault()).to.equal(user.address);
  });

  it("reverts setVault when the new vault is the zero address", async function () {
    const { rewardToken } = await networkHelpers.loadFixture(deployTokenFixture);

    await expect(rewardToken.setVault(ethers.ZeroAddress))
      .to.be.revertedWithCustomError(rewardToken, "RewardTokenInvalidAddress");
  });

  it("reverts setVault when configuring the vault twice", async function () {
    const { rewardToken, user, other } = await networkHelpers.loadFixture(deployTokenFixture);

    await rewardToken.setVault(user.address);

    await expect(rewardToken.setVault(other.address))
      .to.be.revertedWithCustomError(rewardToken, "RewardTokenVaultAlreadySet");
  });

  it("only allows the authorized vault to call mintReward", async function () {
    const { rewardToken, owner, user } = await networkHelpers.loadFixture(deployTokenFixture);
    const rewardAmount = ethers.parseEther("100");

    await rewardToken.setVault(owner.address);

    await expect(rewardToken.connect(user).mintReward(user.address, rewardAmount))
      .to.be.revertedWithCustomError(rewardToken, "RewardTokenUnauthorizedMinter")
      .withArgs(user.address);

    await rewardToken.mintReward(user.address, rewardAmount);

    expect(await rewardToken.balanceOf(user.address)).to.equal(rewardAmount);
  });

  it("reverts when a user deposits 0 ETH", async function () {
    const { rewardVault, user } = await networkHelpers.loadFixture(deployRewardSystemFixture);

    await expect(rewardVault.connect(user).deposit({ value: 0n }))
      .to.be.revertedWithCustomError(rewardVault, "RewardVaultInvalidAmount");
  });

  it("mints reward tokens when a user deposits ETH", async function () {
    const { rewardToken, rewardVault, user } =
      await networkHelpers.loadFixture(deployRewardSystemFixture);
    const depositAmount = ethers.parseEther("1");
    const expectedRewards = ethers.parseEther("100");

    await rewardVault.connect(user).deposit({ value: depositAmount });

    expect(await rewardToken.balanceOf(user.address)).to.equal(expectedRewards);
  });

  it("updates totalDeposited and totalRewardsMinted when depositing ETH", async function () {
    const { rewardVault, user } = await networkHelpers.loadFixture(deployRewardSystemFixture);
    const depositAmount = ethers.parseEther("2");
    const expectedRewards = ethers.parseEther("200");

    await rewardVault.connect(user).deposit({ value: depositAmount });

    expect(await rewardVault.totalDeposited()).to.equal(depositAmount);
    expect(await rewardVault.totalRewardsMinted()).to.equal(expectedRewards);
  });

  it("only allows the owner to withdraw ETH", async function () {
    const { rewardVault, user } = await networkHelpers.loadFixture(deployRewardSystemFixture);
    const depositAmount = ethers.parseEther("1");

    await rewardVault.connect(user).deposit({ value: depositAmount });

    await expect(rewardVault.connect(user).withdraw(depositAmount))
      .to.be.revertedWithCustomError(rewardVault, "OwnableUnauthorizedAccount")
      .withArgs(user.address);
  });

  it("reverts withdraw when the amount is 0", async function () {
    const { rewardVault } = await networkHelpers.loadFixture(deployRewardSystemFixture);

    await expect(rewardVault.withdraw(0n))
      .to.be.revertedWithCustomError(rewardVault, "RewardVaultInvalidAmount");
  });

  it("reverts withdraw when there are insufficient funds", async function () {
    const { rewardVault } = await networkHelpers.loadFixture(deployRewardSystemFixture);
    const withdrawAmount = ethers.parseEther("1");

    await expect(rewardVault.withdraw(withdrawAmount))
      .to.be.revertedWithCustomError(rewardVault, "RewardVaultInsufficientBalance")
      .withArgs(0n, withdrawAmount);
  });

  it("allows the owner to withdraw ETH correctly", async function () {
    const { rewardVault, owner, user } =
      await networkHelpers.loadFixture(deployRewardSystemFixture);
    const depositAmount = ethers.parseEther("1");
    const withdrawAmount = ethers.parseEther("0.5");

    await rewardVault.connect(user).deposit({ value: depositAmount });

    await expect(rewardVault.withdraw(withdrawAmount))
      .to.changeEtherBalances(ethers, [rewardVault, owner], [-withdrawAmount, withdrawAmount]);

    expect(await rewardVault.totalWithdrawn()).to.equal(withdrawAmount);
  });

  it("emits VaultUpdated, RewardsMinted, Deposited, and Withdrawn events", async function () {
    const { rewardToken, user } = await networkHelpers.loadFixture(deployTokenFixture);
    const rewardVault = await ethers.deployContract("RewardVault", [
      await rewardToken.getAddress(),
    ]);
    const vaultAddress = await rewardVault.getAddress();
    const depositAmount = ethers.parseEther("1");
    const rewardAmount = ethers.parseEther("100");

    await expect(rewardToken.setVault(vaultAddress))
      .to.emit(rewardToken, "VaultUpdated")
      .withArgs(ethers.ZeroAddress, vaultAddress);

    await expect(rewardVault.connect(user).deposit({ value: depositAmount }))
      .to.emit(rewardVault, "Deposited")
      .withArgs(user.address, depositAmount, rewardAmount)
      .and.to.emit(rewardToken, "RewardsMinted")
      .withArgs(user.address, rewardAmount);

    await expect(rewardVault.withdraw(depositAmount))
      .to.emit(rewardVault, "Withdrawn")
      .withArgs(await rewardVault.owner(), depositAmount);
  });
});
