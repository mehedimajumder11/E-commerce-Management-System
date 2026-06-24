export const userRoles = ['customer', 'manager', 'rider', 'admin'] as const;

export type UserRole = (typeof userRoles)[number];
