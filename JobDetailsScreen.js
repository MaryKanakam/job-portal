import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  StatusBar,
  Alert
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function JobDetailsScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const { job } = route.params || {};

  const [hasApplied, setHasApplied] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);

  useEffect(() => {
    const checkAppliedStatus = async () => {
      try {
        const storedJobs = await AsyncStorage.getItem("appliedJobs");
        if (storedJobs) {
          const jobsArr = JSON.parse(storedJobs);
          if (jobsArr.some(j => j.id === job.id)) {
            setHasApplied(true);
          }
        }
        
        const storedSaved = await AsyncStorage.getItem("savedJobs");
        if (storedSaved) {
           const savedArr = JSON.parse(storedSaved);
           if (savedArr.some(j => j.id === job.id)) {
             setHasSaved(true);
           }
        }
      } catch (e) {
        console.error(e);
      }
    };
    if (job) checkAppliedStatus();
  }, [job]);

  const handleApply = async () => {
    try {
      const resume = await AsyncStorage.getItem("resumeName");
      if (!resume) {
        Alert.alert(
          "Resume Required",
          "Please upload a resume in your Profile before applying.",
          [
            { text: "Cancel", style: "cancel" },
            { text: "Go to Profile", onPress: () => navigation.navigate("Home", { screen: "Profile" }) }
          ]
        );
        return;
      }

      const storedJobs = await AsyncStorage.getItem("appliedJobs");
      let jobsArr = storedJobs ? JSON.parse(storedJobs) : [];
      jobsArr.push(job);
      await AsyncStorage.setItem("appliedJobs", JSON.stringify(jobsArr));
      
      setHasApplied(true);
      Alert.alert("Success", "You have successfully applied for this job!");
    } catch (e) {
      console.error(e);
      Alert.alert("Error", "Something went wrong.");
    }
  };

  const handleSaveJob = async () => {
    try {
      const storedSaved = await AsyncStorage.getItem("savedJobs");
      let savedArr = storedSaved ? JSON.parse(storedSaved) : [];
      
      if (hasSaved) {
        // Remove it
        savedArr = savedArr.filter(j => j.id !== job.id);
        setHasSaved(false);
      } else {
        // Add it
        savedArr.push(job);
        setHasSaved(true);
      }
      
      await AsyncStorage.setItem("savedJobs", JSON.stringify(savedArr));
    } catch (e) {
      console.error(e);
    }
  };

  if (!job) {
    return (
      <View style={styles.errorContainer}>
        <Text>No job details found.</Text>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FAFAFA" />
      
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Ionicons name="arrow-back" size={24} color="#1E293B" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Job Details</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={[styles.largeLogoConfig, { backgroundColor: job.logoBg }]}>
            <Text style={styles.largeLogoText}>{job.logoChar}</Text>
          </View>
          <Text style={styles.heroTitle}>{job.title}</Text>
          <Text style={styles.heroCompany}>{job.company}</Text>

          <View style={styles.heroTags}>
            <View style={styles.heroTag}>
              <Ionicons name="location" size={14} color="#EF4444" />
              <Text style={styles.heroTagText}>{job.location}</Text>
            </View>
            <View style={styles.heroTag}>
              <Text style={styles.heroTagText}>{job.type}</Text>
            </View>
          </View>
        </View>

        {/* Highlights Card */}
        <View style={styles.highlightsCard}>
          <View style={styles.highlightItem}>
            <Text style={styles.highlightEmoji}>💰</Text>
            <Text style={styles.highlightLabel}>Salary</Text>
            <Text style={styles.highlightValue}>{job.salary}</Text>
          </View>
          <View style={[styles.highlightItem, styles.highlightBorder]}>
            <Text style={styles.highlightEmoji}>💼</Text>
            <Text style={styles.highlightLabel}>Experience</Text>
            <Text style={styles.highlightValue}>{job.experience}</Text>
          </View>
          <View style={styles.highlightItem}>
            <Text style={styles.highlightEmoji}>📅</Text>
            <Text style={styles.highlightLabel}>Posted</Text>
            <Text style={styles.highlightValue}>{job.posted}</Text>
          </View>
        </View>

        {/* Description Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Job Description</Text>
          <Text style={styles.paragraphText}>
            Join {job.company} as a {job.title} and work on scalable microservices architecture. You will design and implement APIs, databases, and server-side logic for enterprise applications.
          </Text>
        </View>

        {/* Skills Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills Required</Text>
          <View style={styles.skillsContainer}>
            {job.skills.map((skill, index) => (
              <View key={index} style={styles.skillBadge}>
                <Text style={styles.skillText}>{skill}</Text>
              </View>
            ))}
            <View style={styles.skillBadge}>
              <Text style={styles.skillText}>REST APIs</Text>
            </View>
          </View>
        </View>

        {/* Responsibilities */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Key Responsibilities</Text>
          <Text style={styles.bulletText}>• Design and develop high-quality software solutions</Text>
          <Text style={styles.bulletText}>• Collaborate with cross-functional teams to define features</Text>
          <Text style={styles.bulletText}>• Participate in code reviews and maintain code quality</Text>
          <Text style={styles.bulletText}>• Troubleshoot, debug, and optimize application performance</Text>
          <Text style={styles.bulletText}>• Stay up-to-date with emerging trends and technologies</Text>
        </View>

        {/* Perks */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Benefits & Perks</Text>
          <View style={styles.perkGrid}>
            <View style={styles.perkItem}><Text>🏥 Health Insurance</Text></View>
            <View style={styles.perkItem}><Text>🏠 Work from Home</Text></View>
            <View style={styles.perkItem}><Text>📚 Learning Budget</Text></View>
            <View style={styles.perkItem}><Text>🎉 Team Events</Text></View>
            <View style={styles.perkItem}><Text>🕘 Flexible Hours</Text></View>
            <View style={styles.perkItem}><Text>💻 Laptop Provided</Text></View>
          </View>
        </View>

        {/* Bottom Actions */}
        <View style={styles.bottomActions}>
          <TouchableOpacity 
            style={[styles.saveBtn, hasSaved && { backgroundColor: '#FEE2E2', borderColor: '#FCA5A5' }]}
            onPress={handleSaveJob}
          >
            <Ionicons name={hasSaved ? "heart" : "heart-outline"} size={20} color="#EF4444" style={{ marginRight: 8 }} />
            <Text style={[styles.saveBtnText, hasSaved && { color: '#EF4444' }]}>{hasSaved ? "Saved" : "Save"}</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.applyLargeBtn, hasApplied && { backgroundColor: '#059669' }]} 
            onPress={hasApplied ? null : handleApply}
            disabled={hasApplied}
            activeOpacity={hasApplied ? 1 : 0.7}
          >
            <Ionicons name={hasApplied ? "checkmark" : "paper-plane"} size={20} color="#fff" style={{ marginRight: 8 }} />
            <Text style={styles.applyLargeBtnText}>{hasApplied ? "Applied" : "Apply Now"}</Text>
          </TouchableOpacity>
        </View>

        <TouchableOpacity style={styles.shareBtn}>
          <Text style={styles.shareBtnText}>📬 Share this Job</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#FAFAFA' },
  errorContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
    backgroundColor: '#FAFAFA',
  },
  headerTitle: { color: '#1E293B', fontSize: 18, fontWeight: 'bold' },
  backBtn: { padding: 5 },
  scrollContent: {
    backgroundColor: '#FAFAFA',
    paddingTop: 15,
    paddingHorizontal: 20,
    paddingBottom: 40,
    minHeight: '100%',
  },
  heroSection: { alignItems: 'center', marginBottom: 20 },
  largeLogoConfig: {
    width: 80,
    height: 80,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 15,
  },
  largeLogoText: { color: '#fff', fontSize: 32, fontWeight: 'bold' },
  heroTitle: { fontSize: 22, fontWeight: 'bold', color: '#1E293B', marginBottom: 5 },
  heroCompany: { fontSize: 16, color: '#64748B', marginBottom: 15 },
  heroTags: { flexDirection: 'row' },
  heroTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#334155',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    marginHorizontal: 5,
  },
  heroTagText: { color: '#fff', fontSize: 13, marginLeft: 4, fontWeight: '600' },
  highlightsCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 16,
    paddingVertical: 20,
    marginBottom: 20,
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  highlightItem: { flex: 1, alignItems: 'center' },
  highlightBorder: { borderLeftWidth: 1, borderRightWidth: 1, borderColor: '#F1F5F9' },
  highlightEmoji: { fontSize: 24, marginBottom: 5 },
  highlightLabel: { fontSize: 12, color: '#94A3B8', marginBottom: 5 },
  highlightValue: { fontSize: 14, fontWeight: 'bold', color: '#1E293B' },
  section: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    elevation: 1,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
  },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: '#1E293B', marginBottom: 15 },
  paragraphText: { fontSize: 15, color: '#475569', lineHeight: 24 },
  skillsContainer: { flexDirection: 'row', flexWrap: 'wrap' },
  skillBadge: {
    backgroundColor: '#ECFDF5',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    marginRight: 10,
    marginBottom: 10,
  },
  skillText: { color: '#059669', fontWeight: '600' },
  bulletText: { fontSize: 15, color: '#475569', lineHeight: 28, marginBottom: 8 },
  perkGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  perkItem: { width: '48%', marginBottom: 15 },
  bottomActions: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 15 },
  saveBtn: {
    flexDirection: 'row',
    backgroundColor: '#EFF6FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: '35%',
  },
  saveBtnText: { color: '#2563EB', fontWeight: 'bold', fontSize: 16 },
  applyLargeBtn: {
    flexDirection: 'row',
    backgroundColor: '#4F46E5',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    width: '60%',
  },
  applyLargeBtnText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
  shareBtn: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    marginBottom: 20,
  },
  shareBtnText: { color: '#475569', fontWeight: 'bold', fontSize: 16 },
});
