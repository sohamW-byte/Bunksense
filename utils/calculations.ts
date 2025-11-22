// utils/calculations.ts
export const attendanceCalculations = {
  calculateCurrentPercentage: (attended: number, totalInMonth: number): number => {
    if (!totalInMonth || totalInMonth === 0) return 0;
    return (attended / totalInMonth) * 100;
  },

  calculateMissed: (attended: number, totalInMonth: number): number => {
    return Math.max(0, totalInMonth - attended);
  },

  calculateRemaining: (attended: number, totalInMonth: number): number => {
    return Math.max(0, totalInMonth - attended);
  },

  classesNeededForTarget: (
    attended: number,
    totalInMonth: number,
    targetPercentage: number
  ) => {
    if (!totalInMonth || targetPercentage >= 100) return Infinity;
    const needed = Math.ceil(
      (targetPercentage * totalInMonth - 100 * attended) / (100 - targetPercentage)
    );
    return Math.max(0, needed);
  },

  canMissWithoutDroppingBelow: (
    attended: number,
    totalInMonth: number,
    targetPercentage: number
  ) => {
    if (!totalInMonth) return 0;
    const currentPercentage = (attended / totalInMonth) * 100;
    if (currentPercentage < targetPercentage) return 0;

    const maxAbsences = Math.floor(
      (attended - (targetPercentage / 100) * totalInMonth) / (targetPercentage / 100)
    );

    return Math.max(0, maxAbsences);
  },

  getMessage: (percentage: number) => {
    if (percentage >= 95) return "Absolute beast mode! 🔥🔥🔥";
    if (percentage >= 85) return "Killing it! Keep going! 💪";
    if (percentage >= 75) return "Safe zone, but don't slack! 😎";
    if (percentage >= 65) return "Danger zone! Wake up! ⚠️";
    if (percentage >= 50) return "Bro, seriously? Get to class! 😬";
    return "RIP attendance. F in the chat 💀";
  },

  getStatusColor: (percentage: number) => {
    if (percentage >= 85) return "#4ECDC4";
    if (percentage >= 75) return "#98D8C8";
    if (percentage >= 65) return "#FFA07A";
    return "#FF6B6B";
  },

  /**
   * Flexible getDetailedStatus:
   * Accepts either:
   *  - (attended, totalInMonth, conductedSoFar, targetPercentage)
   *  - (attended, totalInMonth, targetPercentage)  <-- old/new 3-arg style
   *
   * Implementation: if 4th arg is present, treat third as conductedSoFar.
   */
  getDetailedStatus: (
    attended: number,
    totalInMonth: number,
    arg3: number,
    arg4?: number
  ) => {
    let conductedSoFar: number;
    let targetPercentage: number;

    if (typeof arg4 === "number") {
      // old 4-arg signature
      conductedSoFar = arg3;
      targetPercentage = arg4;
    } else {
      // 3-arg signature: arg3 is targetPercentage, assume conductedSoFar == totalInMonth
      targetPercentage = arg3;
      conductedSoFar = totalInMonth;
    }

    // guard
    attended = Math.max(0, attended || 0);
    totalInMonth = Math.max(0, totalInMonth || 0);
    conductedSoFar = Math.min(Math.max(0, conductedSoFar || 0), totalInMonth);

    const currentPercentage =
      totalInMonth === 0 ? 0 : (attended / totalInMonth) * 100;

    const missed = Math.max(0, conductedSoFar - attended);
    const remaining = Math.max(0, totalInMonth - conductedSoFar);

    const needed = attendanceCalculations.classesNeededForTarget(
      attended,
      totalInMonth,
      targetPercentage
    );

    const canMiss = attendanceCalculations.canMissWithoutDroppingBelow(
      attended,
      totalInMonth,
      targetPercentage
    );

    return {
      currentPercentage,
      missed,
      remaining,
      needed,
      canMiss,
      isOnTrack: currentPercentage >= targetPercentage,
      message: attendanceCalculations.getMessage(currentPercentage),
      color: attendanceCalculations.getStatusColor(currentPercentage),
    };
  },
};
