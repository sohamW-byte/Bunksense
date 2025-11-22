// app/(tabs)/statistics.tsx
import React, { useEffect, useState } from 'react';
import {
  Alert,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import firestoreService from '../../services/firestoreService';
import { Subject } from '../../types';
import { attendanceCalculations } from '../../utils/calculations';

export default function Statistics() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [refreshing, setRefreshing] = useState(false);

  const loadSubjects = async () => {
    if (!user) return;
    const result = await firestoreService.getSubjects(user.uid);
    if (result.success && result.data) {
      setSubjects(result.data);
    }
  };

  useEffect(() => {
    loadSubjects();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSubjects();
    setRefreshing(false);
  };

  const calculateStats = () => {
    if (subjects.length === 0) {
      return {
        totalClasses: 0,
        totalAttended: 0,
        totalMissed: 0,
        overallPercentage: 0,
        bestSubject: null,
        worstSubject: null,
      };
    }

    const totalClasses = subjects.reduce((sum, s) => sum + s.totalClassesInMonth, 0);
    const totalAttended = subjects.reduce((sum, s) => sum + s.classesAttended, 0);
    const totalMissed = totalClasses - totalAttended;
    const overallPercentage = (totalAttended / totalClasses) * 100;

    const subjectsWithPercentage = subjects.map(s => ({
      ...s,
      percentage: attendanceCalculations.calculateCurrentPercentage(
        s.classesAttended,
        s.totalClassesInMonth
      ),
    }));

    const bestSubject = subjectsWithPercentage.reduce((best, current) =>
      current.percentage > best.percentage ? current : best
    );

    const worstSubject = subjectsWithPercentage.reduce((worst, current) =>
      current.percentage < worst.percentage ? current : worst
    );

    return {
      totalClasses,
      totalAttended,
      totalMissed,
      overallPercentage,
      bestSubject,
      worstSubject,
    };
  };

  const stats = calculateStats();

  const generateReport = () => {
    if (subjects.length === 0) {
      Alert.alert('No Data', 'Add some subjects first!');
      return;
    }

    let report = `📊 ATTENDANCE REPORT\n\n`;
    report += `Student: ${user?.displayName || 'N/A'}\n`;
    report += `Date: ${new Date().toLocaleDateString()}\n\n`;
    report += `━━━━━━━━━━━━━━━━━━━━\n\n`;
    report += `📈 OVERALL STATISTICS\n`;
    report += `Total Classes: ${stats.totalClasses}\n`;
    report += `Attended: ${stats.totalAttended}\n`;
    report += `Missed: ${stats.totalMissed}\n`;
    report += `Percentage: ${stats.overallPercentage.toFixed(2)}%\n\n`;
    report += `━━━━━━━━━━━━━━━━━━━━\n\n`;
    report += `📚 SUBJECT-WISE BREAKDOWN\n\n`;

    subjects.forEach(subject => {
      const percentage = attendanceCalculations.calculateCurrentPercentage(
        subject.classesAttended,
        subject.totalClassesInMonth
      );
      report += `${subject.name}\n`;
      report += `  Teacher: Prof. ${subject.teacherName}\n`;
      report += `  Attendance: ${subject.classesAttended}/${subject.totalClassesInMonth} (${percentage.toFixed(1)}%)\n`;
      report += `  Target: ${subject.targetPercentage}%\n`;
      report += `  Status: ${percentage >= subject.targetPercentage ? '✅ On Track' : '⚠️ Below Target'}\n\n`;
    });

    report += `━━━━━━━━━━━━━━━━━━━━\n\n`;

    if (stats.bestSubject) {
      report += `🏆 Best Performance: ${stats.bestSubject.name} (${stats.bestSubject.percentage.toFixed(1)}%)\n`;
    }

    if (stats.worstSubject) {
      report += `⚠️ Needs Attention: ${stats.worstSubject.name} (${stats.worstSubject.percentage.toFixed(1)}%)\n`;
    }

    Alert.alert('Report Generated', report, [{ text: 'OK' }]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Statistics 📊</Text>
        <Text style={styles.subtitle}>Your attendance insights</Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4ECDC4" />
        }
      >
        {subjects.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📈</Text>
            <Text style={styles.emptyText}>No data yet!</Text>
            <Text style={styles.emptySubtext}>Add subjects to see statistics</Text>
          </View>
        ) : (
          <>
            <View style={styles.overallCard}>
              <Text style={styles.cardTitle}>Overall Statistics</Text>

              <View style={styles.bigStatContainer}>
                <Text
                  style={[
                    styles.bigStatNumber,
                    { color: attendanceCalculations.getStatusColor(stats.overallPercentage) },
                  ]}
                >
                  {stats.overallPercentage.toFixed(1)}%
                </Text>
                <Text style={styles.bigStatLabel}>Overall Attendance</Text>
              </View>

              <View style={styles.statsGrid}>
                <View style={styles.gridItem}>
                  <Text style={styles.gridNumber}>{stats.totalClasses}</Text>
                  <Text style={styles.gridLabel}>Total</Text>
                </View>
                <View style={styles.gridItem}>
                  <Text style={[styles.gridNumber, { color: '#4ECDC4' }]}>
                    {stats.totalAttended}
                  </Text>
                  <Text style={styles.gridLabel}>Attended</Text>
                </View>
                <View style={styles.gridItem}>
                  <Text style={[styles.gridNumber, { color: '#FF6B6B' }]}>
                    {stats.totalMissed}
                  </Text>
                  <Text style={styles.gridLabel}>Missed</Text>
                </View>
              </View>
            </View>

            {stats.bestSubject && (
              <View key={`best-${stats.bestSubject.id}`} style={styles.card}>
                <Text style={styles.cardTitle}>🏆 Best Performance</Text>
                <View style={styles.subjectHighlight}>
                  <Text style={styles.highlightName}>{stats.bestSubject.name}</Text>
                  <Text
                    style={[
                      styles.highlightPercentage,
                      { color: attendanceCalculations.getStatusColor(stats.bestSubject.percentage) },
                    ]}
                  >
                    {stats.bestSubject.percentage.toFixed(1)}%
                  </Text>
                </View>
                <Text style={styles.highlightTeacher}>
                  Prof. {stats.bestSubject.teacherName}
                </Text>
              </View>
            )}

            {stats.worstSubject && (
              <View key={`worst-${stats.worstSubject.id}`} style={[styles.card, { borderLeftColor: '#FF6B6B' }]}>
                <Text style={styles.cardTitle}>⚠️ Needs Attention</Text>
                <View style={styles.subjectHighlight}>
                  <Text style={styles.highlightName}>{stats.worstSubject.name}</Text>
                  <Text style={[styles.highlightPercentage, { color: '#FF6B6B' }]}>
                    {stats.worstSubject.percentage.toFixed(1)}%
                  </Text>
                </View>
                <Text style={styles.highlightTeacher}>
                  Prof. {stats.worstSubject.teacherName}
                </Text>
                <Text style={styles.warningText}>Focus more on this subject! 📚</Text>
              </View>
            )}

            <View style={styles.card}>
              <Text style={styles.cardTitle}>📋 Subject Rankings</Text>

              {subjects
                .map(s => ({
                  ...s,
                  percentage: attendanceCalculations.calculateCurrentPercentage(
                    s.classesAttended,
                    s.totalClassesInMonth
                  ),
                }))
                .sort((a, b) => b.percentage - a.percentage)
                .map((subject, index) => (
                  <View key={`rank-${subject.id}`} style={styles.rankItem}>
                    <Text style={styles.rankNumber}>#{index + 1}</Text>

                    <View style={styles.rankInfo}>
                      <Text style={styles.rankName}>{subject.name}</Text>
                      <Text style={styles.rankTeacher}>
                        Prof. {subject.teacherName}
                      </Text>
                    </View>

                    <Text
                      style={[
                        styles.rankPercentage,
                        { color: attendanceCalculations.getStatusColor(subject.percentage) },
                      ]}
                    >
                      {subject.percentage.toFixed(1)}%
                    </Text>
                  </View>
                ))}
            </View>

            <TouchableOpacity style={styles.reportButton} onPress={generateReport}>
              <Text style={styles.reportButtonText}>📄 Generate Full Report</Text>
            </TouchableOpacity>
          </>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#1E293B' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF' },
  subtitle: { fontSize: 14, color: '#94A3B8', marginTop: 5 },
  scrollView: { flex: 1, padding: 20 },
  overallCard: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 24,
    marginBottom: 16,
    shadowColor: '#4ECDC4',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 8,
  },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 5,
    borderLeftColor: '#4ECDC4',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  bigStatContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  bigStatNumber: { fontSize: 56, fontWeight: 'bold' },
  bigStatLabel: { fontSize: 14, color: '#94A3B8', marginTop: 8 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-around' },
  gridItem: { alignItems: 'center' },
  gridNumber: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF' },
  gridLabel: { fontSize: 12, color: '#64748B', marginTop: 4 },
  subjectHighlight: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  highlightName: { fontSize: 20, fontWeight: 'bold', color: '#FFFFFF' },
  highlightPercentage: { fontSize: 28, fontWeight: 'bold' },
  highlightTeacher: { fontSize: 14, color: '#94A3B8' },
  warningText: { fontSize: 14, color: '#FF6B6B', marginTop: 12, fontStyle: 'italic' },
  rankItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#334155',
  },
  rankNumber: { fontSize: 18, fontWeight: 'bold', color: '#64748B', width: 40 },
  rankInfo: { flex: 1, marginHorizontal: 12 },
  rankName: { fontSize: 16, fontWeight: '600', color: '#FFFFFF' },
  rankTeacher: { fontSize: 12, color: '#94A3B8', marginTop: 2 },
  rankPercentage: { fontSize: 18, fontWeight: 'bold' },
  reportButton: {
    backgroundColor: '#4ECDC4',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginTop: 10,
    marginBottom: 30,
  },
  reportButtonText: { fontSize: 18, fontWeight: 'bold', color: '#0F172A' },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyEmoji: { fontSize: 64, marginBottom: 20 },
  emptyText: { fontSize: 24, color: '#64748B', fontWeight: 'bold' },
  emptySubtext: { fontSize: 14, color: '#475569', marginTop: 8 },
});
