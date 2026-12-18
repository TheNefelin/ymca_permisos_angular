export interface PermissionPeriod {
  id_permission_period: number;
  name: string;
  value: number;
}

export interface PermissionStatus {
  id_permission_status: number;
  name: string;
  counts_toward_limit: boolean;
  is_final: boolean;
}

export interface PermissionDetail {
  id_permission_detail: number;
  permission_date: string;
  permission_period: PermissionPeriod;
}

export interface Permission {
  id_permission: number;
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
