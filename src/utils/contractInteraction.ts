import { erc20Abi } from 'src/config/abi';
import  {createPublicClient, http,parseEther,createWalletClient } from 'viem'  

export const client = (network) =>{
const client = createPublicClient({
         chain: network.network, 
         transport: http(network.rpc), 
     }); 
  return client
}

export const readcontract = async (network,token,funcName,args) =>{
const client = createPublicClient({
         chain: network.network, 
         transport: http(network.rpc), 
     });
const result = await client.readContract({
      address: token,
      abi: erc20Abi,
      functionName: funcName,
      args: args,
    }) 
  return result 
}

export const sendeth = async (network,account,toaddress,amount) =>{
const client = createWalletClient({
      account,
      chain: network.network,
      transport: http(network.rpc), // or other RPC
    });
const result = await client.sendTransaction({
        account,
        to: toaddress,
        value: parseEther(amount), // 0.01 ETH
        gas: BigInt(21000),
        chain: network.network,
        // gasPrice: currentGasPrice,
      });
  return result 
}

export const senderc20 = async (network,token,erc20Abi,account,toaddress,_amount) =>{
const client = createWalletClient({
      account,
      chain: network.network,
      transport: http(network.rpc), // or other RPC
    });
const result = await client.writeContract({
        account,
        address: token,
        abi: erc20Abi,
        functionName: "transfer",
        args: [toaddress, _amount],
        chain: network.network
      });
  return result 
}

