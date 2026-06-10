import { formatEther, parseEther } from "ethers";

export function shortAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

export function formatCryptoAmount(value?: bigint, decimals = 4) {
  if (value === undefined) {
    return "--";
  }

  const formatted = formatEther(value);
  const [whole, fraction = ""] = formatted.split(".");
  const trimmedFraction = fraction.slice(0, decimals).replace(/0+$/, "");

  return trimmedFraction.length > 0 ? `${whole}.${trimmedFraction}` : whole;
}

export function isPositiveEthAmount(value: string) {
  try {
    return parseEther(value || "0") > 0n;
  } catch {
    return false;
  }
}

export function previewReward(value: string) {
  try {
    const amount = parseEther(value || "0");
    return formatCryptoAmount(amount * 100n, 6);
  } catch {
    return "0";
  }
}

export function parseWalletError(error: unknown) {
  const message =
    typeof error === "object" && error !== null && "message" in error
      ? String(error.message)
      : "";
  const code = typeof error === "object" && error !== null && "code" in error ? error.code : undefined;

  if (code === 4001 || message.toLowerCase().includes("user rejected")) {
    return "Cancelaste la firma en MetaMask. No se envio ninguna transaccion.";
  }

  if (message.toLowerCase().includes("insufficient funds")) {
    return "Fondos insuficientes para cubrir el deposito y el gas.";
  }

  if (message.toLowerCase().includes("network") || message.toLowerCase().includes("chain")) {
    return "La red no coincide o el RPC no respondio correctamente. Verifica que estes en Sepolia.";
  }

  if (message.toLowerCase().includes("execution reverted")) {
    return "La transaccion fue revertida por el contrato. Revisa el monto y vuelve a intentar.";
  }

  return "Ocurrio un error inesperado al interactuar con MetaMask o Sepolia.";
}
