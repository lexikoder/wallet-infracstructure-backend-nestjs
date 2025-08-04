// import  crypto from 'crypto'
import * as crypto from 'crypto';

import { encryptedData } from 'src/common/interfaces/interfaces.general';
// Must be 16 bytes for CBC mode
const iv = crypto.randomBytes(16);
const encrypt_key = process.env.ENCRYPT_KEY
if (!encrypt_key) {
  throw new Error('ADMIN_EMAIL environment variable is not defined');
}
const secretKey = Buffer.from(encrypt_key, 'hex')
  
export const encrypt =(text:string) => {
  const cipher = crypto.createCipheriv('aes-256-cbc', secretKey, iv);
  const encrypted = Buffer.concat([cipher.update(text, 'utf8'), cipher.final()]);
  return {
    iv: iv.toString('hex'),
    encryptedkey: encrypted.toString('hex'),
  };
}
  
export const  decrypt = (encryptedData:encryptedData) => {
  const decipher = crypto.createDecipheriv(  
    'aes-256-cbc',
    secretKey,
    Buffer.from(encryptedData.iv, 'hex')
  );
  const decrypted = Buffer.concat([
    decipher.update(Buffer.from(encryptedData.encryptedkey, 'hex')),
    decipher.final(),
  ]);  
  return decrypted.toString('utf8');
}

module.exports = {encrypt,decrypt}

