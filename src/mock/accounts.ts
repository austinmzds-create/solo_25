export type UserRole = 'admin' | 'operator' | 'auditor'

export interface MockUser {
  username: string
  password: string
  name: string
  role: UserRole
  roleLabel: string
}

export const mockUsers: MockUser[] = [
  {
    username: 'admin',
    password: 'admin123',
    name: '会所经理',
    role: 'admin',
    roleLabel: '管理员'
  },
  {
    username: 'operator',
    password: 'operator123',
    name: '前台运营',
    role: 'operator',
    roleLabel: '运营员'
  },
  {
    username: 'auditor',
    password: 'auditor123',
    name: '会籍稽核',
    role: 'auditor',
    roleLabel: '稽核员'
  }
]
