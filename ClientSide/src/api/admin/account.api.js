import api from '../axios.js'
import { call } from './_util.js'

export const accountApi = {
  getAccount: () => call(api.get('/admin/account'), 'Unable to load account'),
  updateProfile: ({ name, phone, avatar }) =>
    call(api.put('/admin/account', { name, phone: phone || '', ...(avatar !== undefined ? { avatar } : {}) }), 'Unable to update profile'),
  changePassword: ({ current, next }) =>
    call(api.post('/admin/account/change-password', { current, next }), 'Unable to change password'),
  getSessions: () => call(api.get('/admin/account/sessions'), 'Unable to load sessions'),
  logoutOtherSessions: () => call(api.post('/admin/account/sessions/logout-others'), 'Unable to log out sessions'),
  getMyActivity: () => call(api.get('/admin/account/activity'), 'Unable to load activity'),
}

export default accountApi