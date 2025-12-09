// Types for authz - using any to avoid Prisma dependency
type Role = 'ADMIN' | 'COMMANDER' | 'ANALYST' | 'VIEWER';
type User = {
  id: string;
  role: Role;
  divisionId: string | null;
  [key: string]: any;
};

/**
 * Check if user has one of the specified roles
 */
export function hasRole(user: User, roles: Role | Role[]): boolean {
  const roleArray = Array.isArray(roles) ? roles : [roles];
  return roleArray.includes(user.role as Role);
}

/**
 * Check if user can manage other users
 */
export function canManageUsers(user: User): boolean {
  if (!user || !user.role) {
    console.error('canManageUsers: Invalid user object', user);
    return false;
  }
  const role = String(user.role).toUpperCase().trim();
  const canManage = role === 'ADMIN' || role === 'COMMANDER';
  console.log('canManageUsers check:', { role, canManage, userRole: user.role, userId: user.id });
  return canManage;
}

/**
 * Check if user can assign tasks to others
 */
export function canAssignTasks(user: User): boolean {
  return user.role === 'ADMIN' || user.role === 'COMMANDER';
}

/**
 * Check if user can view data for a specific division
 * ADMIN can see everything
 * COMMANDER can see their division and child divisions
 * ANALYST/VIEWER can only see their own division
 */
export function canViewDivisionData(user: User, divisionId: string): boolean {
  if (user.role === 'ADMIN') return true;
  if (user.divisionId === divisionId) return true;
  // For COMMANDER, we'd need to check child divisions, but that requires a query
  // For now, COMMANDER can see their division
  if (user.role === 'COMMANDER' && user.divisionId === divisionId) return true;
  return false;
}

/**
 * Check if user can create/update/delete missions
 */
export function canManageMissions(user: User): boolean {
  return user.role === 'ADMIN' || user.role === 'COMMANDER';
}

/**
 * Check if user can update task status
 */
export function canUpdateTaskStatus(user: User, taskAssignedToUserId?: string | null, _taskAssignedToDivisionId?: string | null): boolean {
  if (user.role === 'ADMIN' || user.role === 'COMMANDER') return true;
  if (user.role === 'ANALYST') {
    // Analyst can update tasks assigned to them
    return taskAssignedToUserId === user.id;
  }
  return false;
}

/**
 * Check if user can assign tasks
 */
export function canAssignTaskToUser(user: User, targetUserId: string, targetUserDivisionId?: string | null): boolean {
  if (user.role === 'ADMIN') return true;
  if (user.role === 'COMMANDER') {
    // Commander can assign to users in their division
    return targetUserDivisionId === user.divisionId;
  }
  if (user.role === 'ANALYST') {
    // Analyst can only assign to themselves
    return targetUserId === user.id;
  }
  return false;
}

