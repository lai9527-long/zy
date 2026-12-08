/**
 * SKU（规格组合）匹配工具。
 * 动机：规格选择的本质是"用当前选中的一组选项去 SKU 表里定位唯一一条记录"，
 * 价格、库存、能否加购都由这条记录决定。把这层匹配抽成纯函数，
 * 组件就不必在多个 watch 里手工同步 price / stock（那正是第一版价格不更新的根因）。
 */

/**
 * 在 SKU 表中匹配当前选择的组合。
 * @param {Array<{id:string,specIds:string[],price:number,stock:number}>} skus SKU 表
 * @param {Record<string, string>} selection 形如 `{ 颜色: 'c1', 套装: 'k1' }`
 * @returns {object|null} 命中的 SKU；未选全或组合不存在时返回 null
 */
export function matchSku(skus, selection) {
  if (!Array.isArray(skus) || skus.length === 0) return null
  const picked = Object.values(selection || {})
    .filter(Boolean)
    .sort()
  if (picked.length === 0) return null

  return (
    skus.find((sku) => {
      const ids = [...sku.specIds].sort()
      return ids.length === picked.length && ids.every((id, index) => id === picked[index])
    }) || null
  )
}

/**
 * 判断某个规格选项是否可点。
 * 动机：某颜色 + 某套装 的组合可能没货，但单独看该颜色仍有货。
 * 因此不能只看选项自身库存，必须"假定该项已选中，其余保持当前选择"去探一次 SKU 表。
 *
 * 注意：这里不能复用 matchSku —— 它要求"选全才命中"，规格未选全时会一律返回 null，
 * 于是所有选项都会被判成无货，页面直接点不动（本实验的组件测试就是这样抓到的）。
 * 正确判定是"存在性"判断：只要还存在一条同时包含这些选项、且库存大于 0 的 SKU，就算可选。
 * @param {Array} skus SKU 表
 * @param {Record<string, string>} selection 当前选择
 * @param {string} groupName 规格组名，如 `颜色`
 * @param {string} optionId 待判断的选项 id
 * @returns {boolean} true 表示该选项在当前选择下无货，应当置灰
 */
export function isOptionSoldOut(skus, selection, groupName, optionId) {
  if (!Array.isArray(skus) || skus.length === 0) return true

  const probe = { ...selection, [groupName]: optionId }
  const picked = Object.values(probe).filter(Boolean)

  const candidates = skus.filter((sku) => picked.every((id) => sku.specIds.includes(id)))
  if (candidates.length === 0) return true
  return candidates.every((sku) => sku.stock <= 0)
}
