// types/index.ts
export interface User {
  uid: string;
  email: string;
  displayName?: string;
  createdAt: Date;
}

export interface Subject {
  id: string;
  userId: string;
  name: string;
  teacherName: string;
  totalClassesInMonth: number;
  classesAttended: number;
  targetPercentage: number;
  color: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface AttendanceRecord {
  id: string;
  subjectId: string;
  date: Date;
  status: 'present' | 'absent';
}

export interface Semester {
  id: string;
  userId: string;
  name: string;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
}