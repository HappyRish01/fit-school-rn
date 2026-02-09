import { MaterialIcons } from "@expo/vector-icons";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Image,
  Linking,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { FitSchoolColors } from "@/constants/colors";
import { Class, InjuryReport, localStorage, Student } from "@/services/local-storage";

export default function InjuryLogScreen() {
  const router = useRouter();
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [injuryReports, setInjuryReports] = useState<InjuryReport[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  // Modal states
  const [showStudentModal, setShowStudentModal] = useState(true); // Open immediately
  const [showReportModal, setShowReportModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  const [showHistoryModal, setShowHistoryModal] = useState(false);
  const [showHistoryListModal, setShowHistoryListModal] = useState(false);
  const [historySearchQuery, setHistorySearchQuery] = useState("");
  const [historyStudent, setHistoryStudent] = useState<Student | null>(null);

  // Selected data
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [description, setDescription] = useState("");
  const [treatment, setTreatment] = useState("");
  const [imagePath, setImagePath] = useState<string | undefined>(undefined);
  const [submittedReport, setSubmittedReport] = useState<InjuryReport | null>(null);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [studentsData, classesData, reportsData] = await Promise.all([
        localStorage.getStudents(),
        localStorage.getClasses(),
        localStorage.getRecentInjuryReports(20),
      ]);
      setStudents(studentsData);
      setClasses(classesData);
      setInjuryReports(reportsData);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleStudentSelected = async (student: Student) => {
    setSelectedStudent(student);
    setShowStudentModal(false);
    setTimeout(() => {
      setShowReportModal(true);
    }, 300);
  };

  const handleTakePhoto = async () => {
    try {
      const permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      
      if (!permissionResult.granted) {
        Alert.alert("Permission Required", "Camera access is needed to take photos");
        return;
      }

      const result = await ImagePicker.launchCameraAsync({
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        setImagePath(result.assets[0].uri);
      }
    } catch (error) {
      console.error("Error taking photo:", error);
      Alert.alert("Error", "Failed to take photo");
    }
  };

  const handleSubmitReport = async () => {
    if (!selectedStudent) {
      Alert.alert("Error", "Please select a student");
      return;
    }

    if (!description.trim() || !treatment.trim()) {
      Alert.alert("Error", "Please fill in both injury description and treatment details");
      return;
    }

    try {
      const classData = await localStorage.getClassById(selectedStudent.classId);
      const classInfo = classData ? `${classData.grade}${classData.section || ""}` : "Unknown";

      const report = await localStorage.createInjuryReport(
        selectedStudent.id,
        selectedStudent.name,
        classInfo,
        selectedStudent.rollNumber,
        selectedStudent.contactNumber,
        description,
        treatment,
        imagePath
      );

      setSubmittedReport(report);

      // Send parent notification if contact number exists
      if (selectedStudent.contactNumber) {
        await sendParentNotification(selectedStudent.contactNumber, selectedStudent.name);
        await localStorage.markNotificationSent(report.id);
      }

      setShowReportModal(false);
      setTimeout(() => {
        setShowSuccessModal(true);
      }, 300);
      loadData();
    } catch (error) {
      console.error("Error submitting report:", error);
      Alert.alert("Error", "Failed to submit injury report");
    }
  };

  const sendParentNotification = async (phoneNumber: string, studentName: string) => {
    const message = `Hello, this is a message from Fit School. ${studentName} sustained a minor injury during sports today. We have provided immediate First Aid. There is no cause for alarm; we are just keeping you informed.`;

    try {
      // Try WhatsApp first
      const whatsappUrl = `whatsapp://send?phone=${phoneNumber}&text=${encodeURIComponent(message)}`;
      const canOpenWhatsApp = await Linking.canOpenURL(whatsappUrl);

      if (canOpenWhatsApp) {
        await Linking.openURL(whatsappUrl);
      } else {
        // Fallback to SMS
        const smsUrl = Platform.OS === "ios" 
          ? `sms:${phoneNumber}&body=${encodeURIComponent(message)}`
          : `sms:${phoneNumber}?body=${encodeURIComponent(message)}`;
        await Linking.openURL(smsUrl);
      }
    } catch (error) {
      console.error("Error sending notification:", error);
      Alert.alert("Info", "Unable to send automatic notification. Please contact parent manually.");
    }
  };

  const handleCloseSuccess = () => {
    setShowSuccessModal(false);
    setSelectedStudent(null);
    setDescription("");
    setTreatment("");
    setImagePath(undefined);
    setSubmittedReport(null);
    setShowStudentModal(true);
  };

  const handleEditReport = (report: InjuryReport) => {
    const student = students.find((s) => s.id === report.studentId);
    if (student) {
      setSelectedStudent(student);
      setDescription(report.description);
      setTreatment(report.treatment);
      setImagePath(report.imagePath);
      setShowReportModal(true);
    }
  };

  const handleDeleteReport = async (reportId: number) => {
    Alert.alert(
      "Delete Report",
      "Are you sure you want to delete this injury report? This action cannot be undone.",
      [
        {
          text: "Cancel",
          style: "cancel",
        },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await localStorage.deleteInjuryReport(reportId);
              await loadData();
              Alert.alert("Success", "Injury report deleted successfully");
            } catch (error) {
              console.error("Error deleting report:", error);
              Alert.alert("Error", "Failed to delete injury report");
            }
          },
        },
      ]
    );
  };

  const handleViewHistory = () => {
    setShowHistoryModal(true);
    setHistorySearchQuery("");
  };

  const handleHistoryStudentSelected = (student: Student) => {
    setHistoryStudent(student);
    setShowHistoryModal(false);
    setShowHistoryListModal(true);
  };

  const handleCloseHistory = () => {
    setShowHistoryListModal(false);
    setHistoryStudent(null);
    setHistorySearchQuery("");
  };

  const getStudentInjuryHistory = () => {
    if (!historyStudent) return [];
    return injuryReports
      .filter((report) => report.studentId === historyStudent.id)
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
  };

  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const getStudentClass = (studentClassId: number): string => {
    const classData = classes.find((c) => c.id === studentClassId);
    return classData ? `${classData.grade}${classData.section || ""}` : "N/A";
  };

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={24} color={FitSchoolColors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <View style={styles.headerTitleRow}>
            <MaterialIcons name="local-hospital" size={28} color={FitSchoolColors.medical} />
            <Text style={styles.headerTitle}>Injury Log</Text>
          </View>
          <Text style={styles.headerSubtitle}>Medical Safety & First Aid Records</Text>
        </View>
        <TouchableOpacity
          style={styles.historyButton}
          onPress={handleViewHistory}
          activeOpacity={0.7}
        >
          <MaterialIcons name="history" size={24} color={FitSchoolColors.medical} />
        </TouchableOpacity>
      </View>

      {/* Recent Reports List */}
      <View style={styles.content}>
        <Text style={styles.sectionTitle}>Recent Injury Reports</Text>
        <FlatList
          data={injuryReports}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => (
            <View style={styles.reportCard}>
              <View style={styles.reportHeader}>
                <View style={styles.medicalIconContainer}>
                  <MaterialIcons name="healing" size={24} color={FitSchoolColors.medical} />
                </View>
                <View style={styles.reportHeaderText}>
                  <Text style={styles.reportStudentName}>{item.studentName}</Text>
                  <Text style={styles.reportDetails}>
                    Class {item.studentClass} • Roll #{item.studentRollNumber}
                  </Text>
                </View>
                <View style={styles.reportActions}>
                  {item.notificationSent && (
                    <View style={styles.notificationBadge}>
                      <MaterialIcons name="check-circle" size={16} color={FitSchoolColors.success} />
                    </View>
                  )}
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleEditReport(item)}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons name="edit" size={20} color={FitSchoolColors.primary} />
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.actionButton}
                    onPress={() => handleDeleteReport(item.id)}
                    activeOpacity={0.7}
                  >
                    <MaterialIcons name="delete" size={20} color={FitSchoolColors.medical} />
                  </TouchableOpacity>
                </View>
              </View>
              <View style={styles.reportBody}>
                <Text style={styles.reportLabel}>Injury Description</Text>
                <Text style={styles.reportText}>{item.description}</Text>
                <Text style={styles.reportLabel}>Treatment Provided</Text>
                <Text style={styles.reportText}>{item.treatment}</Text>
                {item.imagePath && (
                  <View style={styles.imagePreview}>
                    <Image source={{ uri: item.imagePath }} style={styles.injuryImage} />
                  </View>
                )}
                <Text style={styles.reportTimestamp}>
                  <MaterialIcons name="access-time" size={14} color={FitSchoolColors.textMuted} />
                  {" "}{formatTimestamp(item.timestamp)}
                </Text>
              </View>
            </View>
          )}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcons name="assignment" size={64} color={FitSchoolColors.border} />
              <Text style={styles.emptyText}>No injury reports yet</Text>
              <Text style={styles.emptySubtext}>Reports will appear here once logged</Text>
            </View>
          }
        />
      </View>

      {/* Student Selection Modal */}
      <Modal
        visible={showStudentModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowStudentModal(false);
          router.back();
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Injured Student</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowStudentModal(false);
                }}
              >
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            {/* Quick Search */}
            <View style={styles.searchContainer}>
              <MaterialIcons name="search" size={20} color={FitSchoolColors.medical} />
              <TextInput
                style={styles.searchInput}
                placeholder="Quick search by name or roll number..."
                placeholderTextColor={FitSchoolColors.textMuted}
                value={searchQuery}
                onChangeText={setSearchQuery}
                autoFocus={true}
              />
            </View>

            {/* Student List */}
            <FlatList
              data={filteredStudents}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.studentItem}
                  onPress={() => handleStudentSelected(item)}
                >
                  <View style={styles.studentItemIcon}>
                    <MaterialIcons name="person" size={24} color={FitSchoolColors.medical} />
                  </View>
                  <View style={styles.studentItemInfo}>
                    <Text style={styles.studentItemName}>{item.name}</Text>
                    <Text style={styles.studentItemDetails}>
                      Class {getStudentClass(item.classId)} • Roll: {item.rollNumber} • {item.gender}
                    </Text>
                  </View>
                  <MaterialIcons
                    name="chevron-right"
                    size={24}
                    color={FitSchoolColors.textSecondary}
                  />
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <MaterialIcons name="search-off" size={48} color={FitSchoolColors.border} />
                  <Text style={styles.emptyText}>No students found</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>

      {/* Injury Report Form Modal */}
      <Modal
        visible={showReportModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowReportModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Injury Report</Text>
              <TouchableOpacity onPress={() => setShowReportModal(false)}>
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Student Info */}
              {selectedStudent && (
                <View style={styles.selectedStudentCard}>
                  <MaterialIcons name="person" size={32} color={FitSchoolColors.medical} />
                  <View style={styles.selectedStudentInfo}>
                    <Text style={styles.selectedStudentName}>{selectedStudent.name}</Text>
                    <Text style={styles.selectedStudentDetails}>
                      Roll: {selectedStudent.rollNumber}
                    </Text>
                  </View>
                </View>
              )}

              {/* Injury Description */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Injury Description *</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Describe the injury (e.g., sprained ankle, minor cut on knee)"
                  placeholderTextColor={FitSchoolColors.textMuted}
                  value={description}
                  onChangeText={setDescription}
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* Treatment Details */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>First Aid Given *</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="Describe treatment provided (e.g., Applied ice pack, cleaned wound with antiseptic)"
                  placeholderTextColor={FitSchoolColors.textMuted}
                  value={treatment}
                  onChangeText={setTreatment}
                  multiline
                  numberOfLines={4}
                />
              </View>

              {/* Photo Capture */}
              <View style={styles.formSection}>
                <Text style={styles.formLabel}>Photo (Proof of Care)</Text>
                {imagePath ? (
                  <View style={styles.photoPreviewContainer}>
                    <Image source={{ uri: imagePath }} style={styles.photoPreview} />
                    <TouchableOpacity
                      style={styles.retakeButton}
                      onPress={handleTakePhoto}
                    >
                      <MaterialIcons name="camera-alt" size={20} color={FitSchoolColors.primary} />
                      <Text style={styles.retakeButtonText}>Retake Photo</Text>
                    </TouchableOpacity>
                  </View>
                ) : (
                  <TouchableOpacity
                    style={styles.photoButton}
                    onPress={handleTakePhoto}
                  >
                    <MaterialIcons name="add-a-photo" size={32} color={FitSchoolColors.medical} />
                    <Text style={styles.photoButtonText}>Take Photo</Text>
                    <Text style={styles.photoButtonSubtext}>Document injury or treatment</Text>
                  </TouchableOpacity>
                )}
              </View>

              {/* Submit Button */}
              <TouchableOpacity
                style={[
                  styles.submitButton,
                  (!description.trim() || !treatment.trim()) && styles.submitButtonDisabled,
                ]}
                onPress={handleSubmitReport}
                disabled={!description.trim() || !treatment.trim()}
              >
                <MaterialIcons name="send" size={20} color="#FFF" />
                <Text style={styles.submitButtonText}>Submit Report & Notify Parent</Text>
              </TouchableOpacity>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Success Modal */}
      <Modal
        visible={showSuccessModal}
        animationType="fade"
        transparent={true}
        onRequestClose={handleCloseSuccess}
      >
        <View style={styles.successOverlay}>
          <View style={styles.successContent}>
            <View style={styles.successIconContainer}>
              <MaterialIcons name="check-circle" size={80} color={FitSchoolColors.success} />
            </View>

            <Text style={styles.successTitle}>Injury Report Submitted</Text>
            <Text style={styles.successSubtitle}>
              Parent has been notified automatically
            </Text>

            {submittedReport && selectedStudent && (
              <View style={styles.successCard}>
                <View style={styles.successCardRow}>
                  <MaterialIcons name="person" size={24} color={FitSchoolColors.text} />
                  <View style={styles.successCardInfo}>
                    <Text style={styles.successCardLabel}>Student</Text>
                    <Text style={styles.successCardValue}>{submittedReport.studentName}</Text>
                  </View>
                </View>
                <View style={styles.successCardRow}>
                  <MaterialIcons name="access-time" size={24} color={FitSchoolColors.text} />
                  <View style={styles.successCardInfo}>
                    <Text style={styles.successCardLabel}>Timestamp</Text>
                    <Text style={styles.successCardValue}>
                      {formatTimestamp(submittedReport.timestamp)}
                    </Text>
                  </View>
                </View>
                {selectedStudent.contactNumber && (
                  <View style={styles.successCardRow}>
                    <MaterialIcons name="phone" size={24} color={FitSchoolColors.success} />
                    <View style={styles.successCardInfo}>
                      <Text style={styles.successCardLabel}>Parent Notified</Text>
                      <Text style={styles.successCardValue}>{selectedStudent.contactNumber}</Text>
                    </View>
                  </View>
                )}
              </View>
            )}

            <TouchableOpacity
              style={styles.successButton}
              onPress={handleCloseSuccess}
            >
              <MaterialIcons name="check" size={20} color="#FFF" />
              <Text style={styles.successButtonText}>Done</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* History Student Selection Modal */}
      <Modal
        visible={showHistoryModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowHistoryModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleContainer}>
                <MaterialIcons name="history" size={24} color={FitSchoolColors.medical} />
                <Text style={styles.modalTitle}>Student Injury History</Text>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowHistoryModal(false)}
                activeOpacity={0.7}
              >
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <MaterialIcons name="search" size={20} color={FitSchoolColors.textSecondary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by student name or roll number..."
                placeholderTextColor={FitSchoolColors.textMuted}
                value={historySearchQuery}
                onChangeText={setHistorySearchQuery}
              />
            </View>

            {/* Student List */}
            <FlatList
              data={students.filter((student) =>
                student.name.toLowerCase().includes(historySearchQuery.toLowerCase()) ||
                student.rollNumber.toLowerCase().includes(historySearchQuery.toLowerCase())
              )}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.studentItem}
                  onPress={() => handleHistoryStudentSelected(item)}
                >
                  <View style={styles.studentItemIcon}>
                    <MaterialIcons name="person" size={24} color={FitSchoolColors.medical} />
                  </View>
                  <View style={styles.studentItemInfo}>
                    <Text style={styles.studentItemName}>{item.name}</Text>
                    <Text style={styles.studentItemDetails}>
                      Class {getStudentClass(item.classId)} • Roll: {item.rollNumber} • {item.gender}
                    </Text>
                  </View>
                  <MaterialIcons
                    name="chevron-right"
                    size={24}
                    color={FitSchoolColors.textSecondary}
                  />
                </TouchableOpacity>
              )}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <MaterialIcons name="search-off" size={48} color={FitSchoolColors.border} />
                  <Text style={styles.emptyText}>No students found</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>

      {/* Student History List Modal */}
      <Modal
        visible={showHistoryListModal}
        animationType="slide"
        transparent={true}
        onRequestClose={handleCloseHistory}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleContainer}>
                <MaterialIcons name="assignment" size={24} color={FitSchoolColors.medical} />
                <View>
                  <Text style={styles.modalTitle}>
                    {historyStudent?.name}
                  </Text>
                  {historyStudent && (
                    <Text style={styles.modalSubtitle}>
                      Class {getStudentClass(historyStudent.classId)} • Roll #{historyStudent.rollNumber}
                    </Text>
                  )}
                </View>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={handleCloseHistory}
                activeOpacity={0.7}
              >
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            {/* History Count Badge */}
            <View style={styles.historyBadge}>
              <MaterialIcons name="assignment" size={16} color={FitSchoolColors.medical} />
              <Text style={styles.historyBadgeText}>
                {getStudentInjuryHistory().length} Total {getStudentInjuryHistory().length === 1 ? 'Injury' : 'Injuries'} Recorded
              </Text>
            </View>

            {/* Injury History List */}
            <FlatList
              data={getStudentInjuryHistory()}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <View style={styles.historyCard}>
                  <View style={styles.historyCardHeader}>
                    <View style={styles.historyDateBadge}>
                      <MaterialIcons name="calendar-today" size={14} color={FitSchoolColors.medical} />
                      <Text style={styles.historyDateText}>
                        {formatTimestamp(item.timestamp)}
                      </Text>
                    </View>
                    {item.notificationSent && (
                      <View style={styles.notificationBadge}>
                        <MaterialIcons name="check-circle" size={14} color={FitSchoolColors.success} />
                      </View>
                    )}
                  </View>
                  <View style={styles.historyCardBody}>
                    <Text style={styles.reportLabel}>Injury Description</Text>
                    <Text style={styles.reportText}>{item.description}</Text>
                    <Text style={styles.reportLabel}>Treatment Provided</Text>
                    <Text style={styles.reportText}>{item.treatment}</Text>
                    {item.imagePath && (
                      <View style={styles.imagePreview}>
                        <Image source={{ uri: item.imagePath }} style={styles.injuryImage} />
                      </View>
                    )}
                  </View>
                </View>
              )}
              contentContainerStyle={styles.listContent}
              showsVerticalScrollIndicator={false}
              ListEmptyComponent={
                <View style={styles.emptyContainer}>
                  <MaterialIcons name="sentiment-satisfied" size={64} color={FitSchoolColors.border} />
                  <Text style={styles.emptyText}>No injury records</Text>
                  <Text style={styles.emptySubtext}>
                    This student has no injury history
                  </Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: FitSchoolColors.background,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: FitSchoolColors.medical,
    borderBottomWidth: 0,
    gap: 12,
    shadowColor: FitSchoolColors.medical,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.4)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  headerTitleContainer: {
    flex: 1,
  },
  historyButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.4)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  headerTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "rgba(255, 255, 255, 0.9)",
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 16,
    letterSpacing: -0.3,
  },
  listContent: {
    paddingBottom: 100,
  },
  reportCard: {
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 20,
    borderWidth: 0,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: FitSchoolColors.medical,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  reportHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    backgroundColor: "#FFF5F5",
    borderBottomWidth: 0,
    gap: 12,
  },
  reportActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginLeft: "auto",
  },
  actionButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: FitSchoolColors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
  },
  medicalIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#FFE6E6",
    borderWidth: 2,
    borderColor: FitSchoolColors.medical,
    alignItems: "center",
    justifyContent: "center",
  },
  reportHeaderText: {
    flex: 1,
  },
  reportStudentName: {
    fontSize: 18,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 4,
  },
  reportDetails: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
  },
  notificationBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: FitSchoolColors.success + "20",
    alignItems: "center",
    justifyContent: "center",
  },
  reportBody: {
    padding: 16,
  },
  reportLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: FitSchoolColors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 8,
    marginTop: 12,
  },
  reportText: {
    fontSize: 15,
    fontWeight: "600",
    color: FitSchoolColors.text,
    lineHeight: 22,
  },
  reportTimestamp: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textMuted,
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
  },
  imagePreview: {
    marginTop: 12,
    borderRadius: 16,
    overflow: "hidden",
    borderWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  injuryImage: {
    width: "100%",
    height: 200,
    resizeMode: "cover",
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingTop: 80,
    gap: 16,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  emptySubtext: {
    fontSize: 14,
    fontWeight: "600",
    color: FitSchoolColors.textMuted,
    textAlign: "center",
  },
  // Modals
  modalOverlay: {
    flex: 1,
    backgroundColor: FitSchoolColors.overlay,
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: FitSchoolColors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    borderWidth: 0,
    paddingHorizontal: 20,
    paddingTop: 28,
    paddingBottom: 40,
    maxHeight: "85%",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -4 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 10,
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  urgentBadge: {
    position: "absolute",
    left: 0,
    top: -10,
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFE6E6",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.medical,
    gap: 6,
  },
  urgentText: {
    fontSize: 12,
    fontWeight: "800",
    color: FitSchoolColors.medical,
    letterSpacing: 1,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: FitSchoolColors.text,
    flex: 1,
    textAlign: "center",
  },
  modalTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  modalSubtitle: {
    fontSize: 14,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
    marginTop: 2,
  },
  closeButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: FitSchoolColors.surface,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.background,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.medical,
    gap: 10,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: FitSchoolColors.text,
  },
  studentItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1.5,
    borderBottomColor: FitSchoolColors.border,
    gap: 12,
  },
  studentItemIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: "#FFE6E6",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.medical,
    alignItems: "center",
    justifyContent: "center",
  },
  studentItemInfo: {
    flex: 1,
  },
  studentItemName: {
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
    marginBottom: 4,
  },
  studentItemDetails: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
  },
  // Report Form
  selectedStudentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFE6E6",
    padding: 18,
    borderRadius: 16,
    borderWidth: 0,
    marginBottom: 20,
    gap: 12,
    shadowColor: FitSchoolColors.medical,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 2,
  },
  selectedStudentInfo: {
    flex: 1,
  },
  selectedStudentName: {
    fontSize: 19,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  selectedStudentDetails: {
    fontSize: 14,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
  },
  formSection: {
    marginBottom: 20,
  },
  formLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  textArea: {
    backgroundColor: FitSchoolColors.background,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    padding: 16,
    borderRadius: 12,
    fontSize: 15,
    fontWeight: "600",
    color: FitSchoolColors.text,
    minHeight: 100,
    textAlignVertical: "top",
  },
  photoButton: {
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#FFF5F5",
    padding: 36,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: FitSchoolColors.medical,
    borderStyle: "dashed",
    gap: 8,
  },
  photoButtonText: {
    fontSize: 17,
    fontWeight: "800",
    color: FitSchoolColors.medical,
  },
  photoButtonSubtext: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textMuted,
  },
  photoPreviewContainer: {
    gap: 12,
  },
  photoPreview: {
    width: "100%",
    height: 240,
    borderRadius: 16,
    borderWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  retakeButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.primaryLight,
    paddingVertical: 12,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    gap: 8,
  },
  retakeButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: FitSchoolColors.primary,
  },
  submitButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.medical,
    paddingVertical: 20,
    borderRadius: 16,
    borderWidth: 0,
    gap: 10,
    marginTop: 12,
    shadowColor: FitSchoolColors.medical,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  submitButtonDisabled: {
    backgroundColor: FitSchoolColors.border,
    shadowOpacity: 0,
  },
  submitButtonText: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFF",
    letterSpacing: 0.5,
  },
  // Success Screen
  successOverlay: {
    flex: 1,
    backgroundColor: "rgba(15, 23, 42, 0.95)",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  successContent: {
    width: "100%",
    maxWidth: 440,
    alignItems: "center",
  },
  successIconContainer: {
    marginBottom: 24,
  },
  successTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#FFFFFF",
    textAlign: "center",
    marginBottom: 8,
    letterSpacing: -0.5,
  },
  successSubtitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#CBD5E1",
    textAlign: "center",
    marginBottom: 32,
  },
  successCard: {
    width: "100%",
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    padding: 20,
    marginBottom: 24,
    gap: 16,
  },
  successCardRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  successCardInfo: {
    flex: 1,
  },
  successCardLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: FitSchoolColors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  successCardValue: {
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  successButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.success,
    paddingVertical: 18,
    paddingHorizontal: 40,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: "#00A040",
    gap: 10,
  },
  successButtonText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFF",
    letterSpacing: 0.5,
  },
  historyBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFF5F5",
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: "#FFB3B3",
    gap: 8,
    marginBottom: 16,
  },
  historyBadgeText: {
    fontSize: 15,
    fontWeight: "700",
    color: FitSchoolColors.medical,
    letterSpacing: 0.3,
  },
  historyCard: {
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    marginBottom: 16,
    overflow: "hidden",
  },
  historyCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 16,
    backgroundColor: "#F8F9FA",
    borderBottomWidth: 1.5,
    borderBottomColor: FitSchoolColors.border,
  },
  historyDateBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.surface,
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.medical,
    gap: 6,
  },
  historyDateText: {
    fontSize: 13,
    fontWeight: "700",
    color: FitSchoolColors.medical,
    letterSpacing: 0.2,
  },
  historyCardBody: {
    padding: 16,
  },
});
