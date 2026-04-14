import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  FlatList,
  StyleSheet,
  TouchableOpacity,
  StatusBar,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation, useIsFocused } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function AppliedJobsScreen() {
  const navigation = useNavigation();
  const isFocused = useIsFocused();
  const [appliedJobs, setAppliedJobs] = useState([]);

  useEffect(() => {
    if (isFocused) {
      loadAppliedJobs();
    }
  }, [isFocused]);

  const loadAppliedJobs = async () => {
    try {
      const storedJobs = await AsyncStorage.getItem("appliedJobs");
      if (storedJobs) {
        setAppliedJobs(JSON.parse(storedJobs).reverse()); // Newest first
      }
    } catch (error) {
      console.error("Failed to load applied jobs", error);
    }
  };

  const JobLogo = ({ item }) => {

    
    const fallbacks = [
      'https://res.cloudinary.com/dhalkrwvw/image/upload/f_auto,q_auto/microsoft_eyxwyh',
      'https://res.cloudinary.com/dhalkrwvw/image/upload/v1776056250/Zoho-logo_sv2ici.png',
      'https://res.cloudinary.com/dhalkrwvw/image/upload/v1776056239/amazon_tqwujv.png',
      'https://res.cloudinary.com/dhalkrwvw/image/upload/v1776062223/GOOGLE_bisizf.png',
      'https://res.cloudinary.com/dhalkrwvw/image/upload/v1776062216/META_gls122.jpg',
      'https://res.cloudinary.com/dhalkrwvw/image/upload/v1776062150/jp_morgN_guwu27.png',
      'https://res.cloudinary.com/dhalkrwvw/image/upload/v1776062087/walmart_l8juxi.png',
      'https://res.cloudinary.com/dhalkrwvw/image/upload/v1776062080/presidio_fd82gw.png',
      'https://res.cloudinary.com/dhalkrwvw/image/upload/v1776062072/accenture_g6gdaf.png'
    ];
    const idx = item.company ? item.company.length % fallbacks.length : 0;

    return (
      <Image 
        source={{ uri: fallbacks[idx] }} 
        style={[styles.logoIcon, { backgroundColor: '#fff' }]}
        resizeMode="contain"
      />
    );
  };

  const renderJobCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.card} 
      activeOpacity={0.9}
      onPress={() => navigation.navigate('JobDetails', { job: item })}
    >
      <View style={styles.cardContent}>
        <View style={styles.logoWrapper}>
          <JobLogo item={item} />
        </View>
        <View style={styles.jobDetails}>
          <Text style={styles.jobTitle}>{item.title}</Text>
          <Text style={styles.companyName}>{item.company}</Text>
          
          <Text style={styles.locationText}>{item.location}</Text>
          <Text style={styles.salaryText}>{item.salary}</Text>
          
          <View style={styles.appliedBtn}>
            <Ionicons name="checkmark-circle" size={14} color="#fff" style={{ marginRight: 4 }} />
            <Text style={styles.appliedBtnText}>Applied</Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFF" />
      
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <TouchableOpacity onPress={() => navigation.openDrawer()}>
            <Ionicons name="menu-outline" size={28} color="#1E293B" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Applied Jobs</Text>
        </View>
      </View>

      <View style={styles.container}>
        {appliedJobs.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={64} color="#CBD5E1" />
            <Text style={styles.emptyTitle}>No Applications Yet</Text>
            <Text style={styles.emptySubtitle}>Start exploring and apply to your dream jobs to see them here.</Text>
            <TouchableOpacity style={styles.exploreBtn} onPress={() => navigation.navigate('Dashboard')}>
              <Text style={styles.exploreBtnText}>Explore Jobs</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <FlatList
            data={appliedJobs}
            keyExtractor={(item, index) => item.id ? item.id.toString() + index : index.toString()}
            renderItem={renderJobCard}
            contentContainerStyle={{ paddingBottom: 20 }}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FAFAFA',
  },
  header: {
    backgroundColor: '#FAFAFA',
    paddingHorizontal: 20,
    paddingVertical: 15,
    paddingTop: 50,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#1E293B',
    fontSize: 18,
    fontWeight: '600',
    marginLeft: 15,
  },
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 30,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1E293B',
    marginTop: 15,
    marginBottom: 10,
  },
  emptySubtitle: {
    fontSize: 14,
    color: '#64748B',
    textAlign: 'center',
    lineHeight: 20,
    marginBottom: 30,
  },
  exploreBtn: {
    backgroundColor: '#4F46E5',
    paddingVertical: 12,
    paddingHorizontal: 25,
    borderRadius: 8,
  },
  exploreBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 16,
  },
  card: {
    backgroundColor: '#fff',
    paddingVertical: 15,
    paddingHorizontal: 15,
    borderRadius: 12,
    marginBottom: 15,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  cardContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  logoWrapper: {
    marginRight: 15,
    marginTop: 5,
  },
  logoIcon: {
    width: 45,
    height: 45,
    borderRadius: 22.5,
    justifyContent: 'center',
    alignItems: 'center',
  },
  logoText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  jobDetails: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1E293B',
  },
  companyName: {
    fontSize: 13,
    color: '#64748B',
    marginTop: 2,
    marginBottom: 6,
  },
  locationText: {
    fontSize: 12,
    color: '#64748B',
    marginBottom: 2,
  },
  salaryText: {
    fontSize: 12,
    color: '#1E293B',
    marginBottom: 10,
  },
  appliedBtn: {
    flexDirection: 'row',
    backgroundColor: '#059669',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignSelf: 'flex-start',
    alignItems: 'center',
  },
  appliedBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
});
