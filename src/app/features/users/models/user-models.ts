import { UserRole } from '@features/user-roles/models/user-role-models';

export interface UserCollaborator {
  id_collaborator: number;
  rut: string;
  first_name: string;
  last_name: string;
}

export interface User {
  id_user: number;
  email: string;
  is_enabled: boolean;
  user_role: UserRole;
  collaborator: UserCollaborator | null;
  has_google_identity: boolean;
  created_at: string;
  updated_at: string;
}

export interface UserUpdateRequest {
  email?: string;
  user_role_id?: number;
}

export interface UserCreateRequest {
  email: string;
  user_role_id: number;
  collaborator_id?: number | null;
}
