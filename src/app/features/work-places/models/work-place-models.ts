import { Area } from '@features/areas/models/area-models';

export interface WorkPlace {
  id_work_place: number;
  name: string;
  code: string | null;
  address: string;
  is_enabled: boolean;
  area: Area;
  created_at: string;
  updated_at: string;
}

export interface WorkPlaceRequest {
  area_id: number;
  name: string;
  code: string | null;
  address: string;
}
