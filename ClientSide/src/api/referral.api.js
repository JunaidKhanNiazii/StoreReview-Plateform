import api from './axios.js'

export const referralApi = {
  getTeam: async () => {
    const { data } = await api.get('/referral/team')
    return data
  },
  getSettings: async () => {
    const { data } = await api.get('/support/settings')
    return { maskMemberContacts: true, siteUrl: window.location.origin }
  },
  getReferralCode: async () => {
    const { data } = await api.get('/user/profile')
    return { referralCode: data.referralCode }
  },
}

export default referralApi