import { api } from './api';
import type { CurrentUser, PermissionAction, PermissionFeature } from './types';

export function can(user: CurrentUser | null | undefined, feature: PermissionFeature, action: PermissionAction) {
  if (!user) return false;
  if (user.platformRole === 'SUPER_ADMIN') return true;
  return user.permissions.includes(`${feature}:${action}`);
}

export async function getCurrentUser() {
  const { data } = await api.get<CurrentUser>('/users/me');
  return data;
}
