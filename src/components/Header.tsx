import { motion } from "framer-motion";
import { WalletButton } from "./WalletButton";

type HeaderProps = {
  account: string | null;
  isSepolia: boolean;
  isConnecting: boolean;
  onConnect: () => void;
  onSwitchNetwork: () => void;
};

export function Header(props: HeaderProps) {
  return (
    <header className="relative z-10 flex flex-col gap-8 px-5 py-6 sm:px-8 lg:px-12">
      <nav className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-white/10 ring-1 ring-white/15">
            <span className="text-sm font-black text-cyan-200">RWT</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-white">Reward Token Project</p>
            <p className="text-xs text-slate-400">Sepolia dashboard</p>
          </div>
        </div>
        <WalletButton {...props} />
      </nav>

      <motion.section
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.7, ease: "easeOut" }}
        className="grid gap-8 py-10 lg:grid-cols-[1.15fr_0.85fr] lg:items-end"
      >
        <div className="max-w-4xl">
          <div className="mb-5 inline-flex rounded-full border border-cyan-300/20 bg-cyan-300/10 px-4 py-2 text-sm font-medium text-cyan-100">
            Contratos verificados en Sepolia
          </div>
          <h1 className="text-5xl font-black tracking-normal text-white sm:text-6xl lg:text-7xl">
            Reward Token Project
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-300 sm:text-xl">
            Deposita SepoliaETH y recibi RWT automaticamente.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, duration: 0.6 }}
          className="glass rounded-3xl p-5"
        >
          <p className="text-sm font-semibold text-slate-300">Ratio de recompensa</p>
          <div className="mt-4 flex items-end gap-3">
            <span className="text-5xl font-black text-cyan-200">100</span>
            <span className="pb-2 text-lg font-semibold text-white">RWT / ETH</span>
          </div>
          <p className="mt-4 text-sm leading-6 text-slate-400">
            El vault calcula la recompensa y el token solo mintea cuando lo llama el contrato autorizado.
          </p>
        </motion.div>
      </motion.section>
    </header>
  );
}
