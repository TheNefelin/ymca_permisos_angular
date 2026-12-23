import { UnionStatus } from '@features/union-statuses/models/union-status-models';
import { WorkPlace } from '@features/work-places/models/work-place-models';

export interface PermissionPeriod {
  id_permission_period: number;
  name: string;
  value: number;
}

export interface PermissionStatus {
  id_permission_status: number;
  name: string;
  counts_toward_limit: boolean;
  is_operational: boolean;
}

export interface PermissionDetail {
  id_permission_detail: number;
  permission_date: string;
  permission_period: PermissionPeriod;
}

export interface PermissionCollaboratorSummary {
  id_collaborator: number;
  rut: string;
  first_name: string;
  last_name: string;
}

export interface Permission {
  id_permission: number;
  collaborator: PermissionCollaboratorSummary;
  permission_status: PermissionStatus;
  details: PermissionDetail[];
  total_days: number;
  created_at: string;
  updated_at: string;
}

export interface PermissionSummary {
  year: number;
  limit_days: number;
  used_days: number;
  pending_days: number;
  remaining_days: number;
  total_permissions: number;
}

export interface PermissionCatalogs {
  periods: PermissionPeriod[];
  statuses: PermissionStatus[];
}

export interface PermissionDetailRequest {
  permission_date: string;
  permission_period_id: number;
}

export interface PermissionRequest {
  collaborator_id: number;
  reason: string | null;
  details: PermissionDetailRequest[];
}

export interface PermissionCollaborator {
  id_collaborator: number;
  rut: string;
  first_name: string;
  last_name: string;
  maternal_last_name: string | null;
  union_status: UnionStatus;
  work_places: WorkPlace[];
}

export interface PermissionById {
  id_permission: number;
  reason: string | null;
  permission_status: PermissionStatus;
  details: PermissionDetail[];
  total_days: number;
  collaborator: PermissionCollaborator;
  created_at: string;
  updated_at: string;
}
