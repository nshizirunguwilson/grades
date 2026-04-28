export type AssessmentType = "FA" | "SA";

export type GradeItem = {
  id: string;
  name: string;
  type: AssessmentType;
  weight: number | null; // FA items sum to 60, SA items sum to 40
  value: number | null; // /100
  whatIf: number | null; // /100, used in forecast mode
};

export type Subject = {
  id: string;
  name: string;
  items: GradeItem[];
};

export type StudentInfo = {
  fullName: string;
  school: string;
};

export type AppState = {
  student: StudentInfo;
  subjects: Subject[];
  forecast: boolean;
};
