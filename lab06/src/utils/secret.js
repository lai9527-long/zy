import CryptoJS from 'crypto-js'

const SECRET_KEY = 'lab05-demo-key'

export const encrypt = (plain) =>
  CryptoJS.AES.encrypt(String(plain), SECRET_KEY).toString()

export const decrypt = (cipher) => {
  try {
    return CryptoJS.AES.decrypt(cipher, SECRET_KEY).toString(CryptoJS.enc.Utf8)
  } catch (e) {
    return '' // 解密失败返回空
  }
}
