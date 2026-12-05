export interface CurriculumDay {
  day: number;
  phase: string;
  topic: string;
}

export declare const CURRICULUM_DAYS: CurriculumDay[];
export declare function getDayInfo(day?: number): CurriculumDay | null;
