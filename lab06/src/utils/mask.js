/**
 * 手机号脱敏：保留前3、后4，中间****
 * @param {string|null} phone
 * @returns {string}
 */
export function maskPhone(phone) {
  if (!phone || typeof phone !== 'string' || phone.length < 7) {
    return phone ?? ''
  }
  return phone.slice(0, 3) + '****' + phone.slice(-4)
}

/**
 * 身份证脱敏：保留前6、后4
 * @param {string|null} id
 * @returns {string}
 */
export function maskIdCard(id) {
  if (!id || typeof id !== 'string' || id.length < 10) {
    return id ?? ''
  }
  return id.slice(0, 6) + '****' + id.slice(-4)
}
