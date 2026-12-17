export interface Area {
  id_area: number;
  name: string;
  is_enabled: boolean;
  created_at: string;
  updated_at: string;
}

export interface AreaRequest {
  name: string;
}
