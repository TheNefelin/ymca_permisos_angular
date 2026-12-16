import { WorkPlace } from '@features/work-places/models/work-place-models';

export interface UnionStatus {
  id_union_status: number;
  name: string;
  days: number;
}

export interface Collaborator {
  id_collaborator: number;
  rut: string;
  first_name: string;
  last_name: string;
  maternal_last_name: string | null;
  union_status: UnionStatus;
  work_places: WorkPlace[];
}

export interface CollaboratorRequest {
  rut: string;
  first_name: string;
  last_name: string;
  maternal_last_name: string | null;
  union_status_id: number;
  work_place_ids: number[];
}
