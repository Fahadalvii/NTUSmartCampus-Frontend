import React, { useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, TextInput, SafeAreaView, Image, ActivityIndicator, Alert, Platform, KeyboardAvoidingView } from 'react-native';
import { Feather } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { COLORS, SHADOWS } from '../../utils/constants';
import Button from '../../components/common/Button';
import useComplaintStore from '../../store/complaintStore';
import complaintService from '../../services/complaintService';

const SubmitComplaintScreen = ({ navigation }) => {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [buildingName, setBuildingName] = useState('');
  const [floorOrRoom, setFloorOrRoom] = useState('');
  const [priority, setPriority] = useState('Medium');
  const [imageUri, setImageUri] = useState(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiData, setAiData] = useState(null);

  const { submitComplaint, isLoading } = useComplaintStore();

  const handlePickImage = async () => {
    const permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permissionResult.granted) {
      Alert.alert('Permission needed', 'Please allow camera roll access to upload photos.');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: false,
      quality: 0.8,
    });

    if (!result.canceled) {
      setImageUri(result.assets[0].uri);
      analyzeImage(result.assets[0].uri);
    }
  };

  const analyzeImage = async (uri) => {
    try {
      setIsAnalyzing(true);
      const data = await complaintService.analyzeImage(uri);
      setAiData(data); // contains imageUrl, analysis (title, description, category, priority, suggestedDepartment)
      if (data.analysis) {
        setTitle(data.analysis.title || '');
        setDescription(data.analysis.description || '');
        setPriority(data.analysis.priority || 'Medium');
      }
    } catch (error) {
      console.log('Analysis failed:', error);
      Alert.alert('Analysis Failed', 'Could not analyze the image, but you can still submit manually.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSubmit = async () => {
    if (!description.trim() || !title.trim()) {
      Alert.alert('Missing Field', 'Please provide a title and description of the issue.');
      return;
    }

    // Prepare payload
    const payload = {
      title: title || aiData?.analysis?.title || 'Reported Issue',
      description,
      category: aiData?.analysis?.category || 'General',
      priority,
      imageUrl: aiData?.imageUrl || null,
      suggestedDepartment: aiData?.analysis?.suggestedDepartment || 'Facilities',
      aiAnalysis: aiData ? JSON.stringify(aiData.analysis) : undefined,
      buildingName,
      floorOrRoom,
    };

    const result = await submitComplaint(payload);
    if (result.success) {
      Alert.alert('Success', 'Your issue has been reported successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } else {
      Alert.alert('Submission Failed', result.error || 'Something went wrong.');
    }
  };

  const getPriorityColor = (p) => {
    switch(p) {
      case 'Low': return '#10B981';
      case 'Medium': return '#F59E0B';
      case 'High': return '#EF4444';
      case 'Critical': return '#991B1B';
      default: return COLORS.primary;
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Feather name="arrow-left" size={24} color={COLORS.textPrimary} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>NTU Smart Campus</Text>
        <View style={styles.placeholderIcon} />
      </View>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <Text style={styles.pageTitle}>Report an Issue</Text>

        {/* Upload Container */}
        <View style={styles.uploadContainer}>
          {!imageUri ? (
            <TouchableOpacity style={styles.uploadBox} onPress={handlePickImage}>
              <View style={styles.cameraIconContainer}>
                <Feather name="camera" size={32} color={COLORS.primary} />
              </View>
              <Text style={styles.uploadTitle}>Upload Photo</Text>
              <Text style={styles.uploadSub}>Take or upload a photo of{'\n'}the issue</Text>
            </TouchableOpacity>
          ) : (
            <View style={styles.imagePreviewContainer}>
              <Image source={{ uri: imageUri }} style={styles.previewImage} />
              <View style={styles.successBadge}>
                {isAnalyzing ? (
                   <ActivityIndicator size="small" color="#fff" />
                ) : (
                   <Feather name="check" size={12} color="#fff" />
                )}
              </View>
              <TouchableOpacity style={styles.deleteBadge} onPress={() => { setImageUri(null); setAiData(null); setDescription(''); }}>
                <Feather name="trash-2" size={16} color="#fff" />
              </TouchableOpacity>
            </View>
          )}
        </View>

        {/* Form Fields (Visible only after AI analysis) */}
        {aiData && !isAnalyzing && (
          <View>
            <View style={styles.descHeader}>
              <Text style={styles.descTitle}>Review & Edit Details</Text>
            </View>

            {/* Title Input */}
            <View style={[styles.inputContainer, { marginBottom: 16 }]}>
              <Text style={styles.inputLabel}>Title</Text>
              <TextInput
                style={styles.singleLineInput}
                placeholder="Issue Title"
                placeholderTextColor={COLORS.textSecondary}
                value={title}
                onChangeText={setTitle}
              />
            </View>

            {/* Description Input */}
            <View style={[styles.inputContainer, { marginBottom: 16 }]}>
              <Text style={styles.inputLabel}>Description</Text>
              <TextInput
                style={styles.textInput}
                placeholder="Briefly describe the problem."
                placeholderTextColor={COLORS.textSecondary}
                multiline
                numberOfLines={4}
                maxLength={500}
                value={description}
                onChangeText={setDescription}
                textAlignVertical="top"
              />
            </View>

            {/* Priority Selector */}
            <View style={[styles.inputContainer, { marginBottom: 16 }]}>
              <Text style={styles.inputLabel}>Priority Level</Text>
              <View style={styles.priorityRow}>
                {['Low', 'Medium', 'High', 'Critical'].map((p) => (
                  <TouchableOpacity
                    key={p}
                    style={[
                      styles.priorityBtn,
                      priority === p && styles.priorityBtnActive,
                      priority === p && { backgroundColor: getPriorityColor(p), borderColor: getPriorityColor(p) }
                    ]}
                    onPress={() => setPriority(p)}
                  >
                    <Text style={[styles.priorityText, priority === p && styles.priorityTextActive]}>{p}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.descHeader}>
              <Text style={styles.descTitle}>Location Details</Text>
            </View>

            {/* Building Input */}
            <View style={[styles.inputContainer, { marginBottom: 16 }]}>
              <Text style={styles.inputLabel}>Building</Text>
              <TextInput
                style={styles.singleLineInput}
                placeholder="e.g. CS Block, Central Library"
                placeholderTextColor={COLORS.textSecondary}
                value={buildingName}
                onChangeText={setBuildingName}
              />
            </View>

            {/* Floor/Room Input */}
            <View style={[styles.inputContainer, { marginBottom: 40 }]}>
              <Text style={styles.inputLabel}>Floor / Precise Location</Text>
              <TextInput
                style={styles.singleLineInput}
                placeholder="e.g. Ground Floor, Near Lab 2"
                placeholderTextColor={COLORS.textSecondary}
                value={floorOrRoom}
                onChangeText={setFloorOrRoom}
              />
            </View>

            {/* Submit Button */}
            <Button 
              title="Confirm & Submit" 
              onPress={handleSubmit}
              loading={isLoading}
              style={styles.submitBtn} 
            />
          </View>
        )}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F8F9FA' },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginTop: Platform.OS === 'android' ? 40 : 10,
    marginBottom: 16,
  },
  backBtn: { padding: 8 },
  headerTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.primary,
  },
  placeholderIcon: { width: 40 },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 40,
  },
  pageTitle: {
    fontSize: 24,
    fontWeight: '800',
    color: COLORS.textPrimary,
    marginBottom: 24,
  },
  uploadContainer: {
    marginBottom: 32,
    alignItems: 'center',
  },
  uploadBox: {
    width: '100%',
    borderWidth: 2,
    borderColor: '#E2E8F0',
    borderStyle: 'dashed',
    borderRadius: 20,
    paddingVertical: 40,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  cameraIconContainer: {
    marginBottom: 12,
  },
  uploadTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: COLORS.textPrimary,
    marginBottom: 8,
  },
  uploadSub: {
    fontSize: 14,
    color: COLORS.textSecondary,
    textAlign: 'center',
    lineHeight: 20,
  },
  imagePreviewContainer: {
    width: '100%',
    height: 200,
    borderRadius: 20,
    overflow: 'hidden',
    position: 'relative',
    ...SHADOWS.medium,
  },
  previewImage: {
    width: '100%',
    height: '100%',
    borderRadius: 20,
  },
  successBadge: {
    position: 'absolute',
    top: 12,
    right: 12,
    backgroundColor: COLORS.success,
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  deleteBadge: {
    position: 'absolute',
    bottom: 12,
    right: 12,
    backgroundColor: COLORS.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
    ...SHADOWS.light,
  },
  descHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  descTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.textPrimary,
  },
  descCounter: {
    fontSize: 13,
    color: COLORS.textSecondary,
    fontWeight: '500',
  },
  inputContainer: {
    backgroundColor: '#fff',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    ...SHADOWS.light,
  },
  inputLabel: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.primary,
    marginBottom: 6,
    textTransform: 'uppercase',
  },
  singleLineInput: {
    height: 40,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  textInput: {
    height: 100,
    fontSize: 15,
    color: COLORS.textPrimary,
  },
  priorityRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  priorityBtn: {
    flex: 1,
    paddingVertical: 8,
    marginHorizontal: 4,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    backgroundColor: '#fff',
  },
  priorityBtnActive: {
    borderWidth: 0,
  },
  priorityText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.textSecondary,
  },
  priorityTextActive: {
    color: '#fff',
  },
  submitBtn: {
    width: '100%',
  }
});

export default SubmitComplaintScreen;
