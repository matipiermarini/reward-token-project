import { network } from "hardhat";

const CONFIRMATIONS = 1;

const { ethers } = await network.create();

const [owner] = await ethers.getSigners();

const rewardToken = await ethers.deployContract("RewardToken");
const rewardTokenDeployTx = rewardToken.deploymentTransaction();

if (rewardTokenDeployTx === null) {
  throw new Error("RewardToken deployment transaction not found");
}

await rewardTokenDeployTx.wait(CONFIRMATIONS);
await rewardToken.waitForDeployment();

const rewardTokenAddress = await rewardToken.getAddress();

const rewardVault = await ethers.deployContract("RewardVault", [rewardTokenAddress]);
const rewardVaultDeployTx = rewardVault.deploymentTransaction();

if (rewardVaultDeployTx === null) {
  throw new Error("RewardVault deployment transaction not found");
}

await rewardVaultDeployTx.wait(CONFIRMATIONS);
await rewardVault.waitForDeployment();

const rewardVaultAddress = await rewardVault.getAddress();

const setVaultTx = await rewardToken.setVault(rewardVaultAddress);
await setVaultTx.wait(CONFIRMATIONS);

console.log("RewardToken address:", rewardTokenAddress);
console.log("RewardVault address:", rewardVaultAddress);
console.log("Owner:", owner.address);
console.log("RewardToken deploy tx hash:", rewardTokenDeployTx.hash);
console.log("RewardVault deploy tx hash:", rewardVaultDeployTx.hash);
console.log("setVault tx hash:", setVaultTx.hash);
