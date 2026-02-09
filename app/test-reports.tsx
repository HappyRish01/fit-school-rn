import { MaterialIcons } from "@expo/vector-icons";
import { File, Paths } from "expo-file-system";
import * as Sharing from "expo-sharing";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import * as XLSX from "xlsx";

import { FitSchoolColors } from "@/constants/colors";
import { Class, localStorage, Student, TestRecord } from "@/services/local-storage";

interface TestSummary {
  testType: string;
  dateOfTest: string;
  studentCount: number;
  records: TestRecord[];
}

export default function TestReportsScreen() {
  const router = useRouter();
  const [classes, setClasses] = useState<Class[]>([]);
  const [students, setStudents] = useState<Student[]>([]);
  const [testRecords, setTestRecords] = useState<TestRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);

  // Selection states
  const [selectedClass, setSelectedClass] = useState<Class | null>(null);
  const [showTestListModal, setShowTestListModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      const [classesData, studentsData, recordsData] = await Promise.all([
        localStorage.getClasses(),
        localStorage.getStudents(),
        localStorage.getTestRecords(),
      ]);

      setClasses(classesData);
      setStudents(studentsData);
      setTestRecords(recordsData);
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert("Error", "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleClassSelected = (classItem: Class) => {
    setSelectedClass(classItem);
    setShowTestListModal(true);
  };

  const getTestsForClass = (): TestSummary[] => {
    if (!selectedClass) return [];

    const classTests = testRecords.filter(
      (record) => record.classId === selectedClass.id
    );

    // Group by test type and date
    const grouped = classTests.reduce((acc, record) => {
      const key = `${record.testType}_${record.dateOfTest}`;
      if (!acc[key]) {
        acc[key] = {
          testType: record.testType,
          dateOfTest: record.dateOfTest,
          studentCount: 0,
          records: [],
        };
      }
      acc[key].records.push(record);
      acc[key].studentCount = acc[key].records.length;
      return acc;
    }, {} as Record<string, TestSummary>);

    return Object.values(grouped).sort(
      (a, b) =>
        new Date(b.dateOfTest).getTime() - new Date(a.dateOfTest).getTime()
    );
  };

  const generateExcel = async (test: TestSummary) => {
    if (!selectedClass) return;

    try {
      setGenerating(true);

      // Prepare data for Excel
      const excelData = test.records.map((record) => {
        const student = students.find((s) => s.id === record.studentId);
        return {
          "Student Name": student?.name || "Unknown",
          "Roll Number": student?.rollNumber || "N/A",
          "Class/Section": `${selectedClass.grade}${selectedClass.section || ""}`,
          "Test Type": record.testType,
          Score: record.score,
          Grade: record.grade,
          "Date of Test": new Date(record.dateOfTest).toLocaleDateString("en-IN"),
        };
      });

      // Create workbook and worksheet
      const ws = XLSX.utils.json_to_sheet(excelData);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, "Test Results");

      // Set column widths
      ws["!cols"] = [
        { wch: 20 }, // Student Name
        { wch: 12 }, // Roll Number
        { wch: 15 }, // Class/Section
        { wch: 20 }, // Test Type
        { wch: 10 }, // Score
        { wch: 10 }, // Grade
        { wch: 15 }, // Date of Test
      ];

      // Generate file
      const wbout = XLSX.write(wb, { type: "base64", bookType: "xlsx" });

      // Create filename
      const dateStr = new Date(test.dateOfTest)
        .toISOString()
        .split("T")[0]
        .replace(/-/g, "");
      const className = `${selectedClass.grade}${selectedClass.section || ""}`;
      const fileName = `Class_${className}_Test_${dateStr}.xlsx`;

      // Save file using new API
      const file = new File(Paths.document, fileName);
      await file.create({ overwrite: true });
      await file.write(wbout);

      // Check if sharing is available
      const isAvailable = await Sharing.isAvailableAsync();
      if (isAvailable) {
        await Sharing.shareAsync(file.uri, {
          mimeType:
            "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
          dialogTitle: "Share Test Report",
          UTI: "com.microsoft.excel.xlsx",
        });
      } else {
        Alert.alert(
          "Success",
          `Report generated successfully!\nSaved as: ${fileName}`,
          [{ text: "OK" }]
        );
      }
    } catch (error) {
      console.error("Error generating Excel:", error);
      Alert.alert("Error", "Failed to generate Excel report");
    } finally {
      setGenerating(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={FitSchoolColors.emerald} />
        <Text style={styles.loadingText}>Loading reports...</Text>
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
          activeOpacity={0.7}
        >
          <MaterialIcons name="arrow-back" size={24} color={FitSchoolColors.text} />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <View style={styles.headerTitleRow}>
            <MaterialIcons name="description" size={28} color={FitSchoolColors.emerald} />
            <Text style={styles.headerTitle}>Test Reports</Text>
          </View>
          <Text style={styles.headerSubtitle}>Excel Generation & Export</Text>
        </View>
      </View>

      {/* Class Selection List */}
      <View style={styles.content}>
        <View style={styles.sectionHeader}>
          <MaterialIcons name="school" size={24} color={FitSchoolColors.emerald} />
          <Text style={styles.sectionTitle}>Select Class</Text>
        </View>

        <FlatList
          data={classes}
          keyExtractor={(item) => item.id.toString()}
          renderItem={({ item }) => {
            const classStudents = students.filter((s) => s.classId === item.id);
            const classTests = testRecords.filter((t) => t.classId === item.id);
            const uniqueTests = new Set(classTests.map((t) => t.testType)).size;

            return (
              <TouchableOpacity
                style={styles.classCard}
                onPress={() => handleClassSelected(item)}
                activeOpacity={0.7}
              >
                <View style={styles.classIconContainer}>
                  <MaterialIcons name="class" size={32} color={FitSchoolColors.emerald} />
                </View>
                <View style={styles.classInfo}>
                  <Text style={styles.className}>
                    Class {item.grade}
                    {item.section}
                  </Text>
                  <Text style={styles.classDetails}>
                    {classStudents.length} Students • {uniqueTests} Tests
                  </Text>
                </View>
                <View style={styles.classActionContainer}>
                  {uniqueTests > 0 ? (
                    <View style={styles.testCountBadge}>
                      <MaterialIcons
                        name="assignment"
                        size={16}
                        color={FitSchoolColors.emerald}
                      />
                      <Text style={styles.testCountText}>{uniqueTests}</Text>
                    </View>
                  ) : (
                    <Text style={styles.noTestsText}>No tests</Text>
                  )}
                  <MaterialIcons
                    name="chevron-right"
                    size={24}
                    color={FitSchoolColors.textSecondary}
                  />
                </View>
              </TouchableOpacity>
            );
          }}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyContainer}>
              <MaterialIcons name="school" size={64} color={FitSchoolColors.border} />
              <Text style={styles.emptyText}>No classes found</Text>
              <Text style={styles.emptySubtext}>
                Create classes to generate reports
              </Text>
            </View>
          }
        />
      </View>

      {/* Test Selection Modal */}
      <Modal
        visible={showTestListModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowTestListModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            {/* Modal Header */}
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleContainer}>
                <MaterialIcons name="assessment" size={24} color={FitSchoolColors.emerald} />
                <View>
                  <Text style={styles.modalTitle}>
                    {selectedClass
                      ? `Class ${selectedClass.grade}${selectedClass.section || ""}`
                      : "Tests"}
                  </Text>
                  <Text style={styles.modalSubtitle}>Select test to export</Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowTestListModal(false)}
                activeOpacity={0.7}
              >
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            {/* Test List */}
            <ScrollView showsVerticalScrollIndicator={false}>
              {getTestsForClass().map((test, index) => (
                <View key={index} style={styles.testCard}>
                  <View style={styles.testCardHeader}>
                    <View style={styles.testIconContainer}>
                      <MaterialIcons
                        name="fitness-center"
                        size={24}
                        color={FitSchoolColors.emerald}
                      />
                    </View>
                    <View style={styles.testInfo}>
                      <Text style={styles.testName}>{test.testType}</Text>
                      <Text style={styles.testDetails}>
                        {formatDate(test.dateOfTest)} • {test.studentCount}{" "}
                        {test.studentCount === 1 ? "Student" : "Students"}
                      </Text>
                    </View>
                  </View>
                  <TouchableOpacity
                    style={styles.generateButton}
                    onPress={() => generateExcel(test)}
                    disabled={generating}
                    activeOpacity={0.7}
                  >
                    {generating ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <MaterialIcons name="table-chart" size={20} color="#FFFFFF" />
                        <Text style={styles.generateButtonText}>Generate Excel</Text>
                      </>
                    )}
                  </TouchableOpacity>
                </View>
              ))}

              {getTestsForClass().length === 0 && (
                <View style={styles.emptyContainer}>
                  <MaterialIcons
                    name="assignment"
                    size={64}
                    color={FitSchoolColors.border}
                  />
                  <Text style={styles.emptyText}>No tests conducted</Text>
                  <Text style={styles.emptySubtext}>
                    Run fitness tests to generate reports
                  </Text>
                </View>
              )}
            </ScrollView>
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
    backgroundColor: FitSchoolColors.background,
    alignItems: "center",
    justifyContent: "center",
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: "#10B981",
    borderBottomWidth: 0,
    gap: 12,
    shadowColor: "#10B981",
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
    padding: 20,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "800",
    color: FitSchoolColors.text,
    letterSpacing: -0.3,
  },
  listContent: {
    paddingBottom: 20,
  },
  classCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.surface,
    padding: 18,
    borderRadius: 20,
    borderWidth: 0,
    marginBottom: 12,
    gap: 12,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  classIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: "#D1FAE5",
    borderWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  classInfo: {
    flex: 1,
  },
  className: {
    fontSize: 19,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  classDetails: {
    fontSize: 14,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
  },
  classActionContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  testCountBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#D1FAE5",
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 0,
    gap: 4,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  testCountText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#10B981",
  },
  noTestsText: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textMuted,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 60,
    gap: 12,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "700",
    color: FitSchoolColors.textSecondary,
  },
  emptySubtext: {
    fontSize: 14,
    fontWeight: "500",
    color: FitSchoolColors.textMuted,
    textAlign: "center",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: FitSchoolColors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    maxHeight: "85%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 1.5,
    borderBottomColor: FitSchoolColors.border,
  },
  modalTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    flex: 1,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: FitSchoolColors.text,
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
  testCard: {
    backgroundColor: FitSchoolColors.surface,
    marginHorizontal: 20,
    marginTop: 16,
    padding: 18,
    borderRadius: 20,
    borderWidth: 0,
    gap: 16,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 3,
  },
  testCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  testIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "#D1FAE5",
    borderWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  testInfo: {
    flex: 1,
  },
  testName: {
    fontSize: 18,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  testDetails: {
    fontSize: 13,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
  },
  generateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#10B981",
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderRadius: 16,
    borderWidth: 0,
    gap: 8,
    shadowColor: "#10B981",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  generateButtonText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
});
