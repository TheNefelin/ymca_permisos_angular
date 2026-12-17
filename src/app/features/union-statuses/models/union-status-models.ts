export interface UnionStatus {
  id_union_status: number;
  name: string;
  days: number;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface UnionStatusRequest {
  name: string;
  days: number;
}
