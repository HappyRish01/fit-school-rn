import { useRouter } from "expo-router";
import React, { useCallback, useEffect, useState } from "react";
import {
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
  View
} from "react-native";

import { ClassCardSkeleton } from "@/components/skeleton-loader";
import { SyncButton } from "@/components/sync-button";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { FitSchoolColors } from "@/constants/colors";
import { Class, localStorage } from "@/services/local-storage";

interface ClassWithCount extends Class {
  studentCount: number;
}

export default function ClassesScreen() {
  const router = useRouter();
  const [classes, setClasses] = useState<ClassWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [modalVisible, setModalVisible] = useState(false);
  const [menuVisible, setMenuVisible] = useState<number | null>(null);
  const [editingClass, setEditingClass] = useState<ClassWithCount | null>(null);

  // Form state
  const [name, setName] = useState("");
  const [grade, setGrade] = useState("");
  const [section, setSection] = useState("");
  const [academicYear, setAcademicYear] = useState("2025-2026");
  const [yearPickerVisible, setYearPickerVisible] = useState(false);

  // Academic year options
  const academicYearOptions = [
    "2024-2025",
    "2025-2026",
    "2026-2027",
    "2027-2028",
    "2028-2029",
  ];

  const loadClasses = useCallback(async () => {
    try {
      await localStorage.init();
      const classList = await localStorage.getClasses();
      const classesWithCount = await Promise.all(
        classList.map(async (cls) => ({
          ...cls,
          studentCount: await localStorage.getStudentCountByClass(cls.id),
        })),
      );
      setClasses(classesWithCount);
    } catch (error) {
      console.error("Error loading classes:", error);
      Alert.alert("Error", "Failed to load classes");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadClasses();
  }, [loadClasses]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadClasses();
  }, [loadClasses]);

  const resetForm = () => {
    setName("");
    setGrade("");
    setSection("");
    setAcademicYear("2025-2026");
    setEditingClass(null);
  };

  const openAddModal = () => {
    resetForm();
    setModalVisible(true);
  };

  const openEditModal = (cls: ClassWithCount) => {
    setEditingClass(cls);
    setName(cls.name);
    setGrade(cls.grade);
    setSection(cls.section || "");
    setAcademicYear(cls.academicYear);
    setModalVisible(true);
  };

  const handleSave = async () => {
    if (!name.trim() || !grade.trim() || !academicYear.trim()) {
      Alert.alert("Error", "Please fill all required fields");
      return;
    }

    try {
      const classData = {
        name: name.trim(),
        grade: grade.trim(),
        section: section.trim() || undefined,
        academicYear: academicYear.trim(),
      };

      if (editingClass) {
        await localStorage.updateClass(editingClass.id, classData);
      } else {
        await localStorage.createClass(classData);
      }

      setModalVisible(false);
      resetForm();
      loadClasses();
    } catch (error: any) {
      console.error("Error saving class:", error);
      Alert.alert("Error", error.message || "Failed to save class");
    }
  };

  const handleDelete = (cls: ClassWithCount) => {
    Alert.alert(
      "Delete Class",
      `Are you sure you want to delete "${cls.name}"? This will also delete all students in this class.`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              await localStorage.deleteClass(cls.id);
              loadClasses();
            } catch (error) {
              console.error("Error deleting class:", error);
              Alert.alert("Error", "Failed to delete class");
            }
          },
        },
      ],
    );
  };

  const navigateToClass = (cls: ClassWithCount) => {
    router.push({
      pathname: "/class/[id]",
      params: { id: cls.id.toString(), name: cls.name },
    });
  };

  const renderClassItem = ({ item }: { item: ClassWithCount }) => (
    <TouchableOpacity
      style={styles.classCard}
      onPress={() => navigateToClass(item)}
      activeOpacity={0.7}
    >
      <View style={styles.classInfo}>
        <View style={styles.classIcon}>
          <IconSymbol
            name="person.3.fill"
            size={24}
            color={FitSchoolColors.primary}
          />
        </View>
        <View style={styles.classDetails}>
          <Text style={styles.className}>{item.name}</Text>
          <Text style={styles.classMeta}>
            Grade {item.grade}
            {item.section ? ` • Section ${item.section}` : ""} •{" "}
            {item.academicYear}
          </Text>
          <Text style={styles.studentCount}>
            {item.studentCount || 0}{" "}
            {item.studentCount === 1 ? "student" : "students"}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.menuButton}
        onPress={(e) => {
          e.stopPropagation();
          setMenuVisible(menuVisible === item.id ? null : item.id);
        }}
      >
        <Text style={styles.menuIcon}>⋮</Text>
      </TouchableOpacity>
    </TouchableOpacity>
  );

  if (loading) {
    return (
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View>
              <Text style={styles.headerTitle}>Classes</Text>
              <Text style={styles.headerSubtitle}>
                Manage your student classes
              </Text>
            </View>
          </View>
        </View>

        {/* Skeleton Loading */}
        <View style={styles.listContent}>
          <ClassCardSkeleton />
          <ClassCardSkeleton />
          <ClassCardSkeleton />
          <ClassCardSkeleton />
          <ClassCardSkeleton />
        </View>
      </View>
    );
  }

  return (
    <TouchableWithoutFeedback onPress={() => setMenuVisible(null)}>
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerTop}>
            <View style={styles.headerTitleContainer}>
              <View style={styles.headerIconContainer}>
                <IconSymbol
                  name="list.clipboard.fill"
                  size={24}
                  color={FitSchoolColors.primary}
                />
              </View>
              <View>
                <Text style={styles.headerTitle}>Classes</Text>
                <Text style={styles.headerSubtitle}>
                  Manage your student classes
                </Text>
              </View>
            </View>
            <SyncButton onSyncComplete={loadClasses} />
          </View>

          {/* Create New Class Button */}
          <TouchableOpacity
            style={styles.createButton}
            onPress={openAddModal}
            activeOpacity={0.8}
          >
            <IconSymbol name="plus" size={20} color="#FFFFFF" />
            <Text style={styles.createButtonText}>Create New Class</Text>
          </TouchableOpacity>
        </View>

        {/* Class List */}
        <FlatList
          data={classes}
          renderItem={renderClassItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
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
                name="folder"
                size={64}
                color={FitSchoolColors.textSecondary}
              />
              <Text style={styles.emptyText}>No classes yet</Text>
              <Text style={styles.emptySubtext}>
                Tap "Create New Class" to get started
              </Text>
            </View>
          }
        />

        {/* Menu Modal */}
        {menuVisible && (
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
                      const cls = classes.find((c) => c.id === menuVisible);
                      if (cls) {
                        setMenuVisible(null);
                        openEditModal(cls);
                      }
                    }}
                  >
                    <Text style={styles.menuItemIcon}>☐</Text>
                    <Text style={styles.menuModalItemText}>Edit Class</Text>
                  </TouchableOpacity>
                  <View style={styles.menuDivider} />
                  <TouchableOpacity
                    style={styles.menuModalItem}
                    onPress={() => {
                      const cls = classes.find((c) => c.id === menuVisible);
                      if (cls) {
                        setMenuVisible(null);
                        handleDelete(cls);
                      }
                    }}
                  >
                    <Text style={styles.menuItemIconDanger}>☒</Text>
                    <Text
                      style={[
                        styles.menuModalItemText,
                        styles.menuModalItemTextDanger,
                      ]}
                    >
                      Delete Class
                    </Text>
                  </TouchableOpacity>
                </View>
              </View>
            </TouchableWithoutFeedback>
          </Modal>
        )}

        {/* Add/Edit Modal */}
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
                    {editingClass ? "Edit Class" : "Add New Class"}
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
                  <Text style={styles.label}>Class Name</Text>
                  <TextInput
                    style={styles.input}
                    value={name}
                    onChangeText={setName}
                    placeholder="e.g., Morning Fitness"
                    placeholderTextColor={FitSchoolColors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Grade *</Text>
                  <TextInput
                    style={styles.input}
                    value={grade}
                    onChangeText={setGrade}
                    placeholder="e.g., 6th"
                    placeholderTextColor={FitSchoolColors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Section (Optional)</Text>
                  <TextInput
                    style={styles.input}
                    value={section}
                    onChangeText={setSection}
                    placeholder="e.g., A"
                    placeholderTextColor={FitSchoolColors.textSecondary}
                  />
                </View>

                <View style={styles.formGroup}>
                  <Text style={styles.label}>Academic Year *</Text>
                  <TouchableOpacity
                    style={styles.selectInput}
                    onPress={() => setYearPickerVisible(true)}
                  >
                    <Text style={styles.selectInputText}>{academicYear}</Text>
                    <IconSymbol
                      name="chevron.down"
                      size={20}
                      color={FitSchoolColors.textSecondary}
                    />
                  </TouchableOpacity>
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
                      {editingClass ? "Update" : "Create"}
                    </Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            </View>
          </View>
        </Modal>

        {/* Year Picker Modal */}
        <Modal
          animationType="fade"
          transparent={true}
          visible={yearPickerVisible}
          onRequestClose={() => setYearPickerVisible(false)}
        >
          <TouchableOpacity
            style={styles.pickerOverlay}
            activeOpacity={1}
            onPress={() => setYearPickerVisible(false)}
          >
            <View style={styles.pickerContent}>
              <View style={styles.pickerHeader}>
                <Text style={styles.pickerTitle}>Select Academic Year</Text>
              </View>
              <ScrollView style={styles.pickerList}>
                {academicYearOptions.map((year) => (
                  <TouchableOpacity
                    key={year}
                    style={[
                      styles.pickerOption,
                      academicYear === year && styles.pickerOptionActive,
                    ]}
                    onPress={() => {
                      setAcademicYear(year);
                      setYearPickerVisible(false);
                    }}
                  >
                    <Text
                      style={[
                        styles.pickerOptionText,
                        academicYear === year && styles.pickerOptionTextActive,
                      ]}
                    >
                      {year}
                    </Text>
                    {academicYear === year && (
                      <IconSymbol
                        name="checkmark"
                        size={20}
                        color={FitSchoolColors.primary}
                      />
                    )}
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </TouchableOpacity>
        </Modal>
      </View>
    </TouchableWithoutFeedback>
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
    paddingHorizontal: 24,
    paddingTop: 64,
    paddingBottom: 24,
    backgroundColor: FitSchoolColors.primary,
    borderBottomWidth: 0,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 12,
  },
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    marginBottom: 20,
  },
  headerTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: "rgba(255, 255, 255, 0.2)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 2,
    borderColor: "rgba(255, 255, 255, 0.3)",
    shadowColor: "rgba(0, 0, 0, 0.2)",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  headerTitle: {
    fontSize: 30,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255, 255, 255, 0.85)",
    marginTop: 6,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  createButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.action,
    paddingVertical: 18,
    paddingHorizontal: 28,
    borderRadius: 18,
    minHeight: 64,
    marginTop: 20,
    gap: 10,
    borderWidth: 0,
    shadowColor: FitSchoolColors.action,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  createButtonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingTop: 20,
    paddingBottom: 100,
  },
  classCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    minHeight: 96,
    borderWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
  },
  classInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  classIcon: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: FitSchoolColors.primaryLight,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    borderWidth: 0,
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  classDetails: {
    flex: 1,
  },
  className: {
    fontSize: 19,
    fontWeight: "800",
    color: FitSchoolColors.text,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  classMeta: {
    fontSize: 14,
    color: FitSchoolColors.textSecondary,
    marginTop: 2,
    fontWeight: "600",
  },
  studentCount: {
    fontSize: 14,
    color: FitSchoolColors.primary,
    marginTop: 8,
    fontWeight: "700",
  },
  menuButton: {
    padding: 14,
    marginLeft: 8,
    minWidth: 48,
    minHeight: 48,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 12,
  },
  menuIcon: {
    fontSize: 28,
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
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 28,
    borderWidth: 0,
    minWidth: 260,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.25,
    shadowRadius: 24,
    elevation: 16,
    overflow: "hidden",
  },
  menuModalItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 20,
    paddingHorizontal: 24,
    minHeight: 68,
    gap: 16,
  },
  menuModalItemText: {
    fontSize: 17,
    fontWeight: "700",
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
    height: 1,
    backgroundColor: FitSchoolColors.border,
    opacity: 0.5,
  },
  emptyContainer: {
    alignItems: "center",
    paddingTop: 120,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginTop: 24,
    letterSpacing: -0.3,
  },
  emptySubtext: {
    fontSize: 15,
    color: FitSchoolColors.textSecondary,
    marginTop: 12,
    textAlign: "center",
    fontWeight: "600",
    lineHeight: 22,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: FitSchoolColors.overlay,
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: FitSchoolColors.surface,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 28,
    paddingBottom: 44,
    borderTopWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -6 },
    shadowOpacity: 0.15,
    shadowRadius: 24,
    elevation: 16,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 28,
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: "800",
    color: FitSchoolColors.text,
    letterSpacing: -0.5,
  },
  formGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 12,
    letterSpacing: 0.2,
  },
  input: {
    borderWidth: 0,
    borderRadius: 18,
    padding: 18,
    fontSize: 17,
    minHeight: 64,
    color: FitSchoolColors.text,
    backgroundColor: FitSchoolColors.background,
    fontWeight: "600",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  selectInput: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    borderRadius: 24,
    padding: 16,
    minHeight: 64, // Thumb-zone
    backgroundColor: FitSchoolColors.background,
  },
  selectInputText: {
    fontSize: 16,
    fontWeight: "600",
    color: FitSchoolColors.text,
  },
  pickerOverlay: {
    flex: 1,
    backgroundColor: FitSchoolColors.overlay,
    justifyContent: "center",
    alignItems: "center",
  },
  pickerContent: {
    backgroundColor: FitSchoolColors.modalBackground,
    borderRadius: 24,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    width: "85%",
    maxHeight: 400,
    overflow: "hidden",
  },
  pickerHeader: {
    padding: 20,
    borderBottomWidth: 1.5,
    borderBottomColor: FitSchoolColors.border,
  },
  pickerTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: FitSchoolColors.text,
    textAlign: "center",
  },
  pickerList: {
    maxHeight: 320,
  },
  pickerOption: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 18,
    minHeight: 64, // Thumb-zone
    borderBottomWidth: 1.5,
    borderBottomColor: FitSchoolColors.border,
  },
  pickerOptionActive: {
    backgroundColor: FitSchoolColors.primaryLight,
  },
  pickerOptionText: {
    fontSize: 16,
    fontWeight: "600",
    color: FitSchoolColors.text,
  },
  pickerOptionTextActive: {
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
    padding: 20,
    minHeight: 64,
    borderRadius: 18,
    backgroundColor: FitSchoolColors.background,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 1,
  },
  cancelButtonText: {
    fontSize: 17,
    fontWeight: "800",
    color: FitSchoolColors.text,
  },
  saveButton: {
    flex: 1,
    padding: 20,
    minHeight: 64,
    borderRadius: 18,
    backgroundColor: FitSchoolColors.action,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 0,
    shadowColor: FitSchoolColors.action,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  saveButtonText: {
    fontSize: 17,
    fontWeight: "800",
    color: "#FFFFFF",
    letterSpacing: 0.3,
  },
});
