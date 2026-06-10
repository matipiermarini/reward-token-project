import { motion } from "framer-motion";

const steps = [
  {
    title: "Usuario",
    text: "Conecta MetaMask y envia SepoliaETH.",
  },
  {
    title: "RewardVault",
    text: "Recibe ETH y calcula la recompensa.",
  },
  {
    title: "RewardToken",
    text: "El vault llama al token autorizado.",
  },
  {
    title: "RWT en wallet",
    text: "RewardToken mintea RWT al usuario.",
  },
];

export function FlowSection() {
  return (
    <section className="py-10">
      <div className="mb-6">
        <h2 className="text-3xl font-black text-white">Flujo del sistema</h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-400">
          Una demo simple para mostrar como el vault coordina el deposito y el token mantiene el control del minteo.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-4">
        {steps.map((step, index) => (
          <motion.article
            key={step.title}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ delay: index * 0.08, duration: 0.45 }}
            className="glass relative rounded-2xl p-5"
          >
            <div className="mb-5 grid h-10 w-10 place-items-center rounded-xl bg-cyan-300/15 text-sm font-black text-cyan-100">
              {index + 1}
            </div>
            <h3 className="text-lg font-black text-white">{step.title}</h3>
            <p className="mt-2 text-sm leading-6 text-slate-400">{step.text}</p>
          </motion.article>
        ))}
      </div>
    </section>
  );
}
