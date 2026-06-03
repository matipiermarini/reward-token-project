# Reward Token Project

Sistema de recompensas on-chain construido con Hardhat 3, Solidity `^0.8.28`, Ethers y OpenZeppelin. El proyecto implementa un token ERC20 de recompensas y un vault que recibe ETH y mintea tokens al usuario que deposita.

## Problema Que Resuelve

El proyecto resuelve un caso simple de incentivos: permitir que usuarios depositen ETH en un contrato inteligente y reciban automaticamente tokens ERC20 como recompensa. La logica queda separada en dos contratos:

- `RewardToken`: representa el activo ERC20 que reciben los usuarios.
- `RewardVault`: recibe ETH, calcula recompensas y solicita el minteo al token.

Esta separacion permite limitar la capacidad de mintear tokens a un unico contrato autorizado.

## Arquitectura

```text
Usuario
  |
  | deposit() + ETH
  v
RewardVault
  |
  | mintReward(user, rewardAmount)
  v
RewardToken
```

El flujo principal es:

1. El usuario llama `RewardVault.deposit()` enviando ETH.
2. `RewardVault` valida el deposito y actualiza su contabilidad interna.
3. `RewardVault` llama `RewardToken.mintReward(...)`.
4. `RewardToken` verifica que el caller sea el vault autorizado.
5. El usuario recibe `100 RWT` por cada `1 ETH` depositado.

## RewardToken

`RewardToken.sol` implementa un ERC20 de OpenZeppelin.

- Nombre: `Reward Token`
- Simbolo: `RWT`
- Decimales: 18, heredados de `ERC20`
- Owner inicial: deployer
- Minteo: restringido al vault autorizado
- Funcion de configuracion: `setVault(address newVault)`
- Funcion de minteo: `mintReward(address to, uint256 amount)`

La direccion del vault solo puede configurarse una vez. Si se intenta llamar `setVault` una segunda vez, el contrato revierte con `RewardTokenVaultAlreadySet()`.

## RewardVault

`RewardVault.sol` es el contrato que recibe ETH y entrega recompensas.

- Recibe ETH mediante `deposit()`.
- Calcula `100 RWT` por cada `1 ETH`.
- Llama a `RewardToken.mintReward(...)`.
- Mantiene `totalDeposited`.
- Mantiene `totalWithdrawn`.
- Mantiene `totalRewardsMinted`.
- Permite al owner retirar ETH mediante `withdraw(uint256 amount)`.
- Rechaza transferencias directas de ETH mediante `receive()`.

## Interaccion Cross-Contract

La interaccion entre contratos ocurre cuando un usuario deposita ETH:

```solidity
rewardToken.mintReward(msg.sender, rewardAmount);
```

`RewardVault` no mintea tokens por si mismo. En cambio, delega el minteo a `RewardToken`. `RewardToken` valida que `msg.sender` sea exactamente el vault configurado, protegiendo el supply contra minteos no autorizados.

## Seguridad Implementada

### CEI

El proyecto sigue el patron Checks-Effects-Interactions:

- Checks: validaciones de monto, balance disponible y direcciones.
- Effects: actualizacion de variables de estado como `totalDeposited`, `totalRewardsMinted` y `totalWithdrawn`.
- Interactions: llamadas externas a `RewardToken` o transferencias de ETH.

En `deposit()`, el vault actualiza la contabilidad antes de llamar a `mintReward`. En `withdraw()`, actualiza `totalWithdrawn` antes de transferir ETH al owner.

### ReentrancyGuard

`RewardVault` hereda de `ReentrancyGuard` y usa `nonReentrant` en:

- `deposit()`
- `withdraw(uint256 amount)`

Esto reduce el riesgo de reentrancy en funciones que reciben ETH, mintean tokens o transfieren ETH.

### Ownable

Ambos contratos usan `Ownable` de OpenZeppelin:

- En `RewardToken`, solo el owner puede configurar el vault.
- En `RewardVault`, solo el owner puede retirar ETH.

### Custom Errors

Los contratos usan custom errors para revertir de forma mas eficiente y clara.

Ejemplos:

- `RewardTokenInvalidAddress()`
- `RewardTokenUnauthorizedMinter(address caller)`
- `RewardTokenInvalidAmount()`
- `RewardTokenVaultAlreadySet()`
- `RewardVaultInvalidAddress()`
- `RewardVaultInvalidAmount()`
- `RewardVaultInsufficientBalance(uint256 available, uint256 requested)`
- `RewardVaultWithdrawFailed()`
- `RewardVaultDirectEthTransfer()`

### NatSpec

Los contratos incluyen documentacion NatSpec en contratos, eventos, errores, constructor y funciones publicas o externas. Esto facilita auditoria, mantenimiento y generacion de documentacion tecnica.

### Eventos

El sistema emite eventos para operaciones relevantes:

- `VaultUpdated(address indexed previousVault, address indexed newVault)`
- `RewardsMinted(address indexed to, uint256 amount)`
- `Deposited(address indexed account, uint256 ethAmount, uint256 rewardAmount)`
- `Withdrawn(address indexed owner, uint256 amount)`

## Instalacion

Instalar dependencias con pnpm:

```bash
pnpm install
```

Compilar contratos:

```bash
pnpm hardhat compile
```

## Tests

Ejecutar la suite completa:

```bash
pnpm hardhat test
```

### Tests Implementados

| # | Caso de prueba | Cobertura |
|---|---|---|
| 1 | RewardToken tiene nombre `Reward Token` | Metadata ERC20 |
| 2 | RewardToken tiene simbolo `RWT` | Metadata ERC20 |
| 3 | El owner puede ejecutar `setVault()` | Control de owner |
| 4 | `setVault` revierte con address zero | Custom error de address invalida |
| 5 | `setVault` revierte si se configura dos veces | Vault inmutable despues de configurarse |
| 6 | Solo el vault autorizado puede llamar `mintReward()` | Restriccion de minteo |
| 7 | Un usuario no puede depositar `0 ETH` | Validacion de deposito |
| 8 | Un usuario deposita ETH y recibe tokens | Flujo principal de recompensas |
| 9 | Depositar actualiza `totalDeposited` y `totalRewardsMinted` | Contabilidad interna |
| 10 | Solo el owner puede retirar ETH | Control de acceso |
| 11 | `withdraw` revierte si el monto es 0 | Validacion de retiro |
| 12 | `withdraw` revierte si no hay fondos suficientes | Proteccion de balance |
| 13 | El owner puede retirar ETH correctamente | Flujo de retiro |
| 14 | Se emiten `VaultUpdated`, `RewardsMinted`, `Deposited` y `Withdrawn` | Eventos del sistema |

## Deploy Local

Ejecutar el script de deploy en la red local simulada por Hardhat:

```bash
pnpm hardhat run scripts/deploy.ts
```

El script:

1. Deploya `RewardToken`.
2. Deploya `RewardVault` usando la direccion de `RewardToken`.
3. Ejecuta `rewardToken.setVault(rewardVaultAddress)`.
4. Imprime direcciones, owner y hashes de transaccion.

## Deploy En Sepolia

Crear un archivo `.env` basado en `.env.example`:

```bash
SEPOLIA_RPC_URL=
PRIVATE_KEY=
ETHERSCAN_API_KEY=
```

Ejecutar deploy en Sepolia:

```bash
pnpm hardhat run scripts/deploy.ts --network sepolia
```

## Verificacion En Etherscan

Verificar `RewardToken`:

```bash
pnpm hardhat verify --network sepolia REWARD_TOKEN_ADDRESS
```

Verificar `RewardVault` pasando la direccion de `RewardToken` como argumento del constructor:

```bash
pnpm hardhat verify --network sepolia REWARD_VAULT_ADDRESS REWARD_TOKEN_ADDRESS
```

## Direcciones Sepolia

Seccion preparada para completar despues del deploy real.

| Contrato | Direccion Sepolia | URL Etherscan |
|---|---|---|
| RewardToken | 0x8E1c03DAC48B55A27704f0c6Bd8802C52803FD44 | https://sepolia.etherscan.io/address/0x8E1c03DAC48B55A27704f0c6Bd8802C52803FD44#code |
| RewardVault | 0xc4c8B6C382821a15867F99A5b501B21C9c353Abb | https://sepolia.etherscan.io/address/0xc4c8B6C382821a15867F99A5b501B21C9c353Abb#code |

## Comandos Utiles

```bash
pnpm hardhat compile
pnpm hardhat test
pnpm hardhat run scripts/deploy.ts
pnpm hardhat run scripts/deploy.ts --network sepolia
```
