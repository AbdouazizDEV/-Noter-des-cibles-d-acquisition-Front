export type ImportedTarget = {
  line: number;
  siren: string;
  name: string;
  targetId: string;
  score: string | null;
  completeness: string;
};

export type RejectedTargetRow = {
  line: number;
  siren: string;
  reason: string;
};

export type ImportResult = {
  imported: ImportedTarget[];
  rejected: RejectedTargetRow[];
};
