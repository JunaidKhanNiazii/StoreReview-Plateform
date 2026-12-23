export const maskEmail = (e = '') => {
  const [n, d] = e.split('@');
  return d ? `${n.slice(0, 2)}****@${d}` : e;
};
export const maskPhone = (p = '') => (p.length >= 8 ? `${p.slice(0, 4)}***${p.slice(-4)}` : p);