import React, { useState, useRef, useEffect } from 'react';
import {
  View, Text, StyleSheet, FlatList, TextInput, TouchableOpacity,
  KeyboardAvoidingView, Platform, StatusBar, ActivityIndicator, Alert,
} from 'react-native';
import { Feather } from '@expo/vector-icons';
import { COLORS, SHADOWS } from '../../utils/constants';
import useAuthStore from '../../store/authStore';
import useAppointmentStore from '../../store/appointmentStore';
import appointmentService from '../../services/appointmentService';

const AppointmentChatScreen = ({ navigation, route }) => {
  const { appointment } = route.params;          // full appointment object
  const { user } = useAuthStore();
  const { markAppointmentRead, addMessage } = useAppointmentStore();
  const [messages, setMessages] = useState(appointment.messages || []);
  const [inputText, setInputText] = useState('');
  const [sending, setSending] = useState(false);
  const listRef = useRef(null);

  // Mark as read when entering
  useEffect(() => {
    markAppointmentRead(appointment._id);
  }, []);

  // Scroll to bottom whenever messages change
  useEffect(() => {
    if (messages.length > 0) {
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 100);
    }
  }, [messages]);

  const otherName =
    user?.role === 'student'
      ? appointment.teacherId?.name || 'Teacher'
      : appointment.studentId?.name || 'Student';

  const handleSend = async () => {
    const text = inputText.trim();
    if (!text) return;
    setSending(true);
    setInputText('');
    // Optimistic update
    const optimistic = {
      _id: `tmp_${Date.now()}`,
      senderId: user._id,
      senderName: user.name,
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages(prev => [...prev, optimistic]);
    try {
      const updated = await appointmentService.sendMessage(appointment._id, text);
      setMessages(updated);
      
      // Update global store
      const sentMsg = updated[updated.length - 1];
      if (sentMsg) {
        addMessage(appointment._id, sentMsg);
      }
    } catch (e) {
      Alert.alert('Error', 'Message failed to send. Please try again.');
      setMessages(prev => prev.filter(m => m._id !== optimistic._id));
    } finally {
      setSending(false);
    }
  };

  const formatTime = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleTimeString('en-PK', { hour: '2-digit', minute: '2-digit', hour12: true });
  };

  const formatDate = (iso) => {
    if (!iso) return '';
    const d = new Date(iso);
    return d.toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' });
  };

  const renderMessage = ({ item, index }) => {
    const isMe = item.senderId?.toString() === user?._id?.toString();
    const prevItem = messages[index - 1];
    const showDate =
      index === 0 ||
      formatDate(item.createdAt) !== formatDate(prevItem?.createdAt);

    return (
      <>
        {showDate && (
          <View style={styles.dateDivider}>
            <View style={styles.dateLine} />
            <Text style={styles.dateLabel}>{formatDate(item.createdAt)}</Text>
            <View style={styles.dateLine} />
          </View>
        )}
        <View style={[styles.bubbleRow, isMe ? styles.bubbleRowRight : styles.bubbleRowLeft]}>
          {!isMe && (
            <View style={styles.avatarCircle}>
              <Text style={styles.avatarLetter}>{(item.senderName || '?')[0].toUpperCase()}</Text>
            </View>
          )}
          <View style={[styles.bubble, isMe ? styles.bubbleMe : styles.bubbleThem]}>
            {!isMe && <Text style={styles.senderName}>{item.senderName}</Text>}
            <Text style={[styles.bubbleText, isMe && styles.bubbleTextMe]}>{item.text}</Text>
            <Text style={[styles.bubbleTime, isMe && styles.bubbleTimeMe]}>
              {formatTime(item.createdAt)}
            </Text>
          </View>
        </View>
      </>
    );
  };

  const statusColor = {
    Pending: '#F59E0B',
    Confirmed: '#10B981',
    Cancelled: '#EF4444',
    Completed: '#6366F1',
  }[appointment.status] || '#94A3B8';

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
    >
      <StatusBar barStyle="light-content" backgroundColor={COLORS.primary} />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <Feather name="arrow-left" size={24} color="#fff" />
        </TouchableOpacity>
        <View style={styles.headerInfo}>
          <View style={styles.headerAvatar}>
            <Text style={styles.headerAvatarText}>{otherName[0].toUpperCase()}</Text>
          </View>
          <View>
            <Text style={styles.headerName}>{otherName}</Text>
            <View style={styles.statusRow}>
              <View style={[styles.statusDot, { backgroundColor: statusColor }]} />
              <Text style={styles.statusText}>{appointment.status}</Text>
              <Text style={styles.slotText}> · {appointment.timeSlot}</Text>
            </View>
          </View>
        </View>
      </View>

      {/* Appointment info banner */}
      <View style={styles.infoBanner}>
        <Feather name="calendar" size={14} color={COLORS.primary} />
        <Text style={styles.infoText}>
          {new Date(appointment.date).toLocaleDateString('en-PK', { dateStyle: 'medium' })}
          {' · '}{appointment.timeSlot}
          {appointment.studentMessage ? `  ·  "${appointment.studentMessage}"` : ''}
        </Text>
      </View>

      {/* Messages list */}
      {messages.length === 0 ? (
        <View style={styles.emptyChat}>
          <Text style={{ fontSize: 48 }}>💬</Text>
          <Text style={styles.emptyChatTitle}>No messages yet</Text>
          <Text style={styles.emptyChatSub}>Start the conversation below</Text>
        </View>
      ) : (
        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(item, i) => item._id?.toString() || String(i)}
          renderItem={renderMessage}
          contentContainerStyle={styles.messageList}
          showsVerticalScrollIndicator={false}
          onContentSizeChange={() => listRef.current?.scrollToEnd({ animated: false })}
        />
      )}

      {/* Input bar */}
      <View style={styles.inputBar}>
        <TextInput
          style={styles.textInput}
          placeholder="Type a message…"
          placeholderTextColor="#94A3B8"
          value={inputText}
          onChangeText={setInputText}
          multiline
          maxLength={500}
          returnKeyType="send"
          onSubmitEditing={handleSend}
          blurOnSubmit={false}
        />
        <TouchableOpacity
          style={[styles.sendBtn, (!inputText.trim() || sending) && styles.sendBtnDisabled]}
          onPress={handleSend}
          disabled={!inputText.trim() || sending}
          activeOpacity={0.8}
        >
          {sending ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Feather name="send" size={18} color="#fff" />
          )}
        </TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#F1F5F9' },

  header: {
    backgroundColor: COLORS.primary,
    paddingTop: Platform.OS === 'android' ? 44 : 56,
    paddingBottom: 16,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  backBtn: { padding: 4 },
  headerInfo: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  headerAvatar: {
    width: 42, height: 42, borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.25)',
    alignItems: 'center', justifyContent: 'center',
  },
  headerAvatarText: { color: '#fff', fontWeight: '800', fontSize: 18 },
  headerName: { color: '#fff', fontWeight: '800', fontSize: 16 },
  statusRow: { flexDirection: 'row', alignItems: 'center', marginTop: 2, gap: 4 },
  statusDot: { width: 7, height: 7, borderRadius: 4 },
  statusText: { color: 'rgba(255,255,255,0.8)', fontSize: 12, fontWeight: '600' },
  slotText: { color: 'rgba(255,255,255,0.6)', fontSize: 12 },

  infoBanner: {
    backgroundColor: '#EFF6FF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#DBEAFE',
  },
  infoText: { fontSize: 12, color: COLORS.primary, fontWeight: '500', flex: 1 },

  messageList: { padding: 16, paddingBottom: 8 },

  dateDivider: {
    flexDirection: 'row', alignItems: 'center', marginVertical: 16, gap: 8,
  },
  dateLine: { flex: 1, height: 1, backgroundColor: '#CBD5E1' },
  dateLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '600' },

  bubbleRow: { flexDirection: 'row', marginBottom: 10, alignItems: 'flex-end', gap: 8 },
  bubbleRowLeft: { justifyContent: 'flex-start' },
  bubbleRowRight: { justifyContent: 'flex-end' },

  avatarCircle: {
    width: 30, height: 30, borderRadius: 15,
    backgroundColor: COLORS.primary + '30',
    alignItems: 'center', justifyContent: 'center',
  },
  avatarLetter: { fontSize: 13, fontWeight: '700', color: COLORS.primary },

  bubble: {
    maxWidth: '75%', paddingVertical: 10, paddingHorizontal: 14,
    borderRadius: 18, ...SHADOWS.light,
  },
  bubbleThem: {
    backgroundColor: '#fff',
    borderBottomLeftRadius: 4,
  },
  bubbleMe: {
    backgroundColor: COLORS.primary,
    borderBottomRightRadius: 4,
  },
  senderName: {
    fontSize: 11, color: COLORS.primary, fontWeight: '700', marginBottom: 3,
  },
  bubbleText: { fontSize: 14, color: '#1E293B', lineHeight: 20 },
  bubbleTextMe: { color: '#fff' },
  bubbleTime: { fontSize: 10, color: '#94A3B8', marginTop: 4, textAlign: 'right' },
  bubbleTimeMe: { color: 'rgba(255,255,255,0.65)' },

  emptyChat: {
    flex: 1, alignItems: 'center', justifyContent: 'center', gap: 8,
  },
  emptyChatTitle: { fontSize: 18, fontWeight: '800', color: '#475569' },
  emptyChatSub: { fontSize: 13, color: '#94A3B8' },

  inputBar: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 10,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    gap: 10,
  },
  textInput: {
    flex: 1,
    backgroundColor: '#F8FAFC',
    borderRadius: 24,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 15,
    color: '#1E293B',
    maxHeight: 100,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  sendBtn: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: COLORS.primary,
    alignItems: 'center', justifyContent: 'center',
    ...SHADOWS.light,
  },
  sendBtnDisabled: { backgroundColor: '#CBD5E1' },
});

export default AppointmentChatScreen;
