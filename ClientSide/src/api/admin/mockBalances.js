import { mockUser, mockWallet } from '../mockData.js'

const balances = new Map([
  ['usr_002', 1800],
  ['usr_003', 950],
  ['usr_004', 2300],
  ['usr_005', 420],
])

export const getBalance = (userId) => (userId === mockUser.id ? mockWallet.currentBalance : balances.get(userId) ?? 0)

export const addBalance = (userId, delta) => {
  if (userId === mockUser.id) {
    mockWallet.currentBalance += delta
    return
  }
  balances.set(userId, getBalance(userId) + delta)
}
