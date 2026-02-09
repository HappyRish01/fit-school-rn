import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { FitSchoolColors } from "@/constants/colors";
import { Class, Equipment, IssuedItem, localStorage, Student } from "@/services/local-storage";

// Separate component for equipment item to use hooks properly
function EquipmentItem({ 
  item, 
  onIssue 
}: { 
  item: Equipment; 
  onIssue: (item: Equipment) => void;
}) {
  const [available, setAvailable] = useState(0);
  const [issued, setIssued] = useState(0);

  useEffect(() => {
    const loadStock = async () => {
      const avail = await localStorage.getAvailableStock(item.id);
      const iss = await localStorage.getIssuedQuantity(item.id);
      setAvailable(avail);
      setIssued(iss);
    };
    loadStock();
  }, [item.id]);

  return (
    <View style={styles.equipmentCard}>
      <View style={styles.equipmentInfo}>
        <Text style={styles.equipmentName}>{item.name}</Text>
        <View style={styles.stockRow}>
          <View style={styles.stockItem}>
            <Text style={styles.stockLabel}>Total</Text>
            <Text style={[styles.stockValue, { color: FitSchoolColors.primary }]}>
              {item.totalPieces}
            </Text>
          </View>
          <View style={styles.stockItem}>
            <Text style={styles.stockLabel}>Available</Text>
            <Text
              style={[
                styles.stockValue,
                { color: available > 0 ? FitSchoolColors.success : FitSchoolColors.error },
              ]}
            >
              {available}
            </Text>
          </View>
          <View style={styles.stockItem}>
            <Text style={styles.stockLabel}>Issued</Text>
            <Text style={[styles.stockValue, { color: FitSchoolColors.action }]}>
              {issued}
            </Text>
          </View>
        </View>
      </View>
      <TouchableOpacity
        style={[
          styles.issueButton,
          available === 0 && styles.issueButtonDisabled,
        ]}
        onPress={() => onIssue(item)}
        disabled={available === 0}
      >
        <MaterialIcons
          name="person-add"
          size={20}
          color={available === 0 ? FitSchoolColors.textMuted : "#FFF"}
        />
        <Text
          style={[
            styles.issueButtonText,
            available === 0 && styles.issueButtonTextDisabled,
          ]}
        >
          Issue
        </Text>
      </TouchableOpacity>
    </View>
  );
}

export default function EquipmentTrackingScreen() {
  const router = useRouter();
  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [issuedItems, setIssuedItems] = useState<IssuedItem[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [loading, setLoading] = useState(true);
  
  // State for inventory summary
  const [totalStock, setTotalStock] = useState(0);
  const [currentlyIssued, setCurrentlyIssued] = useState(0);
  
  // Modal states - Nested Selection (Class > Student)
  const [showIssueModal, setShowIssueModal] = useState(false);
  const [showClassModal, setShowClassModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [showSuccessModal, setShowSuccessModal] = useState(false);
  
  const [selectedEquipment, setSelectedEquipment] = useState<Equipment | null>(null);
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [issueQuantity, setIssueQuantity] = useState("");
  const [studentSearchQuery, setStudentSearchQuery] = useState("");
  const [classSearchQuery, setClassSearchQuery] = useState("");
  
  // Success screen data
  const [issuanceTimestamp, setIssuanceTimestamp] = useState("");
  
  // Tab state
  const [activeTab, setActiveTab] = useState<"inventory" | "issued">("inventory");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [equipmentData, issuedData, studentsData, classesData, total, issued] = await Promise.all([
        localStorage.getEquipment(),
        localStorage.getActiveIssuedItems(),
        localStorage.getStudents(),
        localStorage.getClasses(),
        localStorage.getTotalStockValue(),
        localStorage.getTotalIssuedCount(),
      ]);
      
      setEquipment(equipmentData);
      setIssuedItems(issuedData);
      setStudents(studentsData);
      setClasses(classesData);
      setTotalStock(total);
      setCurrentlyIssued(issued);
    } catch (error) {
      console.error("Error loading data:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleIssueEquipment = (item: Equipment) => {
    setSelectedEquipment(item);
    setShowIssueModal(true);
  };

  // Step 1: Show Class Selection Modal
  const handleSelectClass = () => {
    setShowIssueModal(false);
    setTimeout(() => {
      setShowClassModal(true);
    }, 300);
  };

  // Step 2: After selecting class, show Student Modal
  const handleClassSelected = (classItem: Class) => {
    setSelectedClass(classItem);
    setShowClassModal(false);
    setTimeout(() => {
      setShowStudentModal(true);
    }, 300);
  };

  // Step 3: After selecting student, go back to Issue Modal
  const handleStudentSelected = (student: Student) => {
    setSelectedStudent(student);
    setShowStudentModal(false);
    setTimeout(() => {
      setShowIssueModal(true);
    }, 300);
  };

  const handleConfirmIssue = async () => {
    if (!selectedEquipment || !selectedStudent || !selectedClass) {
      Alert.alert("Error", "Please select equipment, class, and student");
      return;
    }

    const quantity = parseInt(issueQuantity);
    if (isNaN(quantity) || quantity <= 0) {
      Alert.alert("Error", "Please enter a valid quantity");
      return;
    }

    try {
      const classInfo = `${selectedClass.grade}${selectedClass.section || ""}`;

      const result = await localStorage.issueEquipment(
        selectedEquipment.id,
        selectedEquipment.name,
        selectedStudent.id,
        selectedStudent.name,
        classInfo,
        selectedStudent.rollNumber,
        quantity
      );

      if (result) {
        // Set timestamp and show success screen
        const timestamp = new Date().toLocaleString("en-IN", {
          day: "2-digit",
          month: "short",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
        });
        setIssuanceTimestamp(timestamp);
        setShowIssueModal(false);
        setShowSuccessModal(true);
        loadData();
      } else {
        Alert.alert("Error", "Insufficient stock available");
      }
    } catch (error) {
      console.error("Error issuing equipment:", error);
      Alert.alert("Error", "Failed to issue equipment");
    }
  };

  const handleCloseSuccess = () => {
    setShowSuccessModal(false);
    setSelectedEquipment(null);
    setSelectedClass(null);
    setSelectedStudent(null);
    setIssueQuantity("");
  };

  const handleReturnItem = async (item: IssuedItem) => {
    Alert.alert(
      "Return Equipment",
      `Mark ${item.equipmentName} (Qty: ${item.quantity}) from ${item.studentName} as returned?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Mark Returned",
          onPress: async () => {
            await localStorage.returnIssuedItem(item.id);
            Alert.alert("Success", "Equipment marked as returned");
            loadData();
          },
        },
      ]
    );
  };

  const filteredStudents = students.filter((student) => {
    const matchesSearch = 
      student.name.toLowerCase().includes(studentSearchQuery.toLowerCase()) ||
      student.rollNumber.toLowerCase().includes(studentSearchQuery.toLowerCase());
    const matchesClass = selectedClass ? student.classId === selectedClass.id : true;
    return matchesSearch && matchesClass;
  });

  const filteredClasses = classes.filter((classItem) =>
    classItem.name.toLowerCase().includes(classSearchQuery.toLowerCase()) ||
    classItem.grade.toLowerCase().includes(classSearchQuery.toLowerCase())
  );

  const renderEquipmentItem = ({ item }: { item: Equipment }) => (
    <EquipmentItem item={item} onIssue={handleIssueEquipment} />
  );

  const renderIssuedItem = ({ item }: { item: IssuedItem }) => {
    const issuedDate = new Date(item.issuedAt);
    const formattedDate = issuedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
    const formattedTime = issuedDate.toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });

    return (
      <View style={styles.issuedCard}>
        <View style={styles.issuedHeader}>
          <View style={styles.studentInfo}>
            <Text style={styles.studentName}>{item.studentName}</Text>
            <Text style={styles.studentDetails}>
              Class: {item.studentClass} • Roll: {item.studentRollNumber}
            </Text>
          </View>
          <TouchableOpacity
            style={styles.returnButton}
            onPress={() => handleReturnItem(item)}
          >
            <MaterialIcons name="assignment-return" size={20} color={FitSchoolColors.primary} />
            <Text style={styles.returnButtonText}>Return</Text>
          </TouchableOpacity>
        </View>
        <View style={styles.issuedBody}>
          <View style={styles.equipmentDetail}>
            <MaterialIcons name="sports" size={18} color={FitSchoolColors.textSecondary} />
            <Text style={styles.equipmentDetailText}>
              {item.equipmentName} × {item.quantity}
            </Text>
          </View>
          <View style={styles.timestampContainer}>
            <MaterialIcons name="access-time" size={14} color={FitSchoolColors.textMuted} />
            <Text style={styles.timestamp}>
              {formattedDate} at {formattedTime}
            </Text>
          </View>
        </View>
      </View>
    );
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
          <Text style={styles.headerTitle}>Equipment Tracking</Text>
        </View>
      </View>

      {/* Real-Time Inventory Summary */}
      <View style={styles.summaryBar}>
        <View style={styles.summaryItem}>
          <MaterialIcons name="inventory" size={28} color={FitSchoolColors.primary} />
          <View style={styles.summaryTextContainer}>
            <Text style={styles.summaryLabel}>Total Stock</Text>
            <Text style={styles.summaryValue}>{totalStock}</Text>
          </View>
        </View>
        <View style={styles.summaryDivider} />
        <View style={styles.summaryItem}>
          <MaterialIcons name="people" size={28} color={FitSchoolColors.action} />
          <View style={styles.summaryTextContainer}>
            <Text style={styles.summaryLabel}>Currently Issued</Text>
            <Text style={[styles.summaryValue, { color: FitSchoolColors.action }]}>
              {currentlyIssued}
            </Text>
          </View>
        </View>
      </View>

      {/* Tabs */}
      <View style={styles.tabContainer}>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "inventory" && styles.tabActive,
          ]}
          onPress={() => setActiveTab("inventory")}
        >
          <MaterialIcons
            name="inventory-2"
            size={20}
            color={activeTab === "inventory" ? FitSchoolColors.primary : FitSchoolColors.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "inventory" && styles.tabTextActive,
            ]}
          >
            Inventory
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.tab,
            activeTab === "issued" && styles.tabActive,
          ]}
          onPress={() => setActiveTab("issued")}
        >
          <MaterialIcons
            name="assignment"
            size={20}
            color={activeTab === "issued" ? FitSchoolColors.primary : FitSchoolColors.textMuted}
          />
          <Text
            style={[
              styles.tabText,
              activeTab === "issued" && styles.tabTextActive,
            ]}
          >
            Current Issues ({issuedItems.length})
          </Text>
        </TouchableOpacity>
      </View>

      {/* Content */}
      {activeTab === "inventory" ? (
        <FlatList
          data={equipment}
          renderItem={renderEquipmentItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcons name="inventory" size={64} color={FitSchoolColors.border} />
              <Text style={styles.emptyText}>No equipment added yet</Text>
            </View>
          }
        />
      ) : (
        <FlatList
          data={issuedItems}
          renderItem={renderIssuedItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcons name="assignment" size={64} color={FitSchoolColors.border} />
              <Text style={styles.emptyText}>No active issues</Text>
              <Text style={styles.emptySubtext}>Issue equipment from the Inventory tab</Text>
            </View>
          }
        />
      )}

      {/* Issue Equipment Modal */}
      <Modal
        visible={showIssueModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowIssueModal(false);
          setSelectedEquipment(null);
          setSelectedStudent(null);
          setIssueQuantity("");
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Issue Equipment</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowIssueModal(false);
                  setSelectedEquipment(null);
                  setSelectedClass(null);
                  setSelectedStudent(null);
                  setIssueQuantity("");
                }}
              >
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            {/* Breadcrumb Navigation */}
            <View style={styles.breadcrumbContainer}>
              <TouchableOpacity style={styles.breadcrumbItem}>
                <MaterialIcons name="store" size={16} color={FitSchoolColors.primary} />
                <Text style={styles.breadcrumbText}>Sports Store</Text>
              </TouchableOpacity>
              {selectedClass && (
                <>
                  <MaterialIcons name="chevron-right" size={16} color={FitSchoolColors.textMuted} />
                  <TouchableOpacity 
                    style={styles.breadcrumbItem}
                    onPress={() => {
                      setSelectedStudent(null);
                      handleSelectClass();
                    }}
                  >
                    <Text style={styles.breadcrumbText}>
                      Class {selectedClass.grade}{selectedClass.section}
                    </Text>
                  </TouchableOpacity>
                </>
              )}
              {selectedStudent && (
                <>
                  <MaterialIcons name="chevron-right" size={16} color={FitSchoolColors.textMuted} />
                  <TouchableOpacity style={styles.breadcrumbItem}>
                    <Text style={styles.breadcrumbTextActive}>{selectedStudent.name}</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            {selectedEquipment && (
              <>
                {/* Equipment Info */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>Equipment</Text>
                  <View style={styles.selectedBox}>
                    <MaterialIcons name="sports" size={24} color={FitSchoolColors.primary} />
                    <Text style={styles.selectedText}>{selectedEquipment.name}</Text>
                  </View>
                </View>

                {/* Class & Student Selection */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>Class & Student</Text>
                  {selectedStudent && selectedClass ? (
                    <TouchableOpacity
                      style={styles.selectedBox}
                      onPress={handleSelectClass}
                    >
                      <MaterialIcons name="person" size={24} color={FitSchoolColors.primary} />
                      <View style={styles.selectedStudentInfo}>
                        <Text style={styles.selectedText}>{selectedStudent.name}</Text>
                        <Text style={styles.selectedSubtext}>
                          {selectedClass.grade}{selectedClass.section} • Roll: {selectedStudent.rollNumber}
                        </Text>
                      </View>
                      <MaterialIcons name="edit" size={20} color={FitSchoolColors.primary} />
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={styles.selectButton}
                      onPress={handleSelectClass}
                    >
                      <MaterialIcons name="school" size={20} color={FitSchoolColors.primary} />
                      <Text style={styles.selectButtonText}>Select Class & Student</Text>
                    </TouchableOpacity>
                  )}
                </View>

                {/* Quantity Input */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalLabel}>Quantity</Text>
                  <TextInput
                    style={styles.modalInput}
                    placeholder="Enter quantity"
                    placeholderTextColor={FitSchoolColors.textMuted}
                    keyboardType="number-pad"
                    value={issueQuantity}
                    onChangeText={setIssueQuantity}
                  />
                </View>

                {/* Issue Button */}
                <TouchableOpacity
                  style={[
                    styles.confirmButton,
                    (!selectedStudent || !issueQuantity) && styles.confirmButtonDisabled,
                  ]}
                  onPress={handleConfirmIssue}
                  disabled={!selectedStudent || !issueQuantity}
                >
                  <MaterialIcons name="check" size={20} color="#FFF" />
                  <Text style={styles.confirmButtonText}>Issue to Student</Text>
                </TouchableOpacity>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Student Selection Modal */}
      <Modal
        visible={showStudentModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowStudentModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Student</Text>
              <TouchableOpacity onPress={() => setShowStudentModal(false)}>
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            {/* Breadcrumb Navigation */}
            <View style={styles.breadcrumbContainer}>
              <TouchableOpacity 
                style={styles.breadcrumbItem}
                onPress={() => setShowStudentModal(false)}
              >
                <MaterialIcons name="store" size={16} color={FitSchoolColors.primary} />
                <Text style={styles.breadcrumbText}>Sports Store</Text>
              </TouchableOpacity>
              <MaterialIcons name="chevron-right" size={16} color={FitSchoolColors.textMuted} />
              {selectedClass && (
                <>
                  <TouchableOpacity 
                    style={styles.breadcrumbItem}
                    onPress={() => {
                      setShowStudentModal(false);
                      setTimeout(() => setShowClassModal(true), 300);
                    }}
                  >
                    <Text style={styles.breadcrumbText}>
                      Class {selectedClass.grade}{selectedClass.section}
                    </Text>
                  </TouchableOpacity>
                  <MaterialIcons name="chevron-right" size={16} color={FitSchoolColors.textMuted} />
                </>
              )}
              <TouchableOpacity style={styles.breadcrumbItem}>
                <Text style={styles.breadcrumbTextActive}>Select Student</Text>
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <MaterialIcons name="search" size={20} color={FitSchoolColors.primary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by name or roll number..."
                placeholderTextColor={FitSchoolColors.textMuted}
                value={studentSearchQuery}
                onChangeText={setStudentSearchQuery}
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
                    <MaterialIcons name="person" size={24} color={FitSchoolColors.primary} />
                  </View>
                  <View style={styles.studentItemInfo}>
                    <Text style={styles.studentItemName}>{item.name}</Text>
                    <Text style={styles.studentItemDetails}>
                      Roll: {item.rollNumber} • {item.gender}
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

      {/* Class Selection Modal */}
      <Modal
        visible={showClassModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowClassModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Class</Text>
              <TouchableOpacity onPress={() => setShowClassModal(false)}>
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            {/* Breadcrumb Navigation */}
            <View style={styles.breadcrumbContainer}>
              <TouchableOpacity 
                style={styles.breadcrumbItem}
                onPress={() => setShowClassModal(false)}
              >
                <MaterialIcons name="store" size={16} color={FitSchoolColors.primary} />
                <Text style={styles.breadcrumbText}>Sports Store</Text>
              </TouchableOpacity>
              <MaterialIcons name="chevron-right" size={16} color={FitSchoolColors.textMuted} />
              <TouchableOpacity style={styles.breadcrumbItem}>
                <Text style={styles.breadcrumbTextActive}>Select Class</Text>
              </TouchableOpacity>
            </View>

            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <MaterialIcons name="search" size={20} color={FitSchoolColors.primary} />
              <TextInput
                style={styles.searchInput}
                placeholder="Search by class name or grade..."
                placeholderTextColor={FitSchoolColors.textMuted}
                value={classSearchQuery}
                onChangeText={setClassSearchQuery}
              />
            </View>

            {/* Class List */}
            <FlatList
              data={filteredClasses}
              keyExtractor={(item) => item.id.toString()}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.classItem}
                  onPress={() => handleClassSelected(item)}
                >
                  <View style={styles.classItemIcon}>
                    <MaterialIcons name="school" size={24} color={FitSchoolColors.primary} />
                  </View>
                  <View style={styles.classItemInfo}>
                    <Text style={styles.classItemName}>
                      {item.grade}{item.section || ""}
                    </Text>
                    <Text style={styles.classItemDetails}>
                      {item.name} • {item.academicYear}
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
                  <Text style={styles.emptyText}>No classes found</Text>
                </View>
              }
            />
          </View>
        </View>
      </Modal>

      {/* Success Screen Modal */}
      <Modal
        visible={showSuccessModal}
        animationType="fade"
        transparent={true}
        onRequestClose={handleCloseSuccess}
      >
        <View style={styles.successOverlay}>
          <View style={styles.successContent}>
            {/* Success Icon */}
            <View style={styles.successIconContainer}>
              <MaterialIcons name="check-circle" size={80} color={FitSchoolColors.success} />
            </View>

            <Text style={styles.successTitle}>Equipment Issued Successfully!</Text>

            {/* Student Profile Card */}
            {selectedStudent && selectedClass && selectedEquipment && (
              <View style={styles.profileCard}>
                {/* Student Header */}
                <View style={styles.profileHeader}>
                  <View style={styles.profileIconCircle}>
                    <MaterialIcons name="person" size={40} color={FitSchoolColors.primary} />
                  </View>
                  <View style={styles.profileHeaderText}>
                    <Text style={styles.profileName}>{selectedStudent.name}</Text>
                    <Text style={styles.profileClass}>
                      Class {selectedClass.grade}{selectedClass.section} • Roll #{selectedStudent.rollNumber}
                    </Text>
                  </View>
                </View>

                {/* Divider */}
                <View style={styles.profileDivider} />

                {/* Equipment Details */}
                <View style={styles.profileSection}>
                  <Text style={styles.profileSectionLabel}>Equipment Issued</Text>
                  <View style={styles.equipmentIssuedCard}>
                    <MaterialIcons name="sports" size={28} color={FitSchoolColors.primary} />
                    <View style={styles.equipmentIssuedInfo}>
                      <Text style={styles.equipmentIssuedName}>
                        {issueQuantity}x {selectedEquipment.name}
                      </Text>
                      <Text style={styles.equipmentIssuedTime}>
                        Issued on {issuanceTimestamp}
                      </Text>
                    </View>
                  </View>
                </View>

                {/* Contact Info (if available) */}
                {selectedStudent.contactNumber && (
                  <View style={styles.profileSection}>
                    <Text style={styles.profileSectionLabel}>Contact Number</Text>
                    <Text style={styles.profileSectionValue}>
                      {selectedStudent.contactNumber}
                    </Text>
                  </View>
                )}
              </View>
            )}

            {/* Action Buttons */}
            <View style={styles.successActions}>
              <TouchableOpacity
                style={styles.successButtonPrimary}
                onPress={handleCloseSuccess}
              >
                <MaterialIcons name="check" size={20} color="#FFF" />
                <Text style={styles.successButtonPrimaryText}>Done</Text>
              </TouchableOpacity>
            </View>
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
    gap: 12,
    backgroundColor: FitSchoolColors.primary,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255, 255, 255, 0.15)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.3)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  headerTitleContainer: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  // Real-Time Inventory Summary
  summaryBar: {
    flexDirection: "row",
    backgroundColor: FitSchoolColors.surface,
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 20,
    borderRadius: 20,
    borderWidth: 0,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  summaryItem: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  summaryTextContainer: {
    flex: 1,
  },
  summaryLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: FitSchoolColors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: "800",
    color: FitSchoolColors.primary,
    letterSpacing: -0.5,
  },
  summaryDivider: {
    width: 1.5,
    backgroundColor: FitSchoolColors.border,
  },
  // Tabs
  tabContainer: {
    flexDirection: "row",
    marginHorizontal: 20,
    marginBottom: 16,
    padding: 4,
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 16,
    borderWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 2,
  },
  tab: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    gap: 8,
  },
  tabActive: {
    backgroundColor: FitSchoolColors.primary,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: "700",
    color: FitSchoolColors.textMuted,
    letterSpacing: 0.3,
  },
  tabTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 100,
  },
  // Equipment Cards
  equipmentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.surface,
    padding: 18,
    borderRadius: 20,
    borderWidth: 0,
    marginBottom: 12,
    gap: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 12,
    elevation: 3,
  },
  equipmentInfo: {
    flex: 1,
  },
  equipmentName: {
    fontSize: 18,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 10,
    letterSpacing: -0.3,
  },
  stockRow: {
    flexDirection: "row",
    gap: 16,
  },
  stockItem: {
    gap: 4,
  },
  stockLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: FitSchoolColors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  stockValue: {
    fontSize: 18,
    fontWeight: "800",
  },
  issueButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.primary,
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 14,
    borderWidth: 0,
    gap: 6,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  issueButtonDisabled: {
    backgroundColor: FitSchoolColors.border,
    borderColor: FitSchoolColors.borderDark,
  },
  issueButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: "#FFF",
    letterSpacing: 0.3,
  },
  issueButtonTextDisabled: {
    color: FitSchoolColors.textMuted,
  },
  // Issued Cards
  issuedCard: {
    backgroundColor: "#F0F7FF",
    padding: 18,
    borderRadius: 20,
    borderWidth: 0,
    marginBottom: 12,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  issuedHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 12,
  },
  studentInfo: {
    flex: 1,
  },
  studentName: {
    fontSize: 18,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  studentDetails: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
    letterSpacing: 0.2,
  },
  returnButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.primary,
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 0,
    gap: 6,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 6,
    elevation: 3,
  },
  returnButtonText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  issuedBody: {
    gap: 8,
  },
  equipmentDetail: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  equipmentDetailText: {
    fontSize: 15,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  timestampContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  timestamp: {
    fontSize: 12,
    fontWeight: "600",
    color: FitSchoolColors.textMuted,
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
    maxHeight: "80%",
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
  modalTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: FitSchoolColors.text,
    letterSpacing: -0.5,
  },
  // Breadcrumb Navigation
  breadcrumbContainer: {
    flexDirection: "row",
    alignItems: "center",
    flexWrap: "wrap",
    paddingVertical: 14,
    paddingHorizontal: 18,
    backgroundColor: FitSchoolColors.primaryLight,
    borderRadius: 14,
    borderWidth: 0,
    marginBottom: 20,
    gap: 6,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 1,
  },
  breadcrumbItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  breadcrumbText: {
    fontSize: 13,
    fontWeight: "700",
    color: FitSchoolColors.primary,
    letterSpacing: 0.2,
  },
  breadcrumbTextActive: {
    fontSize: 13,
    fontWeight: "800",
    color: FitSchoolColors.text,
    letterSpacing: 0.2,
  },
  modalSection: {
    marginBottom: 20,
  },
  modalLabel: {
    fontSize: 13,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  selectedBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.primaryLight,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    gap: 12,
  },
  selectedText: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  selectedStudentInfo: {
    flex: 1,
  },
  selectedSubtext: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
    marginTop: 2,
  },
  selectButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.primaryLight,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    gap: 8,
  },
  selectButtonText: {
    fontSize: 15,
    fontWeight: "800",
    color: FitSchoolColors.primary,
    letterSpacing: 0.3,
  },
  modalInput: {
    backgroundColor: FitSchoolColors.background,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    padding: 16,
    borderRadius: 12,
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  confirmButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.primary,
    paddingVertical: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primaryDark,
    gap: 10,
    marginTop: 8,
  },
  confirmButtonDisabled: {
    backgroundColor: FitSchoolColors.border,
    borderColor: FitSchoolColors.borderDark,
  },
  confirmButtonText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFF",
    letterSpacing: 0.5,
  },
  // Search
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.background,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    gap: 10,
    marginBottom: 16,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: FitSchoolColors.text,
  },
  // Student List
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
    backgroundColor: FitSchoolColors.primaryLight,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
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
  // Class List
  classItem: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    borderBottomWidth: 1.5,
    borderBottomColor: FitSchoolColors.border,
    gap: 12,
  },
  classItemIcon: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.primaryLight,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  classItemInfo: {
    flex: 1,
  },
  classItemName: {
    fontSize: 18,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 4,
  },
  classItemDetails: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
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
    marginBottom: 32,
    letterSpacing: -0.5,
  },
  // Profile Card
  profileCard: {
    width: "100%",
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    padding: 24,
    marginBottom: 24,
  },
  profileHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
    marginBottom: 20,
  },
  profileIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: FitSchoolColors.primaryLight,
    borderWidth: 2,
    borderColor: FitSchoolColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  profileHeaderText: {
    flex: 1,
  },
  profileName: {
    fontSize: 22,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 6,
    letterSpacing: -0.5,
  },
  profileClass: {
    fontSize: 15,
    fontWeight: "700",
    color: FitSchoolColors.textSecondary,
    letterSpacing: 0.2,
  },
  profileDivider: {
    height: 1.5,
    backgroundColor: FitSchoolColors.border,
    marginBottom: 20,
  },
  profileSection: {
    marginBottom: 20,
  },
  profileSectionLabel: {
    fontSize: 12,
    fontWeight: "800",
    color: FitSchoolColors.textMuted,
    textTransform: "uppercase",
    letterSpacing: 1,
    marginBottom: 12,
  },
  profileSectionValue: {
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  equipmentIssuedCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.primaryLight,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    gap: 12,
  },
  equipmentIssuedInfo: {
    flex: 1,
  },
  equipmentIssuedName: {
    fontSize: 18,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 4,
  },
  equipmentIssuedTime: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
  },
  // Success Actions
  successActions: {
    width: "100%",
    gap: 12,
  },
  successButtonPrimary: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.primary,
    paddingVertical: 18,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primaryDark,
    gap: 10,
  },
  successButtonPrimaryText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFF",
    letterSpacing: 0.5,
  },
});
