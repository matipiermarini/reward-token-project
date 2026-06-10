import { motion } from "framer-motion";
import { isPositiveEthAmount, previewReward } from "../lib/format";

type DepositCardProps = {
  amount: string;
  account: string | null;
  isSepolia: boolean;
  isDepositing: boolean;
  status: string;
  txHash: string | null;
  onAmountChange: (value: string) => void;
  onDeposit: () => void;
};

export function DepositCard({
  amount,
  account,
  isSepolia,
  isDepositing,
  status,
  txHash,
  onAmountChange,
  onDeposit,
}: DepositCardProps) {
  const canDeposit = Boolean(account) && isSepolia && isPositiveEthAmount(amount) && !isDepositing;

  return (
    <motion.section
      initial={{ opacity: 0, y: 22 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55 }}
      className="glass rounded-3xl p-5 sm:p-6"
    >
      <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 className="text-2xl font-black text-white">Depositar SepoliaETH</h2>
          <p className="mt-2 text-sm leading-6 text-slate-400">
            Envia ETH de prueba al vault y recibi RWT en la misma transaccion.
          </p>
        </div>
        <div className="rounded-full bg-white/10 px-4 py-2 text-sm font-semibold text-cyan-100">
          1 ETH = 100 RWT
        </div>
      </div>

      <label className="mt-6 block text-sm font-semibold text-slate-300" htmlFor="deposit-amount">
        Monto a depositar
      </label>
      <div className="mt-3 flex rounded-2xl border border-white/12 bg-slate-950/60 p-2 focus-within:border-cyan-300/50">
        <input
          id="deposit-amount"
          inputMode="decimal"
          value={amount}
          onChange={(event) => onAmountChange(event.target.value)}
          placeholder="0.001"
          className="min-w-0 flex-1 bg-transparent px-3 py-3 text-xl font-bold text-white outline-none placeholder:text-slate-600"
        />
        <span className="grid place-items-center rounded-xl bg-white/10 px-4 text-sm font-bold text-slate-200">
          ETH
        </span>
      </div>

      <div className="mt-4 rounded-2xl border border-cyan-300/15 bg-cyan-300/10 p-4">
        <p className="text-sm text-slate-300">Recibiras aproximadamente:</p>
        <p className="mt-1 text-3xl font-black text-cyan-100">{previewReward(amount)} RWT</p>
      </div>

      <button
        onClick={onDeposit}
        disabled={!canDeposit}
        className="mt-5 w-full rounded-2xl bg-gradient-to-r from-cyan-300 via-sky-300 to-violet-300 px-5 py-4 text-base font-black text-slate-950 shadow-xl shadow-cyan-500/20 transition hover:brightness-110 disabled:opacity-45"
      >
        {isDepositing ? "Procesando deposito..." : "Depositar y recibir RWT"}
      </button>

      {status && (
        <div className="mt-4 rounded-2xl border border-white/12 bg-white/[0.08] p-4 text-sm leading-6 text-slate-200">
          {status}
        </div>
      )}

      {txHash && (
        <a
          href={`https://sepolia.etherscan.io/tx/${txHash}`}
          target="_blank"
          rel="noreferrer"
          className="mt-3 inline-flex text-sm font-semibold text-cyan-200 transition hover:text-cyan-100"
        >
          Ver transaccion en Etherscan
        </a>
      )}
    </motion.section>
  );
}
