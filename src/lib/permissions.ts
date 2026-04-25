import { createAccessControl } from 'better-auth/plugins/access'
import {
  defaultStatements,
  adminAc,
  userAc,
} from 'better-auth/plugins/admin/access'

const statement = {
  ...defaultStatements,
  listing: ['create', 'update', 'delete'],
} as const

export const ac = createAccessControl(statement)

export const admin = ac.newRole({
  listing: ['create', 'update', 'delete'],
  ...adminAc.statements,
})

export const user = ac.newRole({
  ...userAc.statements,
})

export const host = ac.newRole({
  listing: ['create', 'update', 'delete'],
})
