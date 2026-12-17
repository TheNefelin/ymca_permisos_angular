export interface PermissionPeriod {
  id_permission_period: number;
  name: string;
  value: number;
}

export interface PermissionStatus {
  id_permission_status: number;
  name: string;
  counts_toward_limit: boolean;
}

export interface Permission {
  id_permission: number;
  permission_date: string;
  permission_period: PermissionPeriod;
  permission_status: PermissionStatus;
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
