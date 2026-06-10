import { BrowserProvider, Contract } from "ethers";

type ProviderOrSigner = BrowserProvider | Awaited<ReturnType<BrowserProvider["getSigner"]>>;

export const REWARD_TOKEN_ADDRESS = "0x8E1c03DAC48B55A27704f0c6Bd8802C52803FD44";
export const REWARD_VAULT_ADDRESS = "0xc4c8B6C382821a15867F99A5b501B21C9c353Abb";

export const SEPOLIA_CHAIN_ID = 11155111n;
export const SEPOLIA_CHAIN_ID_HEX = "0xaa36a7";
export const SEPOLIA_EXPLORER_URL = "https://sepolia.etherscan.io";

export const REWARD_VAULT_ABI = [
  "function deposit() external payable",
  "function totalDeposited() external view returns (uint256)",
  "function totalRewardsMinted() external view returns (uint256)",
  "function totalWithdrawn() external view returns (uint256)",
  "function TOKENS_PER_ETH() external view returns (uint256)",
  "event Deposited(address indexed account, uint256 ethAmount, uint256 rewardAmount)",
] as const;

export const REWARD_TOKEN_ABI = [
  "function name() external view returns (string)",
  "function symbol() external view returns (string)",
  "function balanceOf(address account) external view returns (uint256)",
  "function vault() external view returns (address)",
] as const;

export function hasMetaMask() {
  return typeof window !== "undefined" && window.ethereum !== undefined;
}

export function getProvider() {
  if (!window.ethereum) {
    throw new Error("MetaMask no esta instalado.");
  }

  return new BrowserProvider(window.ethereum);
}

export function getVaultContract(providerOrSigner: ProviderOrSigner) {
  return new Contract(REWARD_VAULT_ADDRESS, REWARD_VAULT_ABI, providerOrSigner);
}

export function getTokenContract(providerOrSigner: ProviderOrSigner) {
  return new Contract(REWARD_TOKEN_ADDRESS, REWARD_TOKEN_ABI, providerOrSigner);
}

export async function switchToSepolia() {
  if (!window.ethereum) {
    throw new Error("MetaMask no esta instalado.");
  }

  try {
    await window.ethereum.request({
      method: "wallet_switchEthereumChain",
      params: [{ chainId: SEPOLIA_CHAIN_ID_HEX }],
    });
  } catch (error) {
    const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;

    if (code !== 4902) {
      throw error;
    }

    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [
        {
          chainId: SEPOLIA_CHAIN_ID_HEX,
          chainName: "Sepolia",
          nativeCurrency: {
            name: "Sepolia Ether",
            symbol: "ETH",
            decimals: 18,
          },
          rpcUrls: ["https://rpc.sepolia.org"],
          blockExplorerUrls: [SEPOLIA_EXPLORER_URL],
        },
      ],
    });
  }
}
