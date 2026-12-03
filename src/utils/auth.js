export function getStoredUser() {
  try {
    return JSON.parse(localStorage.getItem('userInfo') || '{}')
  } catch {
    return {}
  }
}

export function canManageContent() {
  const user = getStoredUser()
  return user.role === 'ADMIN'
    || (user.mangerName && user.mangerName !== '成员')
}
