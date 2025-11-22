// app/(tabs)/subjects.tsx
import React, { useEffect, useState } from 'react';
import {
  Alert,
  Modal,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import firestoreService from '../../services/firestoreService';
import { Subject } from '../../types';
import { attendanceCalculations } from '../../utils/calculations';

const COLORS = ['#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A', '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2'];

export default function Subjects() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [loading, setLoading] = useState(true);
  
  const [formData, setFormData] = useState({
    name: '',
    teacherName: '',
    totalClassesInMonth: '',
    classesAttended: '',
    targetPercentage: '75',
  });

  const loadSubjects = async () => {
    if (!user) {
      console.log('❌ No user');
      setLoading(false);
      return;
    }
    
    console.log('🔥 Loading subjects for:', user.uid);
    const result = await firestoreService.getSubjects(user.uid);
    
    if (result.success && result.data) {
      console.log('✅ Loaded:', result.data.length, 'subjects');
      setSubjects(result.data);
    } else {
      console.log('❌ Failed:', result.error);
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

  const handleAddSubject = async () => {
    if (!user) {
      Alert.alert('Error', 'Not logged in!');
      return;
    }

    const totalClasses = parseInt(formData.totalClassesInMonth) || 0;
    const attended = parseInt(formData.classesAttended) || 0;
    const target = parseInt(formData.targetPercentage) || 75;

    if (!formData.name.trim() || !formData.teacherName.trim()) {
      Alert.alert('Error', 'Fill all fields!');
      return;
    }

    if (totalClasses <= 0) {
      Alert.alert('Error', 'Total classes must be > 0!');
      return;
    }

    if (attended > totalClasses) {
      Alert.alert('Error', 'Attended cannot exceed total!');
      return;
    }

    const subjectData = {
      name: formData.name.trim(),
      teacherName: formData.teacherName.trim(),
      totalClassesInMonth: totalClasses,
      classesAttended: attended,
      targetPercentage: target,
      color: COLORS[subjects.length % COLORS.length],
    };

    console.log('🔥 Adding:', subjectData);
    const result = await firestoreService.addSubject(user.uid, subjectData);
    
    if (result.success) {
      setShowModal(false);
      setFormData({
        name: '',
        teacherName: '',
        totalClassesInMonth: '',
        classesAttended: '',
        targetPercentage: '75',
      });
      
      await loadSubjects();
      Alert.alert('Success', 'Subject added! 🎉');
    } else {
      Alert.alert('Error', result.error || 'Failed!');
    }
  };

  const handleDeleteSubject = (subjectId: string, subjectName: string) => {
    Alert.alert(
      'Delete Subject',
      `Delete "${subjectName}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            const result = await firestoreService.deleteSubject(subjectId);
            if (result.success) {
              Alert.alert('Deleted!');
              await loadSubjects();
            } else {
              Alert.alert('Error', 'Failed to delete');
            }
          },
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>My Subjects 📚</Text>
          <Text style={styles.subtitle}>
            {loading ? 'Loading...' : `${subjects.length} subjects tracked`}
          </Text>
        </View>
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
            <Text style={styles.emptySubtext}>Tap + to add your first subject</Text>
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
                  <View style={styles.cardTitleContainer}>
                    <Text style={styles.subjectName}>{subject.name}</Text>
                    <Text style={styles.teacherName}>Prof. {subject.teacherName}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => handleDeleteSubject(subject.id, subject.name)}
                    style={styles.deleteButton}
                  >
                    <Text style={styles.deleteIcon}>🗑️</Text>
                  </TouchableOpacity>
                </View>

                <View style={styles.percentageContainer}>
                  <Text style={[styles.percentageText, { color: stats.color }]}>
                    {stats.currentPercentage.toFixed(1)}%
                  </Text>
                  <Text style={styles.percentageLabel}>Current Attendance</Text>
                </View>

                <View style={styles.statsGrid}>
                  <View style={styles.statBox}>
                    <Text style={styles.statNumber}>{subject.totalClassesInMonth}</Text>
                    <Text style={styles.statLabel}>Total</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={[styles.statNumber, { color: '#4ECDC4' }]}>
                      {subject.classesAttended}
                    </Text>
                    <Text style={styles.statLabel}>Attended</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={[styles.statNumber, { color: '#FF6B6B' }]}>
                      {stats.missed}
                    </Text>
                    <Text style={styles.statLabel}>Missed</Text>
                  </View>
                  <View style={styles.statBox}>
                    <Text style={[styles.statNumber, { color: '#FFA07A' }]}>
                      {stats.remaining}
                    </Text>
                    <Text style={styles.statLabel}>Remaining</Text>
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
                  <Text style={styles.targetText}>Target: {subject.targetPercentage}%</Text>
                </View>

                {stats.isOnTrack ? (
                  <Text style={styles.predictionGood}>
                    ✅ You can miss {stats.canMiss} more {stats.canMiss === 1 ? 'class' : 'classes'}!
                  </Text>
                ) : (
                  <Text style={styles.predictionBad}>
                    ⚠️ Attend next {stats.needed} {stats.needed === 1 ? 'class' : 'classes'} to reach {subject.targetPercentage}%
                  </Text>
                )}
              </View>
            );
          })
        )}
      </ScrollView>

      <TouchableOpacity style={styles.fab} onPress={() => setShowModal(true)}>
        <Text style={styles.fabText}>+</Text>
      </TouchableOpacity>

      <Modal visible={showModal} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add New Subject 📚</Text>

            <TextInput
              style={styles.input}
              placeholder="Subject Name"
              placeholderTextColor="#64748B"
              value={formData.name}
              onChangeText={(text) => setFormData({ ...formData, name: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Teacher Name"
              placeholderTextColor="#64748B"
              value={formData.teacherName}
              onChangeText={(text) => setFormData({ ...formData, teacherName: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Total Classes (e.g., 60)"
              placeholderTextColor="#64748B"
              keyboardType="number-pad"
              value={formData.totalClassesInMonth}
              onChangeText={(text) => setFormData({ ...formData, totalClassesInMonth: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Classes Attended (e.g., 45)"
              placeholderTextColor="#64748B"
              keyboardType="number-pad"
              value={formData.classesAttended}
              onChangeText={(text) => setFormData({ ...formData, classesAttended: text })}
            />

            <TextInput
              style={styles.input}
              placeholder="Target % (default 75)"
              placeholderTextColor="#64748B"
              keyboardType="number-pad"
              value={formData.targetPercentage}
              onChangeText={(text) => setFormData({ ...formData, targetPercentage: text })}
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, styles.cancelButton]}
                onPress={() => setShowModal(false)}
              >
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, styles.addButton]}
                onPress={handleAddSubject}
              >
                <Text style={styles.addButtonText}>Add</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0F172A' },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 20, paddingTop: 60, backgroundColor: '#1E293B' },
  title: { fontSize: 32, fontWeight: 'bold', color: '#FFFFFF' },
  subtitle: { fontSize: 14, color: '#94A3B8', marginTop: 5 },
  scrollView: { flex: 1, padding: 20 },
  card: { backgroundColor: '#1E293B', borderRadius: 20, padding: 20, marginBottom: 16, borderLeftWidth: 5, shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 8, elevation: 5 },
  cardHeader: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
  cardTitleContainer: { flex: 1 },
  subjectName: { fontSize: 22, fontWeight: 'bold', color: '#FFFFFF' },
  teacherName: { fontSize: 14, color: '#94A3B8', marginTop: 4 },
  deleteButton: { padding: 5 },
  deleteIcon: { fontSize: 22 },
  percentageContainer: { alignItems: 'center', marginVertical: 20 },
  percentageText: { fontSize: 48, fontWeight: 'bold' },
  percentageLabel: { fontSize: 12, color: '#94A3B8', marginTop: 5 },
  statsGrid: { flexDirection: 'row', justifyContent: 'space-around', marginBottom: 20 },
  statBox: { alignItems: 'center' },
  statNumber: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF' },
  statLabel: { fontSize: 11, color: '#64748B', marginTop: 4 },
  progressBarContainer: { marginBottom: 16 },
  progressBar: { height: 10, backgroundColor: '#334155', borderRadius: 10, overflow: 'hidden', marginBottom: 8 },
  progressFill: { height: '100%', borderRadius: 10 },
  targetText: { fontSize: 12, color: '#64748B', textAlign: 'right' },
  predictionGood: { fontSize: 14, color: '#4ECDC4', textAlign: 'center', fontWeight: '600' },
  predictionBad: { fontSize: 14, color: '#FF6B6B', textAlign: 'center', fontWeight: '600' },
  fab: { position: 'absolute', bottom: 30, right: 20, width: 60, height: 60, borderRadius: 30, backgroundColor: '#4ECDC4', justifyContent: 'center', alignItems: 'center', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 8, elevation: 8 },
  fabText: { fontSize: 32, color: '#0F172A', fontWeight: 'bold' },
  emptyState: { alignItems: 'center', marginTop: 100 },
  emptyEmoji: { fontSize: 64, marginBottom: 20 },
  emptyText: { fontSize: 24, color: '#64748B', fontWeight: 'bold' },
  emptySubtext: { fontSize: 14, color: '#475569', marginTop: 8 },
  modalOverlay: { flex: 1, backgroundColor: 'rgba(0, 0, 0, 0.85)', justifyContent: 'center', padding: 20 },
  modalContent: { backgroundColor: '#1E293B', borderRadius: 24, padding: 24 },
  modalTitle: { fontSize: 24, fontWeight: 'bold', color: '#FFFFFF', marginBottom: 20, textAlign: 'center' },
  input: { backgroundColor: '#0F172A', borderRadius: 12, padding: 16, color: '#FFFFFF', fontSize: 16, marginBottom: 12, borderWidth: 1, borderColor: '#334155' },
  modalButtons: { flexDirection: 'row', marginTop: 20 },
  modalButton: { flex: 1, padding: 16, borderRadius: 12, alignItems: 'center', marginHorizontal: 6 },
  cancelButton: { backgroundColor: '#334155' },
  cancelButtonText: { color: '#94A3B8', fontSize: 16, fontWeight: '600' },
  addButton: { backgroundColor: '#4ECDC4' },
  addButtonText: { color: '#0F172A', fontSize: 16, fontWeight: 'bold' },
});