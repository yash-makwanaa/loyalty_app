import { Chain, getContractConfig } from '@polymarket/clob-client';
import { ethers, MaxUint256 } from 'ethers';
import { ctfAbi, usdcAbi } from './abis';
import { POLYGON_RPC_URL } from '../utils';

function getWallet(privateKey: string): ethers.Wallet {
  const provider = new ethers.JsonRpcProvider(POLYGON_RPC_URL);
  let wallet = new ethers.Wallet(privateKey);
  wallet = wallet.connect(provider);
  return wallet;
}

export function getUsdcContract(wallet: ethers.Wallet): ethers.Contract {
  const chainId = 137;
  const contractConfig = getContractConfig(chainId);
  return new ethers.Contract(contractConfig.collateral, usdcAbi, wallet);
}

export function getCtfContract(wallet: ethers.Wallet): ethers.Contract {
  const chainId = 137;
  const contractConfig = getContractConfig(chainId);
  return new ethers.Contract(contractConfig.conditionalTokens, ctfAbi, wallet);
}

export async function approveAllowances(privateKey: string) {
  const wallet = getWallet(privateKey);
  const chainId = parseInt(`${Chain.POLYGON}`) as Chain;

  const contractConfig = getContractConfig(chainId);
  const usdc = getUsdcContract(wallet);
  const ctf = getCtfContract(wallet);

  const usdcAllowanceCtf = await usdc.allowance(wallet.address, ctf.target);
  const usdcAllowanceExchange = await usdc.allowance(wallet.address, contractConfig.exchange);
  const conditionalTokensAllowanceExchange = await ctf.isApprovedForAll(wallet.address, contractConfig.exchange);

  let txn;

  if (usdcAllowanceCtf <= 0) {
    txn = await usdc.approve(contractConfig.conditionalTokens, MaxUint256, {
      gasPrice: 100_000_000_000,
      gasLimit: 200_000,
    });
    console.log(`Setting USDC allowance for CTF: ${txn.hash}`);
  }

  if (usdcAllowanceExchange <= 0) {
    txn = await usdc.approve(contractConfig.exchange, MaxUint256, {
      gasPrice: 100_000_000_000,
      gasLimit: 200_000,
    });
    console.log(`Setting USDC allowance for Exchange: ${txn.hash}`);
  }

  if (!conditionalTokensAllowanceExchange) {
    txn = await ctf.setApprovalForAll(contractConfig.exchange, true, {
      gasPrice: 100_000_000_000,
      gasLimit: 200_000,
    });
    console.log(`Setting Conditional Tokens allowance for Exchange: ${txn.hash}`);
  }
  console.log('Allowances set');
}

export async function approveNegRiskAllowances(privateKey: string) {
  const wallet = getWallet(privateKey);
  const chainId = parseInt(`${Chain.POLYGON}`) as Chain;

  const contractConfig = getContractConfig(chainId);
  const usdc = getUsdcContract(wallet);
  const ctf = getCtfContract(wallet);

  const usdcAllowanceNegRiskAdapter = await usdc.allowance(wallet.address, contractConfig.negRiskAdapter);
  const usdcAllowanceNegRiskExchange = await usdc.allowance(wallet.address, contractConfig.negRiskExchange);

  const conditionalTokensAllowanceNegRiskExchange = await ctf.isApprovedForAll(
    wallet.address,
    contractConfig.negRiskExchange,
  );
  const conditionalTokensAllowanceNegRiskAdapter = await ctf.isApprovedForAll(
    wallet.address,
    contractConfig.negRiskAdapter,
  );

  let txn;

  // for splitting through the NegRiskAdapter
  if (usdcAllowanceNegRiskAdapter <= 0) {
    txn = await usdc.approve(contractConfig.negRiskAdapter, MaxUint256, {
      gasPrice: 100_000_000_000,
      gasLimit: 200_000,
    });
    console.log(`Setting USDC allowance for NegRiskAdapter: ${txn.hash}`);
  }
  if (usdcAllowanceNegRiskExchange <= 0) {
    txn = await usdc.approve(contractConfig.negRiskExchange, MaxUint256, {
      gasPrice: 100_000_000_000,
      gasLimit: 200_000,
    });
    console.log(`Setting USDC allowance for NegRiskExchange: ${txn.hash}`);
  }
  if (!conditionalTokensAllowanceNegRiskExchange) {
    txn = await ctf.setApprovalForAll(contractConfig.negRiskExchange, true, {
      gasPrice: 100_000_000_000,
      gasLimit: 200_000,
    });
    console.log(`Setting Conditional Tokens allowance for NegRiskExchange: ${txn.hash}`);
  }
  if (!conditionalTokensAllowanceNegRiskAdapter) {
    txn = await ctf.setApprovalForAll(contractConfig.negRiskAdapter, true, {
      gasPrice: 100_000_000_000,
      gasLimit: 200_000,
    });
    console.log(`Setting Conditional Tokens allowance for NegRiskAdapter: ${txn.hash}`);
  }
  console.log('NegRisk Allowances set');
}
