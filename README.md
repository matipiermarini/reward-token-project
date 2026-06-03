# Sistema de Recompensas con Token

## Problema

El sistema busca incentivar a los usuarios a depositar ETH en un contrato inteligente mediante la entrega automática de tokens ERC20 como recompensa.

## Arquitectura

### RewardToken

Contrato ERC20 que representa las recompensas entregadas a los usuarios.

Solo el contrato RewardVault puede generar nuevos tokens.

### RewardVault

Contrato encargado de recibir ETH, calcular la recompensa correspondiente y solicitar al token que emita las recompensas.

También permite al owner retirar ETH acumulado.

## Interacción Cross-Contract

RewardVault.deposit()

↓

RewardToken.mintReward()

## Seguridad

* Ownable
* ReentrancyGuard
* Patrón CEI
* Custom Errors
* Eventos
* NatSpec
