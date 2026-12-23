import api from './axios.js'

export const bonusApi = {
  list: async () => {
    const { data } = await api.get('/bonuses')
    return data // { active, history, available }
  },
}

export default bonusApi