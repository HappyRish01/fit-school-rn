import * as DocumentPicker from "expo-document-picker";
import { useLocalSearchParams, useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Modal,
    RefreshControl,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    TouchableWithoutFeedback,
    View,
} from "react-native";
import * as XLSX from "xlsx";

import { IconSymbol } from "@/components/ui/icon-symbol";
import { FitSchoolColors } from "@/constants/colors";
import { Class, localStorage, Student } from "@/services/local-storage";

export default function ClassDetailScreen() {
  const { id, name } = useLocalSearchParams<{ id: string; name: string }>();
  const router = useRouter();
  const classId = parseInt(id, 10);

  const [classInfo, setClassInfo] = useState<Class | null>(null);
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [importInfoVisible, setImportInfoVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState<number | null>(null);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);

  // Form state
  const [studentName, setStudentName] = useState("");
  const [rollNumber, setRollNumber] = useState("");
  const [day, setDay] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState("");
  const [gender, setGender] = useState<"male" | "female" | "other">("male");
  const [contactNumber, setContactNumber] = useState("");

  const loadData = useCallback(async () => {
    try {
      // Ensure database is initialized
      await localStorage.init();

      const [cls, studentList] = await Promise.all([
        localStorage.getClassById(classId),
        localStorage.getStudentsByClass(classId),
      ]);
      setClassInfo(cls);
      setStudents(studentList);
    } catch (error) {
      console.error("Error loading class data:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [classId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadData();
  }, [loadData]);

  const resetForm = () => {
    setStudentName("");
    setRollNumber("");
    setDay("");
    setMonth("");
    setYear("");
    setGender("male");
    setContactNumber("");
    setEditingStudent(null);
  };

  const calculateAge = (dateOfBirth: string): number => {
    const [day, month, year] = dateOfBirth.split("/").map(Number);
    const birthDate = new Date(year, month - 1, day);
    const today = new Date();
    let age = today.getFullYear() - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (
      monthDiff < 0 ||
      (monthDiff === 0 && today.getDate() < birthDate.getDate())
    ) {
      age--;
    }
    return age;
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setStudentName(student.name);
    setRollNumber(student.rollNumber);
    if (student.dateOfBirth) {
      const [d, m, y] = student.dateOfBirth.split("/");
      setDay(d);
      setMonth(m);
      setYear(y);
    }
    setGender(student.gender);
    setContactNumber(student.contactNumber || "");
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!studentName.trim() || !rollNumber.trim() || !day || !month || !year) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    const dayNum = parseInt(day, 10);
    const monthNum = parseInt(month, 10);
    const yearNum = parseInt(year, 10);

    if (isNaN(dayNum) || dayNum < 1 || dayNum > 31) {
      Alert.alert("Error", "Please enter a valid day (1-31)");
      return;
    }

    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12) {
      Alert.alert("Error", "Please enter a valid month (1-12)");
      return;
    }

    if (
      isNaN(yearNum) ||
      yearNum < 1990 ||
      yearNum > new Date().getFullYear()
    ) {
      Alert.alert("Error", "Please enter a valid year");
      return;
    }

    if (contactNumber && contactNumber.length !== 10) {
      Alert.alert("Error", "Contact number must be exactly 10 digits");
      return;
    }

    const dateOfBirth = `${day.padStart(2, "0")}/${month.padStart(2, "0")}/${year}`;
    const age = calculateAge(dateOfBirth);

    try {
      if (editingStudent) {
        await localStorage.updateStudent(editingStudent.id, {
          name: studentName.trim(),
          rollNumber: rollNumber.trim(),
          age,
          gender,
          dateOfBirth,
          contactNumber: contactNumber.trim() || undefined,
        });
      } else {
        await localStorage.createStudent({
          classId,
          name: studentName.trim(),
          rollNumber: rollNumber.trim(),
          age,
          gender,
          dateOfBirth,
          contactNumber: contactNumber.trim() || undefined,
        });
      }
      setModalVisible(false);
      resetForm();
      loadData();
    } catch (error) {
      console.error("Error saving student:", error);
      Alert.alert("Error", "Failed to save student");
    }
  };

  const handleDelete = (student: Student) => {
    Alert.alert(
      "Delete Student",
      `Are you sure you want to delete "${student.name}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await localStorage.deleteStudent(student.id);
              loadData();
            } catch (error) {
              console.error("Error deleting student:", error);
              Alert.alert("Error", "Failed to delete student");
            }
          },
        },
      ],
    );
  };

  const handleExcelImport = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: [
          "application/vnd.ms-excel",
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        ],
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];
      const response = await fetch(file.uri);
      const arrayBuffer = await response.arrayBuffer();
      const data = new Uint8Array(arrayBuffer);
      const workbook = XLSX.read(data, { type: "array" });
      const sheetName = workbook.SheetNames[0];
      const sheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(sheet) as any[];

      if (jsonData.length === 0) {
        Alert.alert("Error", "Excel file is empty");
        return;
      }

      let imported = 0;
      let failed = 0;

      for (const row of jsonData) {
        try {
          const name = row["Name"] || row["name"];
          const rollNumber =
            row["Roll Number"] || row["roll_number"] || row["Roll"];
          const dob =
            row["Date of Birth"] || row["date_of_birth"] || row["DOB"];
          const genderVal = (
            row["Gender"] ||
            row["gender"] ||
            "male"
          ).toLowerCase();
          const contact =
            row["Contact"] || row["contact_number"] || row["Phone"];

          if (!name || !rollNumber || !dob) {
            failed++;
            continue;
          }

          const age = calculateAge(dob);
          const gender =
            genderVal === "female"
              ? "female"
              : genderVal === "other"
                ? "other"
                : "male";

          await localStorage.createStudent({
            classId,
            name: name.toString().trim(),
            rollNumber: rollNumber.toString().trim(),
            age,
            gender,
            dateOfBirth: dob.toString().trim(),
            contactNumber: contact ? contact.toString().trim() : undefined,
          });
          imported++;
        } catch (error) {
          failed++;
          console.error("Error importing row:", error);
        }
      }

      loadData();
      Alert.alert(
        "Import Complete",
        `Successfully imported: ${imported}\nFailed: ${failed}`,
        [{ text: "OK" }],
      );
    } catch (error) {
      console.error("Error importing Excel:", error);
      Alert.alert("Error", "Failed to import Excel file");
    }
  };

  const showImportInfo = () => {
    setImportInfoVisible(true);
  };

  const proceedWithImport = () => {
    setImportInfoVisible(false);
    handleExcelImport();
  };

  const GenderButton = ({
    value,
    label,
    icon,
  }: {
    value: "male" | "female" | "other";
    label: string;
    icon: string;
  }) => (
    <TouchableOpacity
      style={[
        styles.genderButton,
        gender === value && styles.genderButtonActive,
      ]}
      onPress={() => setGender(value)}
    >
      <Text style={styles.genderIcon}>{icon}</Text>
      <Text
        style={[
          styles.genderLabel,
          gender === value && styles.genderLabelActive,
        ]}
      >
        {label}
      </Text>
    </TouchableOpacity>
  );

  const renderStudentItem = ({ item }: { item: Student }) => (
    <View style={styles.studentCard}>
      <View style={styles.studentInfo}>
        <View
          style={[
            styles.avatar,
            { backgroundColor: item.gender === "male" ? "#E3F2FD" : "#FCE4EC" },
          ]}
        >
          <Text style={styles.avatarText}>
            {item.name
              .split(" ")
              .map((n: string) => n[0])
              .join("")
              .toUpperCase()
              .slice(0, 2)}
          </Text>
        </View>
        <View style={styles.studentDetails}>
          <Text style={styles.studentName}>{item.name}</Text>
          <Text style={styles.studentMeta}>
            Roll: {item.rollNumber} • Age: {item.age}
          </Text>
          {item.contactNumber && (
            <Text style={styles.studentContact}>📞 {item.contactNumber}</Text>
          )}
        </View>
      </View>
      <TouchableOpacity
        style={styles.menuButton}
        onPress={() => setMenuVisible(menuVisible === item.id ? null : item.id)}
      >
        <Text style={styles.menuIcon}>⋮</Text>
      </TouchableOpacity>
    </View>
  );

  const renderMenuModal = () => {
    if (!menuVisible) return null;
    const student = students.find((s) => s.id === menuVisible);
    if (!student) return null;

    return (
      <Modal
        animationType="fade"
        transparent={true}
        visible={!!menuVisible}
        onRequestClose={() => setMenuVisible(null)}
      >
        <TouchableWithoutFeedback onPress={() => setMenuVisible(null)}>
          <View style={styles.menuModalOverlay}>
            <View style={styles.menuModalContent}>
              <TouchableOpacity
                style={styles.menuModalItem}
                onPress={() => {
                  setMenuVisible(null);
                  openEditModal(student);
                }}
              >
                <Text style={styles.menuItemIcon}>☐</Text>
                <Text style={styles.menuModalItemText}>Edit Student</Text>
              </TouchableOpacity>
              <View style={styles.menuDivider} />
              <TouchableOpacity
                style={styles.menuModalItem}
                onPress={() => {
                  setMenuVisible(null);
                  handleDelete(student);
                }}
              >
                <Text style={styles.menuItemIconDanger}>☒</Text>
                <Text
                  style={[
                    styles.menuModalItemText,
                    styles.menuModalItemTextDanger,
                  ]}
                >
                  Delete Student
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </TouchableWithoutFeedback>
      </Modal>
    );
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={FitSchoolColors.primary} />
        <Text style={styles.loadingText}>Loading students...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => router.back()}
        >
          <Text style={styles.backArrow}>←</Text>
        </TouchableOpacity>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>{name || classInfo?.name}</Text>
          {classInfo && (
            <Text style={styles.headerSubtitle}>
              Grade {classInfo.grade} • Section {classInfo.section} •{" "}
              {students.length} students
            </Text>
          )}
        </View>
      </View>

      {/* Action Buttons */}
      <View style={styles.actionButtonsContainer}>
        <TouchableOpacity
          style={styles.addButton}
          onPress={openAddModal}
          activeOpacity={0.8}
        >
          <IconSymbol name="person.badge.plus" size={20} color="#FFFFFF" />
          <Text style={styles.addButtonText}>Add Student</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.importButton}
          onPress={showImportInfo}
          activeOpacity={0.8}
        >
          <IconSymbol name="doc.badge.arrow.up" size={20} color="#FFFFFF" />
          <Text style={styles.importButtonText}>Import Excel</Text>
        </TouchableOpacity>
      </View>

      {/* Student List */}
      <FlatList
        data={students}
        renderItem={renderStudentItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        style={{ flex: 1 }}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[FitSchoolColors.primary]}
          />
        }
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <IconSymbol
              name="person.badge.plus"
              size={64}
              color={FitSchoolColors.textSecondary}
            />
            <Text style={styles.emptyText}>No students yet</Text>
            <Text style={styles.emptySubtext}>
              Tap the Add Student button to get started
            </Text>
          </View>
        }
      />

      {/* Menu Modal */}
      {renderMenuModal()}

      {/* Add/Edit Student Modal */}
      <Modal
        animationType="slide"
        transparent={true}
        visible={modalVisible}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <ScrollView showsVerticalScrollIndicator={false}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>
                  {editingStudent ? "Edit Student" : "Add New Student"}
                </Text>
                <TouchableOpacity onPress={() => setModalVisible(false)}>
                  <IconSymbol
                    name="xmark"
                    size={24}
                    color={FitSchoolColors.text}
                  />
                </TouchableOpacity>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Full Name *</Text>
                <TextInput
                  style={styles.input}
                  value={studentName}
                  onChangeText={setStudentName}
                  placeholder="e.g., Arjun Sharma"
                  placeholderTextColor={FitSchoolColors.textSecondary}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Roll Number *</Text>
                <TextInput
                  style={styles.input}
                  value={rollNumber}
                  onChangeText={setRollNumber}
                  placeholder="Enter roll number (e.g., 001, MF001)"
                  placeholderTextColor={FitSchoolColors.textSecondary}
                />
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Date of Birth (DD/MM/YYYY) *</Text>
                <View style={styles.dobRow}>
                  <TextInput
                    style={[styles.input, styles.dobInput]}
                    value={day}
                    onChangeText={(text) => {
                      const num = text.replace(/[^0-9]/g, "").slice(0, 2);
                      const value = parseInt(num, 10);
                      if (num === "" || (value >= 1 && value <= 31)) {
                        setDay(num);
                      }
                    }}
                    placeholder="DD"
                    keyboardType="numeric"
                    maxLength={2}
                    placeholderTextColor={FitSchoolColors.textSecondary}
                  />
                  <Text style={styles.dobSeparator}>/</Text>
                  <TextInput
                    style={[styles.input, styles.dobInput]}
                    value={month}
                    onChangeText={(text) => {
                      const num = text.replace(/[^0-9]/g, "").slice(0, 2);
                      const value = parseInt(num, 10);
                      if (num === "" || (value >= 1 && value <= 12)) {
                        setMonth(num);
                      }
                    }}
                    placeholder="MM"
                    keyboardType="numeric"
                    maxLength={2}
                    placeholderTextColor={FitSchoolColors.textSecondary}
                  />
                  <Text style={styles.dobSeparator}>/</Text>
                  <TextInput
                    style={[styles.input, styles.dobInputYear]}
                    value={year}
                    onChangeText={(text) =>
                      setYear(text.replace(/[^0-9]/g, "").slice(0, 4))
                    }
                    placeholder="YYYY"
                    keyboardType="numeric"
                    maxLength={4}
                    placeholderTextColor={FitSchoolColors.textSecondary}
                  />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Gender</Text>
                <View style={styles.genderRow}>
                  <GenderButton value="male" label="Male" icon="👦" />
                  <GenderButton value="female" label="Female" icon="👧" />
                  <GenderButton value="other" label="Other" icon="🧑" />
                </View>
              </View>

              <View style={styles.formGroup}>
                <Text style={styles.label}>Contact Number (10 digits)</Text>
                <TextInput
                  style={styles.input}
                  value={contactNumber}
                  onChangeText={(text) =>
                    setContactNumber(text.replace(/[^0-9]/g, "").slice(0, 10))
                  }
                  placeholder="Enter 10 digit mobile number"
                  keyboardType="number-pad"
                  maxLength={10}
                  placeholderTextColor={FitSchoolColors.textSecondary}
                />
              </View>

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={styles.cancelButton}
                  onPress={() => setModalVisible(false)}
                >
                  <Text style={styles.cancelButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSave}
                >
                  <Text style={styles.saveButtonText}>
                    {editingStudent ? "Update" : "Add Student"}
                  </Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Import Info Modal */}
      <Modal
        animationType="fade"
        transparent={true}
        visible={importInfoVisible}
        onRequestClose={() => setImportInfoVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.infoModalContent}>
            <View style={styles.infoHeader}>
              <IconSymbol
                name="info.circle.fill"
                size={32}
                color={FitSchoolColors.primary}
              />
              <Text style={styles.infoTitle}>Excel Import Format</Text>
            </View>

            <ScrollView
              style={styles.infoScroll}
              showsVerticalScrollIndicator={false}
            >
              <Text style={styles.infoDescription}>
                Your Excel file should contain the following columns:
              </Text>

              <View style={styles.columnList}>
                <View style={styles.columnItem}>
                  <View style={styles.requiredBadge}>
                    <Text style={styles.requiredText}>Required</Text>
                  </View>
                  <Text style={styles.columnName}>Name</Text>
                  <Text style={styles.columnExample}>e.g., Arjun Sharma</Text>
                </View>

                <View style={styles.columnItem}>
                  <View style={styles.requiredBadge}>
                    <Text style={styles.requiredText}>Required</Text>
                  </View>
                  <Text style={styles.columnName}>Roll Number</Text>
                  <Text style={styles.columnExample}>e.g., MF001</Text>
                </View>

                <View style={styles.columnItem}>
                  <View style={styles.requiredBadge}>
                    <Text style={styles.requiredText}>Required</Text>
                  </View>
                  <Text style={styles.columnName}>Date of Birth</Text>
                  <Text style={styles.columnExample}>
                    Format: DD/MM/YYYY (e.g., 15/06/2010)
                  </Text>
                </View>

                <View style={styles.columnItem}>
                  <View style={styles.optionalBadge}>
                    <Text style={styles.optionalText}>Optional</Text>
                  </View>
                  <Text style={styles.columnName}>Gender</Text>
                  <Text style={styles.columnExample}>
                    male, female, or other
                  </Text>
                </View>

                <View style={styles.columnItem}>
                  <View style={styles.optionalBadge}>
                    <Text style={styles.optionalText}>Optional</Text>
                  </View>
                  <Text style={styles.columnName}>Contact</Text>
                  <Text style={styles.columnExample}>e.g., 9876543210</Text>
                </View>
              </View>

              <View style={styles.infoNote}>
                <IconSymbol
                  name="lightbulb.fill"
                  size={18}
                  color={FitSchoolColors.action}
                />
                <Text style={styles.noteText}>
                  Age will be automatically calculated from the date of birth.
                  Invalid rows will be skipped.
                </Text>
              </View>
            </ScrollView>

            <View style={styles.infoActions}>
              <TouchableOpacity
                style={styles.infoCancelButton}
                onPress={() => setImportInfoVisible(false)}
              >
                <Text style={styles.infoCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.infoContinueButton}
                onPress={proceedWithImport}
              >
                <Text style={styles.infoContinueText}>Select File</Text>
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
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: FitSchoolColors.background,
  },
  loadingText: {
    marginTop: 12,
    fontSize: 16,
    color: FitSchoolColors.textSecondary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: FitSchoolColors.primary,
    borderBottomWidth: 1.5,
    borderBottomColor: FitSchoolColors.border,
  },
  backButton: {
    padding: 8,
    marginRight: 8,
    marginLeft: -8,
    minWidth: 44,
    minHeight: 44,
  },
  backArrow: {
    fontSize: 28,
    color: "#FFFFFF",
    fontWeight: "800",
  },
  headerContent: {
    flex: 1,
  },
  headerTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  headerSubtitle: {
    fontSize: 13,
    color: "rgba(255, 255, 255, 0.9)",
    marginTop: 2,
  },
  listContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
    paddingBottom: 100,
  },
  studentCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: FitSchoolColors.background,
    borderRadius: 12,
    padding: 16,
    marginBottom: 14,
    minHeight: 64,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    position: "relative",
    overflow: "visible",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 2,
  },
  studentInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 14,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
  },
  avatarText: {
    fontSize: 15,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  studentDetails: {
    flex: 1,
  },
  studentName: {
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
    letterSpacing: 0.2,
  },
  studentMeta: {
    fontSize: 13,
    color: FitSchoolColors.textSecondary,
    marginTop: 4,
  },
  studentContact: {
    fontSize: 12,
    color: FitSchoolColors.primary,
    marginTop: 4,
    fontWeight: "600",
  },
  menuButton: {
    padding: 12,
    marginLeft: 8,
    minWidth: 44,
    minHeight: 44,
  },
  menuIcon: {
    fontSize: 26,
    color: FitSchoolColors.text,
    fontWeight: "700",
  },
  menuModalOverlay: {
    flex: 1,
    backgroundColor: FitSchoolColors.overlay,
    justifyContent: "center",
    alignItems: "center",
  },
  menuModalContent: {
    backgroundColor: FitSchoolColors.modalBackground,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    minWidth: 240,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 16,
    elevation: 12,
  },
  menuModalItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 18,
    paddingHorizontal: 20,
    minHeight: 64,
    gap: 14,
  },
  menuModalItemText: {
    fontSize: 16,
    fontWeight: "600",
    color: FitSchoolColors.text,
  },
  menuModalItemTextDanger: {
    color: FitSchoolColors.error,
  },
  menuItemIcon: {
    fontSize: 22,
    color: FitSchoolColors.primary,
  },
  menuItemIconDanger: {
    fontSize: 22,
    color: FitSchoolColors.error,
  },
  menuDivider: {
    height: 1.5,
    backgroundColor: FitSchoolColors.border,
  },
  studentActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  actionButton: {
    padding: 8,
  },
  emptyContainer: {
    alignItems: "center",
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "700",
    color: FitSchoolColors.text,
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: FitSchoolColors.textSecondary,
    marginTop: 10,
    textAlign: "center",
  },
  actionButtonsContainer: {
    flexDirection: "row",
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 16,
    backgroundColor: FitSchoolColors.background,
    borderBottomWidth: 1.5,
    borderBottomColor: FitSchoolColors.border,
  },
  addButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    minHeight: 64,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.primary,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primaryDark,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  addButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  importButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    minHeight: 64,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.action,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.actionHover,
    gap: 10,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
    elevation: 4,
  },
  importButtonText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: FitSchoolColors.overlay,
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: FitSchoolColors.modalBackground,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    paddingBottom: 40,
    maxHeight: "85%",
    borderTopWidth: 1.5,
    borderColor: FitSchoolColors.border,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: FitSchoolColors.text,
    letterSpacing: 0.3,
  },
  formGroup: {
    marginBottom: 20,
  },
  formRow: {
    flexDirection: "row",
  },
  label: {
    fontSize: 15,
    fontWeight: "700",
    color: FitSchoolColors.text,
    marginBottom: 10,
    letterSpacing: 0.2,
  },
  input: {
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 64,
    color: FitSchoolColors.text,
    backgroundColor: FitSchoolColors.background,
  },
  dobRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  dobInput: {
    flex: 1,
    textAlign: "center",
  },
  dobInputYear: {
    flex: 1.5,
    textAlign: "center",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 64,
    color: FitSchoolColors.text,
    backgroundColor: FitSchoolColors.background,
  },
  dobSeparator: {
    fontSize: 22,
    fontWeight: "700",
    color: FitSchoolColors.textSecondary,
  },
  genderRow: {
    flexDirection: "row",
    gap: 12,
  },
  genderButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 16,
    minHeight: 64,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.background,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    gap: 8,
  },
  genderButtonActive: {
    borderColor: FitSchoolColors.primary,
    backgroundColor: FitSchoolColors.primaryLight,
    borderWidth: 2,
  },
  genderIcon: {
    fontSize: 20,
  },
  genderLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
  },
  genderLabelActive: {
    color: FitSchoolColors.primary,
    fontWeight: "700",
  },
  modalActions: {
    flexDirection: "row",
    gap: 16,
    marginTop: 12,
  },
  cancelButton: {
    flex: 1,
    padding: 18,
    minHeight: 64,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.background,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  saveButton: {
    flex: 1,
    padding: 18,
    minHeight: 64,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.action,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.actionHover,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
  infoModalContent: {
    backgroundColor: FitSchoolColors.modalBackground,
    borderRadius: 20,
    padding: 24,
    marginHorizontal: 20,
    maxHeight: "80%",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 10,
  },
  infoHeader: {
    alignItems: "center",
    marginBottom: 20,
    paddingBottom: 16,
    borderBottomWidth: 1.5,
    borderBottomColor: FitSchoolColors.border,
  },
  infoTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginTop: 12,
    letterSpacing: 0.3,
  },
  infoScroll: {
    maxHeight: 400,
  },
  infoDescription: {
    fontSize: 15,
    color: FitSchoolColors.textSecondary,
    marginBottom: 20,
    lineHeight: 22,
  },
  columnList: {
    gap: 16,
  },
  columnItem: {
    backgroundColor: FitSchoolColors.background,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
  },
  requiredBadge: {
    backgroundColor: "#FEE2E2",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  requiredText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#DC2626",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  optionalBadge: {
    backgroundColor: "#E0F2FE",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    alignSelf: "flex-start",
    marginBottom: 8,
  },
  optionalText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#0284C7",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  columnName: {
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
    marginBottom: 4,
    letterSpacing: 0.2,
  },
  columnExample: {
    fontSize: 13,
    color: FitSchoolColors.textSecondary,
    fontStyle: "italic",
  },
  infoNote: {
    flexDirection: "row",
    backgroundColor: "#FEF3C7",
    padding: 14,
    borderRadius: 10,
    marginTop: 20,
    gap: 10,
    alignItems: "flex-start",
  },
  noteText: {
    flex: 1,
    fontSize: 13,
    color: "#78350F",
    lineHeight: 18,
  },
  infoActions: {
    flexDirection: "row",
    gap: 12,
    marginTop: 20,
  },
  infoCancelButton: {
    flex: 1,
    padding: 16,
    minHeight: 64,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.background,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
  },
  infoCancelText: {
    fontSize: 15,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  infoContinueButton: {
    flex: 1,
    padding: 16,
    minHeight: 64,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.primary,
    alignItems: "center",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primaryDark,
  },
  infoContinueText: {
    fontSize: 15,
    fontWeight: "700",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
});
