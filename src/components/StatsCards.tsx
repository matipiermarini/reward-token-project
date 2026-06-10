import { motion } from "framer-motion";
import { formatCryptoAmount } from "../lib/format";

export type VaultStats = {
  totalDeposited?: bigint;
  totalRewardsMinted?: bigint;
  totalWithdrawn?: bigint;
  userRwtBalance?: bigint;
  userEthBalance?: bigint;
};

type StatsCardsProps = {
  stats: VaultStats;
  isLoading: boolean;
  account: string | null;
};

const cards = [
  {
    key: "totalDeposited",
    label: "Total depositado",
    suffix: "ETH",
    accent: "from-cyan-300 to-blue-400",
  },
  {
    key: "totalRewardsMinted",
    label: "RWT minteados",
    suffix: "RWT",
    accent: "from-violet-300 to-fuchsia-400",
  },
  {
    key: "totalWithdrawn",
    label: "Retirado por owner",
    suffix: "ETH",
    accent: "from-emerald-300 to-teal-400",
  },
  {
    key: "userRwtBalance",
    label: "Tu balance RWT",
    suffix: "RWT",
    accent: "from-sky-300 to-cyan-400",
  },
  {
    key: "userEthBalance",
    label: "Tu SepoliaETH",
    suffix: "ETH",
    accent: "from-indigo-300 to-blue-400",
  },
] as const;

export function StatsCards({ stats, isLoading, account }: StatsCardsProps) {
  return (
    <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
      {cards.map((card, index) => {
        const value = stats[card.key];
        const needsWallet = card.key === "userRwtBalance" || card.key === "userEthBalance";
        const label = !account && needsWallet ? "Conecta wallet" : `${formatCryptoAmount(value)} ${card.suffix}`;

        return (
          <motion.article
            key={card.key}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.08 * index, duration: 0.45 }}
            className="glass rounded-2xl p-5"
          >
            <div className={`h-1.5 w-16 rounded-full bg-gradient-to-r ${card.accent}`} />
            <p className="mt-5 text-sm font-medium text-slate-400">{card.label}</p>
            <p className="mt-3 min-h-9 text-2xl font-black text-white">
              {isLoading ? "Cargando..." : label}
            </p>
          </motion.article>
        );
      })}
    </section>
  );
}
