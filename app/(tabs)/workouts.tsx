import React, { useCallback, useEffect, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    RefreshControl,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from "react-native";

import { IconSymbol } from "@/components/ui/icon-symbol";
import { FitSchoolColors } from "@/constants/colors";
import { Class, localStorage } from "@/services/local-storage";

interface ClassWithCount extends Class {
  studentCount: number;
}

export default function WorkoutsScreen() {
  const [classes, setClasses] = useState<ClassWithCount[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadClasses = useCallback(async () => {
    try {
      await localStorage.init();
      const allClasses = await localStorage.getClasses();
      const classesWithCount = await Promise.all(
        allClasses.map(async (cls) => ({
          ...cls,
          studentCount: await localStorage.getStudentCountByClass(cls.id),
        })),
      );
      setClasses(classesWithCount);
    } catch (error) {
      console.error("Error loading classes:", error);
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

  const handleTest = (classItem: ClassWithCount) => {
    console.log("Test button clicked for class:", classItem.name);
    // Add your test logic here
  };

  const renderClassItem = ({ item }: { item: ClassWithCount }) => (
    <View style={styles.classCard}>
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
            {item.grade}
            {item.section ? ` • Section ${item.section}` : ""} •{" "}
            {item.academicYear}
          </Text>
          <Text style={styles.studentCount}>
            {item.studentCount}{" "}
            {item.studentCount === 1 ? "student" : "students"}
          </Text>
        </View>
      </View>
      <TouchableOpacity
        style={styles.testButton}
        onPress={() => handleTest(item)}
      >
        <Text style={styles.testButtonText}>Test</Text>
      </TouchableOpacity>
    </View>
  );

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={FitSchoolColors.primary} />
        <Text style={styles.loadingText}>Loading classes...</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View style={styles.headerIconContainer}>
            <IconSymbol
              name="figure.run"
              size={28}
              color="#FFFFFF"
            />
          </View>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Fitness Tests</Text>
            <Text style={styles.headerSubtitle}>Select a class to begin testing</Text>
          </View>
        </View>
      </View>

      <FlatList
        data={classes}
        renderItem={renderClassItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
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
              name="person.3.fill"
              size={64}
              color={FitSchoolColors.textSecondary}
            />
            <Text style={styles.emptyText}>No classes yet</Text>
            <Text style={styles.emptySubtext}>
              Create classes first to start testing
            </Text>
          </View>
        }
      />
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
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    gap: 16,
  },
  headerIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 18,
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
  headerTextContainer: {
    flex: 1,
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
  listContent: {
    padding: 20,
    paddingTop: 24,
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
    minHeight: 100,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 4,
    borderWidth: 0,
  },
  classInfo: {
    flexDirection: "row",
    alignItems: "center",
    flex: 1,
  },
  classIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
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
    marginBottom: 6,
    letterSpacing: -0.3,
  },
  classMeta: {
    fontSize: 14,
    color: FitSchoolColors.textSecondary,
    marginBottom: 6,
    fontWeight: "600",
  },
  studentCount: {
    fontSize: 14,
    color: FitSchoolColors.primary,
    fontWeight: "700",
  },
  testButton: {
    backgroundColor: FitSchoolColors.primary,
    paddingHorizontal: 28,
    paddingVertical: 16,
    borderRadius: 16,
    marginLeft: 16,
    minHeight: 56,
    minWidth: 100,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: FitSchoolColors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  testButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  emptyContainer: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 120,
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 22,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginTop: 24,
    marginBottom: 12,
    letterSpacing: -0.3,
  },
  emptySubtext: {
    fontSize: 15,
    color: FitSchoolColors.textSecondary,
    textAlign: "center",
    fontWeight: "600",
    lineHeight: 22,
  },
});
