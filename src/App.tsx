import { motion } from "framer-motion";
import { parseEther } from "ethers";
import { useCallback, useEffect, useMemo, useState } from "react";
import { DepositCard } from "./components/DepositCard";
import { FlowSection } from "./components/FlowSection";
import { Header } from "./components/Header";
import { StatsCards, type VaultStats } from "./components/StatsCards";
import {
  getProvider,
  getTokenContract,
  getVaultContract,
  hasMetaMask,
  REWARD_TOKEN_ADDRESS,
  REWARD_VAULT_ADDRESS,
  SEPOLIA_CHAIN_ID,
  SEPOLIA_EXPLORER_URL,
  switchToSepolia,
} from "./lib/contracts";
import { isPositiveEthAmount, parseWalletError, shortAddress } from "./lib/format";

type Notice = {
  type: "success" | "error" | "info";
  message: string;
};

type EthereumEvents = {
  on?: (event: "accountsChanged" | "chainChanged", handler: (...args: unknown[]) => void) => void;
  removeListener?: (
    event: "accountsChanged" | "chainChanged",
    handler: (...args: unknown[]) => void,
  ) => void;
};

function App() {
  const [account, setAccount] = useState<string | null>(null);
  const [isSepolia, setIsSepolia] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isLoadingStats, setIsLoadingStats] = useState(false);
  const [isDepositing, setIsDepositing] = useState(false);
  const [amount, setAmount] = useState("0.001");
  const [stats, setStats] = useState<VaultStats>({});
  const [notice, setNotice] = useState<Notice | null>(null);
  const [depositStatus, setDepositStatus] = useState("");
  const [txHash, setTxHash] = useState<string | null>(null);

  const usefulLinks = useMemo(
    () => [
      {
        label: "Ver RewardVault en Etherscan",
        href: `${SEPOLIA_EXPLORER_URL}/address/${REWARD_VAULT_ADDRESS}`,
      },
      {
        label: "Ver RewardToken en Etherscan",
        href: `${SEPOLIA_EXPLORER_URL}/address/${REWARD_TOKEN_ADDRESS}`,
      },
      {
        label: "Ver mis transacciones",
        href: account ? `${SEPOLIA_EXPLORER_URL}/address/${account}` : "",
        disabled: !account,
      },
    ],
    [account],
  );

  const refreshStats = useCallback(
    async (walletAddress = account) => {
      if (!walletAddress || !hasMetaMask()) {
        return;
      }

      const provider = getProvider();
      const network = await provider.getNetwork();

      setIsSepolia(network.chainId === SEPOLIA_CHAIN_ID);

      if (network.chainId !== SEPOLIA_CHAIN_ID) {
        setNotice({
          type: "error",
          message: "Estas conectado a otra red. Cambia a Sepolia para leer datos reales del vault.",
        });
        return;
      }

      setIsLoadingStats(true);

      try {
        const vault = getVaultContract(provider);
        const token = getTokenContract(provider);

        const [
          totalDeposited,
          totalRewardsMinted,
          totalWithdrawn,
          userRwtBalance,
          userEthBalance,
        ] = await Promise.all([
          vault.totalDeposited(),
          vault.totalRewardsMinted(),
          vault.totalWithdrawn(),
          token.balanceOf(walletAddress),
          provider.getBalance(walletAddress),
        ]);

        setStats({
          totalDeposited,
          totalRewardsMinted,
          totalWithdrawn,
          userRwtBalance,
          userEthBalance,
        });
      } catch (error) {
        setNotice({ type: "error", message: parseWalletError(error) });
      } finally {
        setIsLoadingStats(false);
      }
    },
    [account],
  );

  const connectWallet = useCallback(async () => {
    if (!hasMetaMask()) {
      setNotice({
        type: "error",
        message: "MetaMask no esta instalado. Instala la extension para usar la demo.",
      });
      return;
    }

    setIsConnecting(true);
    setNotice(null);

    try {
      const provider = getProvider();
      await provider.send("eth_requestAccounts", []);
      const signer = await provider.getSigner();
      const address = await signer.getAddress();
      const network = await provider.getNetwork();

      setAccount(address);
      setIsSepolia(network.chainId === SEPOLIA_CHAIN_ID);

      if (network.chainId !== SEPOLIA_CHAIN_ID) {
        setNotice({
          type: "error",
          message: "Tu wallet no esta en Sepolia. Usa el boton para cambiar de red.",
        });
        return;
      }

      setNotice({
        type: "success",
        message: `Wallet conectada: ${shortAddress(address)}`,
      });
      await refreshStats(address);
    } catch (error) {
      setNotice({ type: "error", message: parseWalletError(error) });
    } finally {
      setIsConnecting(false);
    }
  }, [refreshStats]);

  const handleSwitchNetwork = useCallback(async () => {
    try {
      await switchToSepolia();
      setNotice({ type: "success", message: "Red Sepolia configurada correctamente." });
      await refreshStats();
    } catch (error) {
      setNotice({ type: "error", message: parseWalletError(error) });
    }
  }, [refreshStats]);

  const handleDeposit = useCallback(async () => {
    if (!account) {
      setNotice({ type: "error", message: "Primero conecta MetaMask." });
      return;
    }

    if (!isSepolia) {
      setNotice({ type: "error", message: "Cambia a Sepolia antes de depositar." });
      return;
    }

    if (!isPositiveEthAmount(amount)) {
      setNotice({ type: "error", message: "Ingresa un monto mayor a 0." });
      return;
    }

    setIsDepositing(true);
    setTxHash(null);
    setNotice(null);
    setDepositStatus("Esperando confirmacion en MetaMask...");

    try {
      const provider = getProvider();
      const signer = await provider.getSigner();
      const vault = getVaultContract(signer);
      const value = parseEther(amount);

      const tx = await vault.deposit({ value });
      setTxHash(tx.hash);
      setDepositStatus("Transaccion enviada. Confirmando en Sepolia...");

      await tx.wait(1);

      setDepositStatus("Deposito confirmado. Tus RWT ya deberian estar en tu wallet.");
      setNotice({
        type: "success",
        message: "Deposito confirmado y estadisticas actualizadas.",
      });
      await refreshStats(account);
    } catch (error) {
      setDepositStatus("");
      setNotice({ type: "error", message: parseWalletError(error) });
    } finally {
      setIsDepositing(false);
    }
  }, [account, amount, isSepolia, refreshStats]);

  useEffect(() => {
    if (!window.ethereum) {
      return;
    }

    const ethereum = window.ethereum as typeof window.ethereum & EthereumEvents;

    const handleAccountsChanged = (...args: unknown[]) => {
      const accounts = Array.isArray(args[0]) ? args[0] : [];
      const nextAccount = typeof accounts[0] === "string" ? accounts[0] : null;
      setAccount(nextAccount);
      setStats({});
      if (nextAccount) {
        void refreshStats(nextAccount);
      }
    };

    const handleChainChanged = () => {
      void refreshStats();
    };

    ethereum.on?.("accountsChanged", handleAccountsChanged);
    ethereum.on?.("chainChanged", handleChainChanged);

    return () => {
      ethereum.removeListener?.("accountsChanged", handleAccountsChanged);
      ethereum.removeListener?.("chainChanged", handleChainChanged);
    };
  }, [refreshStats]);

  return (
    <main className="relative min-h-screen overflow-hidden">
      <div className="soft-grid pointer-events-none absolute inset-0" />

      <Header
        account={account}
        isSepolia={isSepolia}
        isConnecting={isConnecting}
        onConnect={connectWallet}
        onSwitchNetwork={handleSwitchNetwork}
      />

      <div className="relative z-10 mx-auto flex max-w-7xl flex-col gap-6 px-5 pb-14 sm:px-8 lg:px-12">
        {notice && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-2xl border p-4 text-sm font-medium ${
              notice.type === "error"
                ? "border-rose-300/30 bg-rose-400/10 text-rose-100"
                : notice.type === "success"
                  ? "border-emerald-300/30 bg-emerald-400/10 text-emerald-100"
                  : "border-cyan-300/30 bg-cyan-400/10 text-cyan-100"
            }`}
          >
            {notice.message}
          </motion.div>
        )}

        <StatsCards stats={stats} isLoading={isLoadingStats} account={account} />

        <section className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <DepositCard
            amount={amount}
            account={account}
            isSepolia={isSepolia}
            isDepositing={isDepositing}
            status={depositStatus}
            txHash={txHash}
            onAmountChange={setAmount}
            onDeposit={handleDeposit}
          />

          <motion.aside
            initial={{ opacity: 0, y: 22 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.55 }}
            className="glass rounded-3xl p-5 sm:p-6"
          >
            <h2 className="text-2xl font-black text-white">Links utiles</h2>
            <p className="mt-2 text-sm leading-6 text-slate-400">
              Accede rapido a los contratos y al historial de tu wallet en Sepolia.
            </p>

            <div className="mt-6 grid gap-3">
              {usefulLinks.map((link) =>
                link.disabled ? (
                  <button
                    key={link.label}
                    disabled
                    className="rounded-2xl border border-white/10 bg-white/5 px-4 py-4 text-left text-sm font-semibold text-slate-500"
                  >
                    {link.label}
                  </button>
                ) : (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noreferrer"
                    className="rounded-2xl border border-white/10 bg-white/[0.08] px-4 py-4 text-sm font-semibold text-slate-100 transition hover:border-cyan-300/40 hover:bg-cyan-300/10"
                  >
                    {link.label}
                  </a>
                ),
              )}
            </div>

            <div className="mt-6 rounded-2xl border border-white/10 bg-slate-950/50 p-4">
              <p className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-500">
                Contratos
              </p>
              <p className="mt-3 break-all text-sm text-slate-300">RewardVault: {REWARD_VAULT_ADDRESS}</p>
              <p className="mt-2 break-all text-sm text-slate-300">RewardToken: {REWARD_TOKEN_ADDRESS}</p>
            </div>
          </motion.aside>
        </section>

        <FlowSection />
      </div>
    </main>
  );
}

export default App;
