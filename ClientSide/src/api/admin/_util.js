export const fail = (e, fallback) => {
  const d = e?.response?.data
  const first = d?.details && Object.values(d.details)[0]?.[0]
  const err = new Error(first || d?.message || fallback)
  err.code = d?.code
  err.response = e?.response
  return err
}
// undefined, null, '' aur 'all' wali filters hata do
export const clean = (obj) =>
  Object.fromEntries(Object.entries(obj).filter(([, v]) => v !== undefined && v !== null && v !== '' && v !== 'all'))
export const call = async (promise, fallback) => {
  try { return (await promise).data } catch (e) { throw fail(e, fallback) }
}
export const day = (v) => (v ? String(v).slice(0, 10) : '')