// services/firestoreService.ts
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  Timestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "../config/firebase";
import { Subject } from "../types";

const firestoreService = {
  // ADD SUBJECT
  addSubject: async (
    userId: string,
    subjectData: Omit<Subject, "id" | "userId" | "createdAt" | "updatedAt">
  ) => {
    try {
      const docRef = await addDoc(collection(db, "subjects"), {
        ...subjectData,
        userId,
        createdAt: Timestamp.now(),
        updatedAt: Timestamp.now(),
      });
      return { success: true, id: docRef.id };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // GET ALL SUBJECTS
  getSubjects: async (userId: string) => {
    try {
      const q = query(
        collection(db, "subjects"),
        where("userId", "==", userId),
        orderBy("createdAt", "desc")
      );

      const snapshot = await getDocs(q);

      const data: Subject[] = snapshot.docs.map((docSnap) => {
        const d = docSnap.data();
        return {
          id: docSnap.id,
          userId: d.userId,
          name: d.name,
          teacherName: d.teacherName,
          totalClassesInMonth: d.totalClassesInMonth,
          classesAttended: d.classesAttended,
          targetPercentage: d.targetPercentage,
          color: d.color,
          createdAt: d.createdAt?.toDate ? d.createdAt.toDate() : new Date(),
          updatedAt: d.updatedAt?.toDate ? d.updatedAt.toDate() : new Date(),
        } as Subject;
      });

      return { success: true, data };
    } catch (error: any) {
      return { success: false, error: error.message, data: [] };
    }
  },

  // UPDATE ATTENDANCE (FINAL WORKING VERSION)
  updateAttendance: async (subjectId: string, classesAttended: number, userId: string) => {
    try {
      if (classesAttended < 0) classesAttended = 0;

      const ref = doc(db, "subjects", subjectId);

      await updateDoc(ref, {
        classesAttended,
        updatedAt: Timestamp.now(),
        userId, // REQUIRED BY FIRESTORE RULES
      });

      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },

  // DELETE SUBJECT
  deleteSubject: async (subjectId: string) => {
    try {
      await deleteDoc(doc(db, "subjects", subjectId));
      return { success: true };
    } catch (error: any) {
      return { success: false, error: error.message };
    }
  },
};

export default firestoreService;
