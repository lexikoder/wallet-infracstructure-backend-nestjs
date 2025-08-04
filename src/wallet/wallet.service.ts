import { HttpException, Injectable } from '@nestjs/common';
import {
  createWalletDto,
  getAllAddressDto,
  getBalanceDto,
  getDefaultAddressDto,
  transferDefaultDto,
} from './dto/Dto.dto';
import { generateMnemonic, mnemonicToAccount, privateKeyToAccount } from 'viem/accounts';
import { wordlist } from '@scure/bip39/wordlists/english';
import { PrismaService } from 'src/prisma/prisma.service';
import { Network } from 'generated/prisma';
import { networks } from 'src/config/network';
import { client, readcontract, senderc20, sendeth } from 'src/utils/contractInteraction';
import { bytesToHex, createWalletClient, erc20Abi, http, parseUnits } from 'viem';
@Injectable()
export class WalletService {
  constructor(private readonly prismaService: PrismaService) {}

  async createwallet(createwalletdto: createWalletDto) {
    const { network } = createwalletdto;

    const mnemonic = generateMnemonic(wordlist);
    // const account = mnemonicToAccount(mnemonic);
    let account: any;
    const addresses: string[] = [];

    for (let i = 0; i < 10; i++) {
      account = mnemonicToAccount(mnemonic, {
        path: `m/44'/60'/0'/0/${i}`, // N = i
      });
      addresses.push(account.address);
    }

    // const privatekey = bytesToHex(account.getHdKey().privateKey);
    const createdwallet = await this.prismaService.prisma.wallet.create({
      data: {
        addresses: addresses,
        network: network,
      },
    });

    if (createdwallet) {
      const data = {
        walletId: createdwallet.id,
        walletAddress: createdwallet.addresses[0],
        network: createdwallet.network,
        mnemonic: mnemonic,
      };
      return data;
    }
  }

  async getDefaultAddress(getdefaultaddressdto: getDefaultAddressDto) {
    const { walletId } = getdefaultaddressdto;
    const _id = +walletId;
    console.log(_id)
    const getWalletDatabyid = await this.prismaService.prisma.wallet.findUnique(
      {
        where: { id: _id },
      },
    );
    if (!getWalletDatabyid) {
      throw new HttpException('no address found', 400);
    }

    const data = getWalletDatabyid.addresses[0];
    return data;
  }

  async getAllAddresses(getalladdressdto: getAllAddressDto) {
    const { walletId } = getalladdressdto;
    const _id = +walletId;
    const getWalletDatabyid = await this.prismaService.prisma.wallet.findUnique(
      {
        where: { id: _id },
      },
    );
    if (!getWalletDatabyid) {
      throw new HttpException('no address found', 400);
    }

    const data = getWalletDatabyid.addresses;
    return data;
  }

  async getBalance(getbalancedto: getBalanceDto) {
    const { walletId, token } = getbalancedto;
    const _id = +walletId;
    const getWalletDatabyid = await this.prismaService.prisma.wallet.findUnique(
      {
        where: { id: _id },
      },
    );
    if (!getWalletDatabyid) {
      throw new HttpException('no address found', 400);
    }
    const network = networks(getWalletDatabyid.network);
    let balance:any;
    let decimal:any;
    let _token:any;
    const useraddress = getWalletDatabyid.addresses[0] as `0x${string}`;
    const client_ = client(network);
    if (token === 'ETH') {
      _token = 'ETH';
      balance = await client_.getBalance({ address: useraddress });
      decimal = 18;
    } else {
      balance = await readcontract(network, token, 'balanceOf', [useraddress]);
      decimal = await readcontract(network, token, 'decimals', []);
      _token = await readcontract(network, token, 'name', []);
    }

    const data = {
      address: useraddress,
      network: getWalletDatabyid.network,
      balance: balance.toString(),
      decimal: decimal,
      token: _token,
    };
    return data;
  }

  async transferDefault(transferdefaultdto: transferDefaultDto) {
    const { mnemonic, walletId, token, fromaddress, toaddress, amount }= transferdefaultdto;
    const _id = +walletId;
    const getWalletDatabyid = await this.prismaService.prisma.wallet.findUnique(
      {
        where: { id: _id },
      },
    );
    if (!getWalletDatabyid) {
      throw new HttpException('no address found', 400);
    }
    const useraddress = getWalletDatabyid.addresses;
  const i = useraddress.indexOf(fromaddress);

  const mnemonictoaccount = mnemonicToAccount(mnemonic, {
    path: `m/44'/60'/0'/0/${i}`, // N = i
  });
  //   const privatekey = bytesToHex(account.getHdKey().privateKey);
  const hdKey = mnemonictoaccount.getHdKey(); // `account` must be defined already
  if (!hdKey.privateKey) {
  throw new HttpException('Private key is missing', 400);
  }
  const privateKey = bytesToHex(hdKey.privateKey);
  const account = privateKeyToAccount(privateKey);
  const network = networks(getWalletDatabyid.network);
  const client = createWalletClient({
    account,
    chain: network?.network,
    transport: http(network?.rpc), // or other RPC
  });

  let decimal:any;
  let _token:any;
  let hash:any;
  //  const client = clientint(network)
  if (token === "ETH") {
    _token = "ETH";
    decimal = 18;
    hash = await sendeth(network, account, toaddress, amount);
  } else {
    decimal = await readcontract(network, token, "decimals", []);
    _token = await readcontract(network, token, "name", []);
    const _amount = parseUnits(amount, decimal);
    hash = await senderc20(
      network,
      token,
      erc20Abi,
      account,
      toaddress,
      _amount
    );
  }
  const data= {
      fromaddress,
      toaddress,
      amount,
      decimal,
      token: _token,
      hash,
    }
  return data
  }
}
