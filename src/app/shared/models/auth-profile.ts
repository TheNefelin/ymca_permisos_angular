export interface UserRole {
  id_user_role: number;
  name: string;
}

export interface Me {
  id_user: number;
  email: string;
  picture_url: string | null;
  user_role: UserRole;
}
