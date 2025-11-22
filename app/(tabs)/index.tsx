// app/(tabs)/index.tsx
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

export default function Dashboard() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadSubjects = async () => {
    if (!user) {
      setLoading(false);
      return;
    }

    const result = await firestoreService.getSubjects(user.uid);

    if (result.success && result.data) {
      setSubjects(result.data);
    }

    setLoading(false);
  };

  useEffect(() => {
    loadSubjects();
  }, [user]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadSubjects();
    setRefreshing(false);
  };

  // UPDATED FUNCTION
  const markAttendance = async (subjectId: string, isPresent: boolean) => {
    const subject = subjects.find((s) => s.id === subjectId);
    if (!subject) return;

    const newAttended = isPresent
      ? subject.classesAttended + 1
      : Math.max(subject.classesAttended - 1, 0);

    if (newAttended > subject.totalClassesInMonth) {
      Alert.alert('Error', 'Cannot exceed total classes!');
      return;
    }

    const result = await firestoreService.updateAttendance(
      subjectId,
      newAttended,
      user!.uid
    );

    if (result.success) {
      await loadSubjects();
      Alert.alert('Success', isPresent ? 'Marked Present! 🎉' : 'Marked Absent 😔');
    } else {
      Alert.alert('Error', 'Failed to mark attendance');
    }
  };

  const calculateOverallPercentage = () => {
    if (subjects.length === 0) return 0;

    const totalAttended = subjects.reduce((sum, s) => sum + s.classesAttended, 0);
    const totalClasses = subjects.reduce((sum, s) => sum + s.totalClassesInMonth, 0);

    return totalClasses > 0 ? (totalAttended / totalClasses) * 100 : 0;
  };

  const overallPercentage = calculateOverallPercentage();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>Hey, {user?.displayName || 'Student'}! 👋</Text>
        <Text style={styles.subGreeting}>Time to track that attendance</Text>
      </View>

      <View style={styles.overallCard}>
        <Text style={styles.overallLabel}>Overall Attendance</Text>
        <Text
          style={[
            styles.overallPercentage,
            { color: attendanceCalculations.getStatusColor(overallPercentage) },
          ]}
        >
          {overallPercentage.toFixed(1)}%
        </Text>
        <Text style={styles.overallMessage}>
          {attendanceCalculations.getMessage(overallPercentage)}
        </Text>
      </View>

      <ScrollView
        style={styles.scrollView}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor="#4ECDC4" />
        }
      >
        {loading ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyText}>Loading...</Text>
          </View>
        ) : subjects.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>📚</Text>
            <Text style={styles.emptyText}>No subjects yet!</Text>
            <Text style={styles.emptySubtext}>Go to "Subjects" tab to add one</Text>
          </View>
        ) : (
          subjects.map((subject) => {
            const stats = attendanceCalculations.getDetailedStatus(
              subject.classesAttended,
              subject.totalClassesInMonth,
              subject.targetPercentage
            );

            return (
              <View key={subject.id} style={[styles.card, { borderLeftColor: subject.color }]}>
                <View style={styles.cardHeader}>
                  <View>
                    <Text style={styles.subjectName}>{subject.name}</Text>
                    <Text style={styles.teacherName}>Prof. {subject.teacherName}</Text>
                  </View>

                  <View style={[styles.percentageBadge, { backgroundColor: stats.color }]}>
                    <Text style={styles.percentageText}>{stats.currentPercentage.toFixed(1)}%</Text>
                  </View>
                </View>

                <View style={styles.statsRow}>
                  <View style={styles.stat}>
                    <Text style={styles.statNumber}>{subject.totalClassesInMonth}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                  </View>

                  <View style={styles.stat}>
                    <Text style={[styles.statNumber, { color: '#4ECDC4' }]}>
                      {subject.classesAttended}
                    </Text>
                    <Text style={styles.statLabel}>Attended</Text>
                  </View>

                  <View style={styles.stat}>
                    <Text style={[styles.statNumber, { color: '#FF6B6B' }]}>
                      {stats.missed}
                    </Text>
                    <Text style={styles.statLabel}>Missed</Text>
                  </View>

                  <View style={styles.stat}>
                    <Text style={[styles.statNumber, { color: '#FFA07A' }]}>
                      {stats.remaining}
                    </Text>
                    <Text style={styles.statLabel}>Left</Text>
                  </View>
                </View>

                <View style={styles.progressBarContainer}>
                  <View style={styles.progressBar}>
                    <View
                      style={[
                        styles.progressFill,
                        {
                          width: `${Math.min(stats.currentPercentage, 100)}%`,
                          backgroundColor: stats.color,
                        },
                      ]}
                    />
                  </View>
                </View>

                {stats.isOnTrack ? (
                  <Text style={styles.predictionGood}>
                    😎 You can miss {stats.canMiss} more {stats.canMiss === 1 ? 'class' : 'classes'}!
                  </Text>
                ) : (
                  <Text style={styles.predictionBad}>
                    ⚠️ Attend next {stats.needed}{' '}
                    {stats.needed === 1 ? 'class' : 'classes'} to reach {subject.targetPercentage}%
                  </Text>
                )}

                <View style={styles.buttonRow}>
                  <TouchableOpacity
                    style={[styles.actionButton, styles.presentButton]}
                    onPress={() => markAttendance(subject.id, true)}
                  >
                    <Text style={styles.buttonText}>✓ Present</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[styles.actionButton, styles.absentButton]}
                    onPress={() => markAttendance(subject.id, false)}
                  >
                    <Text style={styles.buttonText}>✕ Absent</Text>
                  </TouchableOpacity>
                </View>
              </View>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: { padding: 20, paddingTop: 60, backgroundColor: '#1E293B' },
  greeting: { fontSize: 28, fontWeight: 'bold', color: '#FFFFFF' },
  subGreeting: { fontSize: 14, color: '#94A3B8', marginTop: 5 },
  overallCard: {
    margin: 20,
    padding: 24,
    backgroundColor: '#1E293B',
    borderRadius: 20,
    alignItems: 'center',
    elevation: 8,
  },
  overallLabel: { fontSize: 14, color: '#94A3B8', marginBottom: 8 },
  overallPercentage: { fontSize: 56, fontWeight: 'bold' },
  overallMessage: { fontSize: 16, color: '#94A3B8', marginTop: 8, fontStyle: 'italic' },
  scrollView: { flex: 1, paddingHorizontal: 20 },
  card: {
    backgroundColor: '#1E293B',
    borderRadius: 20,
    padding: 20,
    marginBottom: 16,
    borderLeftWidth: 5,
    elevation: 5,
  },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  subjectName: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
  teacherName: { fontSize: 14, color: '#94A3B8', marginTop: 4 },
  percentageBadge: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 20 },
  percentageText: { fontSize: 16, fontWeight: 'bold', color: '#0F172A' },
  statsRow: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 16 },
  stat: { alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' },
  statLabel: { fontSize: 11, color: '#64748B', marginTop: 4 },
  progressBarContainer: { marginBottom: 16 },
  progressBar: { height: 8, backgroundColor: '#334155', borderRadius: 10, overflow: 'hidden' },
  progressFill: { height: '100%', borderRadius: 10 },
  predictionGood: { fontSize: 14, color: '#4ECDC4', textAlign: 'center', marginBottom: 16 },
  predictionBad: { fontSize: 14, color: '#FF6B6B', textAlign: 'center', marginBottom: 16 },
  buttonRow: { flexDirection: 'row' },
  actionButton: { flex: 1, padding: 14, borderRadius: 12, alignItems: 'center', marginHorizontal: 6 },
  presentButton: { backgroundColor: '#4ECDC4' },
  absentButton: { backgroundColor: '#FF6B6B' },
  buttonText: { fontSize: 16, fontWeight: 'bold', color: '#0F172A' },
  emptyState: { alignItems: 'center', marginTop: 80 },
  emptyEmoji: { fontSize: 64, marginBottom: 20 },
  emptyText: { fontSize: 24, color: '#64748B', fontWeight: 'bold' },
  emptySubtext: { fontSize: 14, color: '#475569', marginTop: 8 },
});
