export interface UnionStatus {
  id_union_status: number;
  name: string;
  days: number;
  is_enabled: boolean;
}

export interface UnionStatusRequest {
  name: string;
  days: number;
}
