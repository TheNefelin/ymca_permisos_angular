import { WorkPlace } from '@features/work-places/models/work-place-models';
import { UnionStatus } from '@features/union-statuses/models/union-status-models';
import { Position } from '@features/positions/models/position-models';

export interface Collaborator {
  id_collaborator: number;
  rut: string;
  first_name: string;
  last_name: string;
  maternal_last_name: string | null;
  union_status: UnionStatus;
  position: Position | null;
  work_places: WorkPlace[];
  created_at: string;
  updated_at: string;
}

export interface CollaboratorRequest {
  rut: string;
  first_name: string;
  last_name: string;
  maternal_last_name: string | null;
  union_status_id: number;
  position_id: number | null;
  work_place_ids: number[];
}
