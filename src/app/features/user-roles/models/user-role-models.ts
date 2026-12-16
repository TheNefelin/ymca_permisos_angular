export interface UserRoleRequest {
  name: string;
}

export interface UserRole extends UserRoleRequest {
  id_user_role: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

