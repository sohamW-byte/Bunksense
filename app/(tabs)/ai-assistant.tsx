// app/(tabs)/ai-assistant.tsx
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';
import { useAuth } from '../../hooks/useAuth';
import { aiService } from '../../services/aiService';
import firestoreService from "../../services/firestoreService";
import { Subject } from '../../types';

export default function AIAssistant() {
  const { user } = useAuth();
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeFeature, setActiveFeature] = useState<string | null>(null);
  const [aiResponse, setAiResponse] = useState<string>('');
  const [chatMessage, setChatMessage] = useState('');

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

  const handleFeature = async (feature: string) => {
    if (subjects.length === 0) {
      Alert.alert('No Data', 'Add subjects first to use AI features!');
      return;
    }

    setLoading(true);
    setActiveFeature(feature);
    setAiResponse('');

    let result;
    switch (feature) {
      case 'study-plan':
        result = await aiService.generateStudyPlan(subjects);
        break;
      case 'predictions':
        result = await aiService.predictAttendance(subjects);
        break;
      case 'recommendations':
        result = await aiService.getSubjectRecommendations(subjects);
        break;
      case 'motivation':
        const overallPercentage = subjects.reduce((sum, s) => sum + s.classesAttended, 0) /
          subjects.reduce((sum, s) => sum + s.totalClassesInMonth, 0) * 100;
        result = await aiService.getMotivationalMessage(overallPercentage, subjects);
        break;
      default:
        result = { success: false, error: 'Unknown feature' };
    }

    setLoading(false);

    if (result.success) {
      setAiResponse(result.text || '');
    } else {
      Alert.alert('Error', result.error || 'Failed to get AI response');
      setActiveFeature(null);
    }
  };

  const handleChat = async () => {
    if (!chatMessage.trim()) return;

    if (subjects.length === 0) {
      Alert.alert('No Data', 'Add subjects first!');
      return;
    }

    setLoading(true);
    const result = await aiService.chatWithAI(chatMessage, subjects);
    setLoading(false);

    if (result.success) {
      setAiResponse(result.text || '');
      setChatMessage('');
    } else {
      Alert.alert('Error', 'Failed to get response');
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.header}>
        <Text style={styles.title}>AI Assistant 🤖</Text>
        <Text style={styles.subtitle}>Your personal attendance coach</Text>
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.featuresGrid}>
          <TouchableOpacity
            style={[styles.featureCard, activeFeature === 'study-plan' && styles.activeCard]}
            onPress={() => handleFeature('study-plan')}
            disabled={loading}
          >
            <Text style={styles.featureIcon}>📅</Text>
            <Text style={styles.featureTitle}>Study Plan</Text>
            <Text style={styles.featureDesc}>Get personalized schedule</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.featureCard, activeFeature === 'predictions' && styles.activeCard]}
            onPress={() => handleFeature('predictions')}
            disabled={loading}
          >
            <Text style={styles.featureIcon}>🔮</Text>
            <Text style={styles.featureTitle}>Predictions</Text>
            <Text style={styles.featureDesc}>Will you meet targets?</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.featureCard, activeFeature === 'recommendations' && styles.activeCard]}
            onPress={() => handleFeature('recommendations')}
            disabled={loading}
          >
            <Text style={styles.featureIcon}>🎯</Text>
            <Text style={styles.featureTitle}>Priority List</Text>
            <Text style={styles.featureDesc}>Which subjects to focus</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.featureCard, activeFeature === 'motivation' && styles.activeCard]}
            onPress={() => handleFeature('motivation')}
            disabled={loading}
          >
            <Text style={styles.featureIcon}>💪</Text>
            <Text style={styles.featureTitle}>Motivation</Text>
            <Text style={styles.featureDesc}>Get pumped up!</Text>
          </TouchableOpacity>
        </View>

        {loading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="large" color="#4ECDC4" />
            <Text style={styles.loadingText}>AI is thinking... 🤔</Text>
          </View>
        )}

        {aiResponse && !loading && (
          <View style={styles.responseCard}>
            <Text style={styles.responseTitle}>
              {activeFeature === 'study-plan' && '📅 Your Study Plan'}
              {activeFeature === 'predictions' && '🔮 AI Predictions'}
              {activeFeature === 'recommendations' && '🎯 Priority List'}
              {activeFeature === 'motivation' && '💪 Motivational Message'}
              {activeFeature === 'chat' && '🤖 AI Response'}
            </Text>
            <Text style={styles.responseText}>{aiResponse}</Text>
          </View>
        )}

        <View style={styles.chatSection}>
          <Text style={styles.chatTitle}>💬 Chat with AI</Text>
          <View style={styles.chatInputContainer}>
            <TextInput
              style={styles.chatInput}
              placeholder="Ask me anything about your attendance..."
              placeholderTextColor="#64748B"
              value={chatMessage}
              onChangeText={setChatMessage}
              multiline
            />
            <TouchableOpacity
              style={styles.sendButton}
              onPress={handleChat}
              disabled={loading || !chatMessage.trim()}
            >
              <Text style={styles.sendButtonText}>Send</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  header: {
    padding: 20,
    paddingTop: 60,
    backgroundColor: '#1E293B',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  subtitle: {
    fontSize: 14,
    color: '#94A3B8',
    marginTop: 5,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  featuresGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  featureCard: {
    width: '48%',
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  activeCard: {
    borderColor: '#4ECDC4',
  },
  featureIcon: {
    fontSize: 40,
    marginBottom: 10,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 5,
  },
  featureDesc: {
    fontSize: 12,
    color: '#94A3B8',
    textAlign: 'center',
  },
  loadingContainer: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    fontSize: 16,
    color: '#94A3B8',
    marginTop: 16,
  },
  responseCard: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    borderLeftWidth: 4,
    borderLeftColor: '#4ECDC4',
  },
  responseTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 12,
  },
  responseText: {
    fontSize: 15,
    color: '#E2E8F0',
    lineHeight: 24,
  },
  chatSection: {
    marginTop: 20,
  },
  chatTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
    marginBottom: 16,
  },
  chatInputContainer: {
    backgroundColor: '#1E293B',
    borderRadius: 16,
    padding: 16,
  },
  chatInput: {
    backgroundColor: '#0F172A',
    borderRadius: 12,
    padding: 16,
    color: '#FFFFFF',
    fontSize: 16,
    minHeight: 80,
    marginBottom: 12,
  },
  sendButton: {
    backgroundColor: '#4ECDC4',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
  },
  sendButtonText: {
    color: '#0F172A',
    fontSize: 16,
    fontWeight: 'bold',
  },
});