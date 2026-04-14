import React, { useState } from 'react';
import {
  View,
  Text,
  FlatList,
  TextInput,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Image
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';

export default function DashboardScreen() {
  const [search, setSearch] = useState('');
  const [activeFilter, setActiveFilter] = useState('All');
  const navigation = useNavigation();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Parse color string based on character 
  const getLogoColors = (name) => {
    const charCode = name.charCodeAt(0) % 5;
    const colors = ['#0284C7', '#7C3AED', '#EA4335', '#059669', '#D97706'];
    return colors[charCode] || colors[0];
  }

  const cleanCompanyName = (name) => {
    return name.toLowerCase().replace(/[^a-z0-9]/g, '').replace(/(inc|llc|ltd|gmbh|co)$/g, '');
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

  React.useEffect(() => {
    const fetchRealJobs = async () => {
      try {
        const response = await fetch('https://www.arbeitnow.com/api/job-board-api', {
          headers: {
            'x-api-key': 'pub_715521450db09d111e94483f604c0b9cba99c399941dc73d6ed21c7173b0fa9c'
          }
        });
        const json = await response.json();
        const apiJobs = json.data.slice(0, 50).map(j => ({
          id: j.slug,
          title: j.title,
          company: j.company_name,
          location: j.location || 'Remote',
          experience: 'Any', // API doesn't specify deeply
          salary: 'Based on Exp',
          type: j.job_types && j.job_types.length > 0 ? j.job_types[0] : (j.remote ? 'Remote' : 'Full Time'),
          posted: new Date(j.created_at * 1000).toLocaleDateString(),
          logoChar: j.company_name.substring(0, 1).toUpperCase(),
          logoBg: getLogoColors(j.company_name),
          logoUrl: `https://logo.clearbit.com/${cleanCompanyName(j.company_name)}.com`,
          skills: j.tags ? j.tags.slice(0, 3) : ['Tech', 'Hiring'],
          description: j.description
        }));
        setJobs(apiJobs);
      } catch (error) {
        console.error("Error fetching jobs:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchRealJobs();
  }, []);

  const filters = ['All', 'Full Time', 'Internship', 'Remote'];

  const filteredJobs = jobs.filter(job => {
    const matchSearch = job.title.toLowerCase().includes(search.toLowerCase()) || job.company.toLowerCase().includes(search.toLowerCase());
    const matchFilter = activeFilter === 'All' || job.type === activeFilter;
    return matchSearch && matchFilter;
  });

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
          
          <TouchableOpacity style={styles.applyBtn} onPress={() => navigation.navigate('JobDetails', { job: item })}>
            <Text style={styles.applyBtnText}>Apply Now</Text>
          </TouchableOpacity>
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
          <Text style={styles.headerTitle}>Dashboard</Text>
        </View>
      </View>

      <View style={styles.container}>
        {/* Welcome Section */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeText}>Welcome 👋</Text>
          <Text style={styles.subtext}>Find your dream job</Text>
        </View>

        {/* Search */}
        <View style={styles.searchContainer}>
          <TextInput
            placeholder="Search jobs..."
            placeholderTextColor="#94A3B8"
            style={styles.searchInput}
            value={search}
            onChangeText={setSearch}
          />
        </View>

        {/* List */}
        {loading ? (
          <ActivityIndicator size="large" color="#4F46E5" style={{ marginTop: 50 }} />
        ) : (
          <FlatList
            data={filteredJobs}
            keyExtractor={(item) => item.id}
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
  },
  welcomeSection: {
    marginTop: 10,
    marginBottom: 20,
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1E293B',
    marginBottom: 4,
  },
  subtext: {
    fontSize: 14,
    color: '#64748B',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    marginBottom: 20,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: '#1E293B',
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
  applyBtn: {
    backgroundColor: '#4F46E5',
    paddingVertical: 6,
    paddingHorizontal: 16,
    borderRadius: 6,
    alignSelf: 'flex-start',
  },
  applyBtnText: {
    color: '#fff',
    fontWeight: 'bold',
    fontSize: 12,
  },
});