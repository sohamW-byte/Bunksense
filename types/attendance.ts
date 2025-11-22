// types/attendance.ts

export interface Subject {
  id: string;
  name: string;
  teacherName: string;
  totalClassesInMonth: number;
  classesAttended: number;
  targetPercentage: number;
  color: string;
  userId: string;
  createdAt: any;
  updatedAt: any;
}
