/**
 * API Client for ROSPIN25 backend
 * Provides typed functions for making API requests
 */

import type { Alert } from '@/lib/types/alerts';
import type { AOI } from '@/lib/types/aois';
import type { Entity, EntityRelationship, EntityActivity, EntityListResponse } from '@/lib/types/entities';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || '/api';

async function fetchAPI<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  const response = await fetch(url, {
    ...options,
    credentials: 'include', // Include cookies for authentication
    headers: {
      'Content-Type': 'application/json',
      ...options?.headers,
    },
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: response.statusText }));
    // If unauthorized, provide more helpful error message
    if (response.status === 401) {
      throw new Error('Authentication required. Please log in.');
    }
    throw new Error(error.error || error.message || `API request failed: ${response.statusText}`);
  }

  return response.json();
}

// ============================================================================
// Alerts API
// ============================================================================

export async function getAlerts(params?: {
  severity?: string;
  category?: string;
  timeFrom?: string;
  timeTo?: string;
}): Promise<Alert[]> {
  const searchParams = new URLSearchParams();
  if (params?.severity) searchParams.set('severity', params.severity);
  if (params?.category) searchParams.set('category', params.category);
  if (params?.timeFrom) searchParams.set('timeFrom', params.timeFrom);
  if (params?.timeTo) searchParams.set('timeTo', params.timeTo);

  const query = searchParams.toString();
  return fetchAPI<Alert[]>(`/alerts${query ? `?${query}` : ''}`);
}

export async function getAlertById(id: string): Promise<Alert> {
  return fetchAPI<Alert>(`/alerts/${id}`);
}

// ============================================================================
// AOIs API
// ============================================================================

export async function getAOIs(): Promise<AOI[]> {
  return fetchAPI<AOI[]>('/aois');
}

// ============================================================================
// Entities API
// ============================================================================

export async function getEntities(params?: {
  query?: string;
  types?: string[];
  classification?: string[];
  status?: string[];
  tags?: string[];
  limit?: number;
  offset?: number;
}): Promise<EntityListResponse> {
  const searchParams = new URLSearchParams();
  if (params?.query) searchParams.set('query', params.query);
  if (params?.types) searchParams.set('types', params.types.join(','));
  if (params?.classification) searchParams.set('classification', params.classification.join(','));
  if (params?.status) searchParams.set('status', params.status.join(','));
  if (params?.tags) searchParams.set('tags', params.tags.join(','));
  if (params?.limit) searchParams.set('limit', params.limit.toString());
  if (params?.offset) searchParams.set('offset', params.offset.toString());

  const query = searchParams.toString();
  return fetchAPI<EntityListResponse>(`/entities${query ? `?${query}` : ''}`);
}

export async function getEntityById(id: string): Promise<Entity> {
  return fetchAPI<Entity>(`/entities/${id}`);
}

export async function getEntityRelationships(id: string): Promise<EntityRelationship[]> {
  return fetchAPI<EntityRelationship[]>(`/entities/${id}/relationships`);
}

export async function getEntityTimeline(id: string): Promise<EntityActivity[]> {
  return fetchAPI<EntityActivity[]>(`/entities/${id}/timeline`);
}

export async function getEntityAuditLog(id: string): Promise<EntityActivity[]> {
  return fetchAPI<EntityActivity[]>(`/entities/${id}/audit-log`);
}

export async function updateEntity(id: string, updates: Record<string, any>): Promise<Entity> {
  return fetchAPI<Entity>(`/entities/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

// ============================================================================
// Auth API
// ============================================================================

export async function login(email: string, password: string) {
  return fetchAPI<{ user: any }>('/auth/login', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });
}

export async function getCurrentUser() {
  return fetchAPI('/auth/me');
}

// ============================================================================
// Missions API
// ============================================================================

export async function getMissions() {
  return fetchAPI('/missions');
}

// ============================================================================
// Tasks API
// ============================================================================

export async function getTasks(params?: {
  assignedToUserId?: string;
  assignedToDivisionId?: string;
  missionId?: string;
  satelliteId?: string;
  status?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params?.assignedToUserId) searchParams.set('assignedToUserId', params.assignedToUserId);
  if (params?.assignedToDivisionId) searchParams.set('assignedToDivisionId', params.assignedToDivisionId);
  if (params?.missionId) searchParams.set('missionId', params.missionId);
  if (params?.satelliteId) searchParams.set('satelliteId', params.satelliteId);
  if (params?.status) searchParams.set('status', params.status);

  const query = searchParams.toString();
  return fetchAPI(`/tasks${query ? `?${query}` : ''}`);
}

export async function createTask(data: {
  title: string;
  description?: string;
  priority?: string;
  dueAt?: string;
  assignedToUserId?: string;
  assignedToDivisionId?: string;
  missionId?: string;
  alertId?: string;
  satelliteId?: string;
}) {
  return fetchAPI('/tasks', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateTask(id: string, updates: {
  status?: string;
  priority?: string;
  assignedToUserId?: string;
  assignedToDivisionId?: string;
  dueAt?: string;
  description?: string;
}) {
  return fetchAPI(`/tasks/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function deleteTask(id: string) {
  return fetchAPI(`/tasks/${id}`, {
    method: 'DELETE',
  });
}

// ============================================================================
// Dashboard API
// ============================================================================

export async function getDashboardSummary() {
  return fetchAPI('/dashboard/summary');
}

// ============================================================================
// Divisions API
// ============================================================================

export async function getDivisions() {
  return fetchAPI('/divisions');
}

// ============================================================================
// Users API
// ============================================================================

export async function getUsers() {
  return fetchAPI('/users');
}

export async function updateUser(id: string, updates: {
  role?: string;
  divisionId?: string;
  status?: string;
}) {
  return fetchAPI(`/users/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

// ============================================================================
// Notifications API
// ============================================================================

export async function getNotifications(params?: {
  unreadOnly?: boolean;
}) {
  const searchParams = new URLSearchParams();
  if (params?.unreadOnly) searchParams.set('unreadOnly', 'true');
  const query = searchParams.toString();
  return fetchAPI(`/notifications${query ? `?${query}` : ''}`);
}

export async function markNotificationRead(id: string) {
  return fetchAPI(`/notifications/${id}/mark-read`, {
    method: 'POST',
  });
}

// ============================================================================
// Rules API
// ============================================================================

export async function getRules(params?: {
  missionId?: string;
}) {
  const searchParams = new URLSearchParams();
  if (params?.missionId) searchParams.set('missionId', params.missionId);
  const query = searchParams.toString();
  return fetchAPI(`/rules${query ? `?${query}` : ''}`);
}

export async function createRule(data: {
  name: string;
  description?: string;
  enabled?: boolean;
  priority?: number;
  severity?: string;
  category?: string;
  missionId?: string;
  aoiId?: string;
  autoCreateTask?: boolean;
  taskTitleTemplate?: string;
  taskDescriptionTemplate?: string;
  taskPriority?: string;
  assignToDivisionId?: string;
  assignToRole?: string;
}) {
  return fetchAPI('/rules', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export async function updateRule(id: string, updates: any) {
  return fetchAPI(`/rules/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

export async function deleteRule(id: string) {
  return fetchAPI(`/rules/${id}`, {
    method: 'DELETE',
  });
}

// ============================================================================
// Missions API
// ============================================================================

export async function getMissionById(id: string) {
  return fetchAPI(`/missions/${id}`);
}

// ============================================================================
// Mission Events API
// ============================================================================

export async function getMissionEvents(missionId: string, params?: {
  fromTime?: string;
  toTime?: string;
  eventTypes?: string[];
}) {
  const searchParams = new URLSearchParams();
  if (params?.fromTime) searchParams.set('fromTime', params.fromTime);
  if (params?.toTime) searchParams.set('toTime', params.toTime);
  if (params?.eventTypes) searchParams.set('eventTypes', params.eventTypes.join(','));
  const query = searchParams.toString();
  return fetchAPI(`/missions/${missionId}/events${query ? `?${query}` : ''}`);
}

// ============================================================================
// Audit API
// ============================================================================

export async function getAuditLogs(params?: {
  entityType?: string;
  entityId?: string;
  actorUserId?: string;
  limit?: number;
  offset?: number;
}) {
  const searchParams = new URLSearchParams();
  if (params?.entityType) searchParams.set('entityType', params.entityType);
  if (params?.entityId) searchParams.set('entityId', params.entityId);
  if (params?.actorUserId) searchParams.set('actorUserId', params.actorUserId);
  if (params?.limit) searchParams.set('limit', params.limit.toString());
  if (params?.offset) searchParams.set('offset', params.offset.toString());
  const query = searchParams.toString();
  return fetchAPI(`/audit${query ? `?${query}` : ''}`);
}

export async function getRecentActivity(limit?: number) {
  const searchParams = new URLSearchParams();
  if (limit) searchParams.set('limit', limit.toString());
  const query = searchParams.toString();
  return fetchAPI<Array<{
    id: string;
    type: string;
    entity: string;
    entityType: string;
    user: string;
    time: string;
    status: 'normal' | 'warning' | 'critical';
  }>>(`/audit-logs/recent${query ? `?${query}` : ''}`);
}

// ============================================================================
// Satellites API
// ============================================================================

export async function getSatellites() {
  return fetchAPI<Array<{
    id: string;
    name: string;
    noradId?: string | null;
    type: string;
    orbitAlt?: number | null;
    inclination?: number | null;
    raan?: number | null;
    color?: string | null;
  }>>('/satellites');
}

export async function getSatelliteById(id: string) {
  return fetchAPI(`/satellites/${id}`);
}

