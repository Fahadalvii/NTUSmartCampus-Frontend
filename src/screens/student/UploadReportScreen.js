import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Platform, StatusBar, Image, Alert } from 'react-native';
import { FontAwesome5, Ionicons, Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import useAuthStore from '../../store/authStore';
import api from '../../services/api';

const UploadReportScreen = ({ navigation }) => {
  const { user } = useAuthStore();
  const [selectedFile, setSelectedFile] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);

  const handleSelectFile = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission needed', 'Please allow camera roll access to upload reports.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled) {
      const asset = result.assets[0];
      setSelectedFile({
        uri: asset.uri,
        name: asset.fileName || `Report-${Date.now()}.jpg`,
        type: asset.mimeType || 'image/jpeg',
        date: new Date().toLocaleDateString()
      });
      setResults(null);
    }
  };

  const removeFile = () => {
    setSelectedFile(null);
    setResults(null);
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setIsAnalyzing(true);
    
    try {
      const formData = new FormData();
      formData.append('document', {
        uri: selectedFile.uri,
        name: selectedFile.name,
        type: selectedFile.type,
      });

      const res = await api.post('/health/analyze-report', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });

      const analysisText = res.data?.data?.analysis || 'No analysis provided.';
      
      // Parse out the results. Assuming Gemini returns plain text block.
      setResults({
        rawAnalysis: analysisText,
        patientName: user?.name || 'Patient',
        collectionDate: selectedFile.date,
      });

    } catch (e) {
      Alert.alert('Analysis Failed', e.response?.data?.message || 'Failed to analyze report.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#DC2626" />
      
      {/* Header */}
      <View style={styles.headerBackground}>
        <View style={styles.headerContent}>
          <View style={styles.headerTitleRow}>
            {/* Removed chat icon */}
            <Text style={styles.headerTitle}>NTU Smart Campus</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Profile')}>
            <View style={styles.avatarContainer}>
              <Image source={{ uri: user?.profileImage || 'https://i.pravatar.cc/150?u=fahad' }} style={styles.avatarImage} />
            </View>
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent} showsVerticalScrollIndicator={false}>
        <View style={styles.mainCard}>
          <Text style={styles.pageTitle}>Upload Medical Report</Text>

          {/* Upload Box */}
          <TouchableOpacity 
            style={styles.uploadBox} 
            onPress={handleSelectFile}
            activeOpacity={0.8}
          >
            <View style={styles.uploadIcons}>
              <View style={styles.pdfIconWrapper}>
                <FontAwesome5 name="file-pdf" size={24} color="#fff" />
              </View>
              <View style={styles.imgIconWrapper}>
                <FontAwesome5 name="image" size={20} color="#CBD5E1" />
              </View>
            </View>
            <Text style={styles.uploadTitle}>Upload PDF/Image</Text>
            <Text style={styles.uploadSub}>Upload a medical report for analysis</Text>

            {/* Selected File Card */}
            {selectedFile && (
              <View style={styles.fileCard}>
                <View style={styles.fileIconBox}>
                  <FontAwesome5 name="file-pdf" size={20} color="#DC2626" />
                </View>
                <View style={styles.fileInfo}>
                  <Text style={styles.fileName}>{selectedFile.name}</Text>
                  <Text style={styles.fileDate}>{selectedFile.date}</Text>
                </View>
                <TouchableOpacity style={styles.trashBtn} onPress={removeFile}>
                  <Feather name="trash-2" size={16} color="#fff" />
                </TouchableOpacity>
              </View>
            )}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.analyzeBtn, (!selectedFile || isAnalyzing) && styles.analyzeBtnDisabled]} 
            onPress={handleAnalyze}
            disabled={!selectedFile || isAnalyzing}
          >
            <Text style={styles.analyzeBtnText}>{isAnalyzing ? 'Analyzing...' : 'Analyze'}</Text>
          </TouchableOpacity>

          {/* Results Section */}
          {results && (
            <View style={styles.resultsContainer}>
              <Text style={styles.resultsTitle}>MEDICAL REPORT ANALYSIS</Text>
              <View style={styles.patientInfoRow}>
                <View>
                  <Text style={styles.infoLabel}>Patient Name</Text>
                  <Text style={styles.infoValue}>{results.patientName}</Text>
                </View>
                <View>
                  <Text style={styles.infoLabel}>Upload Date</Text>
                  <Text style={styles.infoValue}>{results.collectionDate}</Text>
                </View>
              </View>

              <Text style={styles.aiAnalysisText}>{results.rawAnalysis}</Text>
            </View>
          )}
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FAFAFA' },
  headerBackground: {
    backgroundColor: '#DC2626',
    paddingTop: Platform.OS === 'android' ? 40 : 50,
    paddingBottom: 60,
    borderBottomLeftRadius: 30,
    borderBottomRightRadius: 30,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  headerTitleRow: { flexDirection: 'row', alignItems: 'center' },
  logoIconContainer: {
    width: 32, height: 32, backgroundColor: '#fff', borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  notificationDot: {
    position: 'absolute', top: -4, right: -4,
    width: 14, height: 14, borderRadius: 7, backgroundColor: '#DC2626',
    borderWidth: 2, borderColor: '#fff',
  },
  headerTitle: { fontSize: 20, color: '#fff', fontWeight: '600' },
  avatarContainer: {
    width: 44, height: 44, borderRadius: 22, backgroundColor: '#fff',
    justifyContent: 'center', alignItems: 'center',
    borderWidth: 2, borderColor: 'rgba(255,255,255,0.5)', overflow: 'hidden'
  },
  avatarImage: { width: '100%', height: '100%' },
  
  scrollContent: { paddingBottom: 100 },
  mainCard: {
    backgroundColor: '#fff',
    marginTop: -30,
    marginHorizontal: 16,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 4,
  },
  pageTitle: { fontSize: 22, fontWeight: '700', color: '#334155', marginBottom: 24 },
  
  uploadBox: {
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
  },
  uploadIcons: { flexDirection: 'row', alignItems: 'center', marginBottom: 16, gap: 12 },
  pdfIconWrapper: {
    backgroundColor: '#DC2626', width: 48, height: 48, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center'
  },
  imgIconWrapper: {
    backgroundColor: '#F1F5F9', width: 48, height: 48, borderRadius: 12,
    alignItems: 'center', justifyContent: 'center'
  },
  uploadTitle: { fontSize: 18, fontWeight: '700', color: '#334155', marginBottom: 8 },
  uploadSub: { fontSize: 14, color: '#94A3B8', marginBottom: 20 },
  
  fileCard: {
    flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff',
    borderRadius: 12, padding: 12, width: '100%',
    shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 5, elevation: 2,
  },
  fileIconBox: {
    width: 40, height: 40, borderRadius: 8, backgroundColor: '#FEE2E2',
    alignItems: 'center', justifyContent: 'center', marginRight: 12,
  },
  fileInfo: { flex: 1 },
  fileName: { fontSize: 14, fontWeight: '700', color: '#1E293B', marginBottom: 4 },
  fileDate: { fontSize: 11, color: '#94A3B8' },
  trashBtn: {
    backgroundColor: '#DC2626', width: 32, height: 32, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', position: 'absolute', top: -40, right: 0
  },

  analyzeBtn: {
    backgroundColor: '#DC2626', borderRadius: 28, paddingVertical: 16,
    alignItems: 'center', marginBottom: 24,
  },
  analyzeBtnDisabled: { opacity: 0.6 },
  analyzeBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },

  resultsContainer: {
    backgroundColor: '#F8FAFC', borderRadius: 20, padding: 20,
    borderWidth: 1, borderColor: '#E2E8F0'
  },
  resultsTitle: { fontSize: 14, fontWeight: '800', color: '#334155', marginBottom: 16, letterSpacing: 0.5 },
  patientInfoRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  infoLabel: { fontSize: 11, color: '#64748B', fontWeight: '600', marginBottom: 4 },
  infoValue: { fontSize: 13, color: '#1E293B', fontWeight: '700' },
  tableHeader: { flexDirection: 'row', borderBottomWidth: 1, borderBottomColor: '#CBD5E1', paddingBottom: 8, marginBottom: 12 },
  tableCol1: { flex: 1, fontSize: 12, fontWeight: '700', color: '#475569' },
  tableCol2: { width: 100, fontSize: 12, fontWeight: '700', color: '#475569', textAlign: 'right' },
  tableRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: '#F1F5F9' },
  testName: { flex: 1, fontSize: 13, color: '#475569', fontWeight: '500' },
  testValueContainer: { flexDirection: 'row', width: 100, justifyContent: 'flex-end', alignItems: 'center' },
  testValue: { fontSize: 13, color: '#1E293B', fontWeight: '700', marginRight: 4 },
  testUnit: { fontSize: 11, color: '#94A3B8' },
  aiAnalysisText: { fontSize: 14, color: '#334155', lineHeight: 22 }
});

export default UploadReportScreen;
