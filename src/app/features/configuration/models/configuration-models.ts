export interface CollaboratorImportError {
  row: number;
  rut: string | null;
  detail: string;
}

export interface CollaboratorImportResult {
  created: number;
  updated: number;
  failed: CollaboratorImportError[];
}

export interface CollaboratorImportTemplate {
  content: string;
}
