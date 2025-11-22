// services/aiService.ts
import { generateAIResponse } from '../config/gemini';
import { Subject } from '../types';
import { attendanceCalculations } from '../utils/calculations';

export const aiService = {
  // Generate study plan based on attendance
  generateStudyPlan: async (subjects: Subject[]) => {
    const subjectDetails = subjects.map(s => {
      const stats = attendanceCalculations.getDetailedStatus(
        s.classesAttended,
        s.totalClassesInMonth,
        s.targetPercentage
      );
      return `${s.name} (${stats.currentPercentage.toFixed(1)}% attendance, Target: ${s.targetPercentage}%)`;
    }).join(', ');

    const prompt = `I'm a student with these subjects and attendance: ${subjectDetails}. 
    Create a personalized weekly study plan to help me improve my attendance and academic performance. 
    Be concise, motivating, and practical. Format it nicely with emojis.`;

    return await generateAIResponse(prompt);
  },

  // Get AI predictions about attendance
  predictAttendance: async (subjects: Subject[]) => {
    const subjectDetails = subjects.map(s => {
      const stats = attendanceCalculations.getDetailedStatus(
        s.classesAttended,
        s.totalClassesInMonth,
        s.targetPercentage
      );
      return `${s.name}: ${s.classesAttended}/${s.totalClassesInMonth} attended (${stats.currentPercentage.toFixed(1)}%), needs ${stats.needed} more classes to reach ${s.targetPercentage}%`;
    }).join('\n');

    const prompt = `Analyze my attendance data and predict if I'll meet my targets. Give practical advice:
    
${subjectDetails}

Be brutally honest but motivating. Use emojis and keep it short.`;

    return await generateAIResponse(prompt);
  },

  // Get subject-specific recommendations
  getSubjectRecommendations: async (subjects: Subject[]) => {
    const subjectDetails = subjects.map(s => {
      const stats = attendanceCalculations.getDetailedStatus(
        s.classesAttended,
        s.totalClassesInMonth,
        s.targetPercentage
      );
      return `${s.name} by Prof. ${s.teacherName}: ${stats.currentPercentage.toFixed(1)}% attendance`;
    }).join('\n');

    const prompt = `Based on my attendance in these subjects:

${subjectDetails}

Which subjects need the most attention? Give me a priority list with specific action items. Be brief and use emojis.`;

    return await generateAIResponse(prompt);
  },

  // Get motivational message based on performance
  getMotivationalMessage: async (overallPercentage: number, subjects: Subject[]) => {
    const subjectsBelow75 = subjects.filter(s => {
      const stats = attendanceCalculations.getDetailedStatus(
        s.classesAttended,
        s.totalClassesInMonth,
        s.targetPercentage
      );
      return stats.currentPercentage < 75;
    });

    const prompt = `I have ${overallPercentage.toFixed(1)}% overall attendance. ${subjectsBelow75.length} subjects are below 75%. 
    Give me a short, cocky, motivational message (2-3 sentences max) to either congratulate me or kick my ass into gear. Use emojis.`;

    return await generateAIResponse(prompt);
  },

  // Chat with AI assistant
  chatWithAI: async (message: string, subjects: Subject[]) => {
    const subjectContext = subjects.map(s => {
      const stats = attendanceCalculations.getDetailedStatus(
        s.classesAttended,
        s.totalClassesInMonth,
        s.targetPercentage
      );
      return `${s.name}: ${stats.currentPercentage.toFixed(1)}%`;
    }).join(', ');

    const prompt = `You're an attendance assistant. My subjects: ${subjectContext}. 
    
User question: ${message}

Give a helpful, brief response with emojis.`;

    return await generateAIResponse(prompt);
  },
};