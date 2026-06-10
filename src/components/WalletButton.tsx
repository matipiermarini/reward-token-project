import { motion } from "framer-motion";
import { shortAddress } from "../lib/format";

type WalletButtonProps = {
  account: string | null;
  isSepolia: boolean;
  isConnecting: boolean;
  onConnect: () => void;
  onSwitchNetwork: () => void;
};

export function WalletButton({
  account,
  isSepolia,
  isConnecting,
  onConnect,
  onSwitchNetwork,
}: WalletButtonProps) {
  if (!account) {
    return (
      <motion.button
        whileHover={{ y: -2 }}
        whileTap={{ scale: 0.98 }}
        onClick={onConnect}
        disabled={isConnecting}
        className="rounded-full bg-cyan-300 px-5 py-3 text-sm font-semibold text-slate-950 shadow-lg shadow-cyan-500/20 transition hover:bg-cyan-200 disabled:opacity-60"
      >
        {isConnecting ? "Conectando..." : "Conectar MetaMask"}
      </motion.button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {!isSepolia && (
        <button
          onClick={onSwitchNetwork}
          className="rounded-full border border-amber-300/50 bg-amber-300/10 px-4 py-2 text-sm font-semibold text-amber-100 transition hover:bg-amber-300/20"
        >
          Cambiar a Sepolia
        </button>
      )}
      <div className="rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-medium text-slate-100">
        {shortAddress(account)}
      </div>
    </div>
  );
}
