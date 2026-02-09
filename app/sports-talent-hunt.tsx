import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import React, { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  FlatList,
  Modal,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { FitSchoolColors } from "@/constants/colors";
import { Class, localStorage, Student, TestRecord } from "@/services/local-storage";

interface AnthropometricData {
  id: number;
  studentId: number;
  height: number; // in cm
  weight: number; // in kg
  wingspan: number; // in cm
  dateRecorded: string;
}

interface ScoutingTest {
  id: number;
  studentId: number;
  testType: "Tennis Potential" | "Wrestling Potential" | "Other";
  reactionTime?: number; // ms
  handEyeCoordination?: number; // score
  gripStrength?: number; // kg
  coreStability?: number; // score
  notes: string;
  dateRecorded: string;
}

interface TalentProfile {
  student: Student;
  class: Class;
  testRecords: TestRecord[];
  anthropometric?: AnthropometricData;
  scoutingTests: ScoutingTest[];
  talentScore: number;
  isTalentAlert: boolean;
  categories: string[];
}

type FilterType = "all" | "sprinters" | "power" | "endurance" | "elite";

export default function SportsTalentHuntScreen() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [students, setStudents] = useState<Student[]>([]);
  const [classes, setClasses] = useState<Class[]>([]);
  const [testRecords, setTestRecords] = useState<TestRecord[]>([]);
  const [talentProfiles, setTalentProfiles] = useState<TalentProfile[]>([]);
  const [filteredProfiles, setFilteredProfiles] = useState<TalentProfile[]>([]);
  const [activeFilter, setActiveFilter] = useState<FilterType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modal states
  const [showProfileModal, setShowProfileModal] = useState(false);
  const [selectedProfile, setSelectedProfile] = useState<TalentProfile | null>(null);
  const [showScoutingModal, setShowScoutingModal] = useState(false);
  const [showAnthroModal, setShowAnthroModal] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    applyFilter();
  }, [activeFilter, talentProfiles, searchQuery]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [studentsData, classesData, recordsData] = await Promise.all([
        localStorage.getStudents(),
        localStorage.getClasses(),
        localStorage.getTestRecords(),
      ]);

      setStudents(studentsData);
      setClasses(classesData);
      setTestRecords(recordsData);

      // Analyze talent
      const profiles = analyzeTalent(studentsData, classesData, recordsData);
      setTalentProfiles(profiles);
    } catch (error) {
      console.error("Error loading data:", error);
      Alert.alert("Error", "Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const analyzeTalent = (
    students: Student[],
    classes: Class[],
    records: TestRecord[]
  ): TalentProfile[] => {
    return students.map((student) => {
      const studentClass = classes.find((c) => c.id === student.classId);
      const studentRecords = records.filter((r) => r.studentId === student.id);
      const categories: string[] = [];
      let aPlusCount = 0;

      // Count A+ grades
      studentRecords.forEach((record) => {
        if (record.grade === "A+") {
          aPlusCount++;
          if (!categories.includes(record.testType)) {
            categories.push(record.testType);
          }
        }
      });

      // Classify by test types
      const sprintTests = studentRecords.filter(
        (r) =>
          r.testType.includes("Sprint") ||
          r.testType.includes("Dash") ||
          r.testType.includes("50m") ||
          r.testType.includes("100m")
      );
      const powerTests = studentRecords.filter(
        (r) =>
          r.testType.includes("Jump") ||
          r.testType.includes("Throw") ||
          r.testType.includes("Push-up")
      );
      const enduranceTests = studentRecords.filter(
        (r) =>
          r.testType.includes("600m") ||
          r.testType.includes("Run") ||
          r.testType.includes("Swimming")
      );

      const isSprinter =
        sprintTests.length > 0 &&
        sprintTests.some((t) => t.grade === "A+" || t.grade === "A");
      const isPowerAthlete =
        powerTests.length > 0 &&
        powerTests.some((t) => t.grade === "A+" || t.grade === "A");
      const isEnduranceStar =
        enduranceTests.length > 0 &&
        enduranceTests.some((t) => t.grade === "A+" || t.grade === "A");

      if (isSprinter) categories.push("Sprinter");
      if (isPowerAthlete) categories.push("Power Athlete");
      if (isEnduranceStar) categories.push("Endurance Star");

      const talentScore = aPlusCount * 100 + studentRecords.length * 10;
      const isTalentAlert = aPlusCount >= 3;

      return {
        student,
        class: studentClass || ({} as Class),
        testRecords: studentRecords,
        scoutingTests: [],
        talentScore,
        isTalentAlert,
        categories,
      };
    });
  };

  const applyFilter = () => {
    let filtered = talentProfiles;

    // Apply category filter
    switch (activeFilter) {
      case "sprinters":
        filtered = filtered.filter((p) => p.categories.includes("Sprinter"));
        break;
      case "power":
        filtered = filtered.filter((p) => p.categories.includes("Power Athlete"));
        break;
      case "endurance":
        filtered = filtered.filter((p) => p.categories.includes("Endurance Star"));
        break;
      case "elite":
        filtered = filtered.filter((p) => p.isTalentAlert);
        break;
    }

    // Apply search filter
    if (searchQuery.trim()) {
      filtered = filtered.filter(
        (p) =>
          p.student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.student.rollNumber.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Sort by talent score
    filtered.sort((a, b) => b.talentScore - a.talentScore);

    setFilteredProfiles(filtered);
  };

  const handleProfileSelected = (profile: TalentProfile) => {
    setSelectedProfile(profile);
    setShowProfileModal(true);
  };

  const generateRecommendationLetter = async (profile: TalentProfile) => {
    const { student, categories } = profile;
    const classInfo = `${profile.class.grade}${profile.class.section || ""}`;

    const letter = `TALENT RECOMMENDATION LETTER

To: The Principal / Parents
From: Coach Rish, Physical Education Department
Date: ${new Date().toLocaleDateString("en-IN")}

Subject: Exceptional Athletic Potential - ${student.name}

Dear Sir/Madam,

I am writing to bring to your attention the outstanding athletic performance of ${student.name} (Roll No: ${student.rollNumber}, Class ${classInfo}).

Based on comprehensive fitness assessments, ${student.name} has demonstrated exceptional potential in the following categories:
${categories.map((c) => `• ${c}`).join("\n")}

${student.name} has achieved 'A+' grades in ${profile.testRecords.filter((r) => r.grade === "A+").length} different physical assessments, placing them in the top tier of students in their age group.

RECOMMENDATION:
We strongly recommend that ${student.name} receives specialized training and coaching in ${categories[0] || "athletics"}. This student shows the potential to represent our school at inter-school and district-level competitions.

We would like to discuss a personalized training program for ${student.name} at your earliest convenience.

Best regards,
Coach Rish
Fit School Physical Education Department`;

    try {
      await Share.share({
        message: letter,
        title: `Talent Recommendation - ${student.name}`,
      });
    } catch (error) {
      console.error("Error sharing letter:", error);
      Alert.alert("Info", "Unable to share recommendation letter");
    }
  };

  const getFilterStats = () => {
    return {
      all: talentProfiles.length,
      sprinters: talentProfiles.filter((p) => p.categories.includes("Sprinter"))
        .length,
      power: talentProfiles.filter((p) => p.categories.includes("Power Athlete"))
        .length,
      endurance: talentProfiles.filter((p) =>
        p.categories.includes("Endurance Star")
      ).length,
      elite: talentProfiles.filter((p) => p.isTalentAlert).length,
    };
  };

  const stats = getFilterStats();

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={FitSchoolColors.gold} />
        <Text style={styles.loadingText}>Analyzing talent...</Text>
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
          <MaterialIcons name="arrow-back" size={24} color="#FFFFFF" />
        </TouchableOpacity>
        <View style={styles.headerTitleContainer}>
          <View style={styles.headerTitleRow}>
            <MaterialIcons name="star" size={28} color={FitSchoolColors.gold} />
            <Text style={styles.headerTitle}>Talent Hunt</Text>
          </View>
          <Text style={styles.headerSubtitle}>Elite Athlete Identification</Text>
        </View>
      </View>

      {/* Stats Banner */}
      <View style={styles.statsBanner}>
        <View style={styles.statItem}>
          <MaterialIcons name="person" size={20} color={FitSchoolColors.gold} />
          <Text style={styles.statNumber}>{stats.elite}</Text>
          <Text style={styles.statLabel}>Elite</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <MaterialIcons name="flash-on" size={20} color={FitSchoolColors.gold} />
          <Text style={styles.statNumber}>{stats.sprinters}</Text>
          <Text style={styles.statLabel}>Sprinters</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <MaterialIcons name="fitness-center" size={20} color={FitSchoolColors.gold} />
          <Text style={styles.statNumber}>{stats.power}</Text>
          <Text style={styles.statLabel}>Power</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.statItem}>
          <MaterialIcons name="directions-run" size={20} color={FitSchoolColors.gold} />
          <Text style={styles.statNumber}>{stats.endurance}</Text>
          <Text style={styles.statLabel}>Endurance</Text>
        </View>
      </View>

      {/* Filter Chips */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filterContainer}
      >
        <TouchableOpacity
          style={[styles.filterChip, activeFilter === "all" && styles.filterChipActive]}
          onPress={() => setActiveFilter("all")}
        >
          <Text
            style={[
              styles.filterChipText,
              activeFilter === "all" && styles.filterChipTextActive,
            ]}
          >
            All Students ({stats.all})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterChip,
            activeFilter === "elite" && styles.filterChipActive,
          ]}
          onPress={() => setActiveFilter("elite")}
        >
          <MaterialIcons
            name="star"
            size={16}
            color={activeFilter === "elite" ? "#FFFFFF" : FitSchoolColors.gold}
          />
          <Text
            style={[
              styles.filterChipText,
              activeFilter === "elite" && styles.filterChipTextActive,
            ]}
          >
            Elite ({stats.elite})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterChip,
            activeFilter === "sprinters" && styles.filterChipActive,
          ]}
          onPress={() => setActiveFilter("sprinters")}
        >
          <Text
            style={[
              styles.filterChipText,
              activeFilter === "sprinters" && styles.filterChipTextActive,
            ]}
          >
            Sprinters ({stats.sprinters})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterChip,
            activeFilter === "power" && styles.filterChipActive,
          ]}
          onPress={() => setActiveFilter("power")}
        >
          <Text
            style={[
              styles.filterChipText,
              activeFilter === "power" && styles.filterChipTextActive,
            ]}
          >
            Power Athletes ({stats.power})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[
            styles.filterChip,
            activeFilter === "endurance" && styles.filterChipActive,
          ]}
          onPress={() => setActiveFilter("endurance")}
        >
          <Text
            style={[
              styles.filterChipText,
              activeFilter === "endurance" && styles.filterChipTextActive,
            ]}
          >
            Endurance ({stats.endurance})
          </Text>
        </TouchableOpacity>
      </ScrollView>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={20} color={FitSchoolColors.gold} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search by name or roll number..."
          placeholderTextColor={FitSchoolColors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Talent List */}
      <FlatList
        data={filteredProfiles}
        keyExtractor={(item) => item.student.id.toString()}
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.talentCard}
            onPress={() => handleProfileSelected(item)}
            activeOpacity={0.7}
          >
            {item.isTalentAlert && (
              <View style={styles.goldStarBadge}>
                <MaterialIcons name="star" size={20} color={FitSchoolColors.gold} />
                <Text style={styles.goldStarText}>TALENT ALERT</Text>
              </View>
            )}
            <View style={styles.talentCardHeader}>
              <View style={styles.talentIconContainer}>
                <MaterialIcons name="person" size={32} color={FitSchoolColors.gold} />
              </View>
              <View style={styles.talentInfo}>
                <Text style={styles.talentName}>{item.student.name}</Text>
                <Text style={styles.talentDetails}>
                  Class {item.class.grade}
                  {item.class.section} • Roll: {item.student.rollNumber}
                </Text>
              </View>
              <View style={styles.talentScoreBadge}>
                <Text style={styles.talentScoreText}>{item.talentScore}</Text>
                <Text style={styles.talentScoreLabel}>Score</Text>
              </View>
            </View>
            <View style={styles.categoriesContainer}>
              {item.categories.slice(0, 3).map((category, index) => (
                <View key={index} style={styles.categoryChip}>
                  <Text style={styles.categoryChipText}>{category}</Text>
                </View>
              ))}
            </View>
            <View style={styles.talentCardFooter}>
              <Text style={styles.testsCount}>
                {item.testRecords.length} Tests • {item.testRecords.filter((t) => t.grade === "A+" || t.grade === "A").length} Top Grades
              </Text>
            </View>
          </TouchableOpacity>
        )}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyContainer}>
            <MaterialIcons name="search-off" size={64} color={FitSchoolColors.border} />
            <Text style={styles.emptyText}>No talents found</Text>
            <Text style={styles.emptySubtext}>
              {activeFilter === "elite"
                ? "No students have achieved 3+ A+ grades yet"
                : "Try adjusting your filters"}
            </Text>
          </View>
        }
      />

      {/* Profile Detail Modal */}
      <Modal
        visible={showProfileModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setShowProfileModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <View style={styles.modalTitleContainer}>
                <MaterialIcons name="person" size={24} color={FitSchoolColors.gold} />
                <View>
                  <Text style={styles.modalTitle}>
                    {selectedProfile?.student.name}
                  </Text>
                  <Text style={styles.modalSubtitle}>
                    Class {selectedProfile?.class.grade}
                    {selectedProfile?.class.section} • Roll:{" "}
                    {selectedProfile?.student.rollNumber}
                  </Text>
                </View>
              </View>
              <TouchableOpacity
                style={styles.closeButton}
                onPress={() => setShowProfileModal(false)}
                activeOpacity={0.7}
              >
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {/* Talent Alert Badge */}
              {selectedProfile?.isTalentAlert && (
                <View style={styles.alertBanner}>
                  <MaterialIcons name="star" size={24} color={FitSchoolColors.gold} />
                  <Text style={styles.alertBannerText}>
                    🏆 GOLD STAR - Elite Talent Identified
                  </Text>
                </View>
              )}

              {/* Categories */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Talent Categories</Text>
                <View style={styles.categoriesGrid}>
                  {selectedProfile?.categories.map((category, index) => (
                    <View key={index} style={styles.categoryCard}>
                      <Text style={styles.categoryCardText}>{category}</Text>
                    </View>
                  ))}
                </View>
              </View>

              {/* Test Results */}
              <View style={styles.modalSection}>
                <Text style={styles.modalSectionTitle}>Test Results</Text>
                {selectedProfile?.testRecords.map((test, index) => (
                  <View key={index} style={styles.testResultCard}>
                    <View style={styles.testResultHeader}>
                      <Text style={styles.testResultName}>{test.testType}</Text>
                      <View
                        style={[
                          styles.gradeChip,
                          test.grade === "A+" && styles.gradeChipAPlus,
                          test.grade === "A" && styles.gradeChipA,
                        ]}
                      >
                        <Text style={styles.gradeChipText}>{test.grade}</Text>
                      </View>
                    </View>
                    <Text style={styles.testResultScore}>Score: {test.score}</Text>
                    <Text style={styles.testResultDate}>
                      {new Date(test.dateOfTest).toLocaleDateString("en-IN")}
                    </Text>
                  </View>
                ))}
              </View>

              {/* Recommendation Button */}
              {selectedProfile?.isTalentAlert && (
                <TouchableOpacity
                  style={styles.recommendButton}
                  onPress={() =>
                    selectedProfile && generateRecommendationLetter(selectedProfile)
                  }
                  activeOpacity={0.7}
                >
                  <MaterialIcons name="mail" size={20} color="#FFFFFF" />
                  <Text style={styles.recommendButtonText}>
                    Generate Recommendation Letter
                  </Text>
                </TouchableOpacity>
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
    backgroundColor: FitSchoolColors.deepNavy,
    borderBottomWidth: 0,
    gap: 12,
    shadowColor: FitSchoolColors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "rgba(255, 179, 0, 0.15)",
    borderWidth: 1.5,
    borderColor: "rgba(255, 179, 0, 0.4)",
    alignItems: "center",
    justifyContent: "center",
    shadowColor: FitSchoolColors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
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
    color: FitSchoolColors.gold,
  },
  statsBanner: {
    flexDirection: "row",
    backgroundColor: FitSchoolColors.goldLight,
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderBottomWidth: 0,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 4,
  },
  statDivider: {
    width: 1,
    backgroundColor: FitSchoolColors.gold,
    marginHorizontal: 8,
  },
  statNumber: {
    fontSize: 26,
    fontWeight: "800",
    color: FitSchoolColors.deepNavy,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontSize: 11,
    fontWeight: "700",
    color: FitSchoolColors.textSecondary,
  },
  filterContainer: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  filterChip: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 16,
    backgroundColor: FitSchoolColors.surface,
    borderWidth: 0,
    gap: 6,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.06,
    shadowRadius: 4,
    elevation: 1,
  },
  filterChipActive: {
    backgroundColor: FitSchoolColors.gold,
    shadowColor: FitSchoolColors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
  filterChipText: {
    fontSize: 14,
    fontWeight: "700",
    color: FitSchoolColors.gold,
  },
  filterChipTextActive: {
    color: "#FFFFFF",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.surface,
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 0,
    gap: 10,
    shadowColor: FitSchoolColors.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 3,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: FitSchoolColors.text,
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 20,
  },
  talentCard: {
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 20,
    borderWidth: 0,
    marginBottom: 16,
    overflow: "hidden",
    shadowColor: FitSchoolColors.gold,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 12,
    elevation: 4,
  },
  goldStarBadge: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.goldLight,
    paddingVertical: 10,
    borderBottomWidth: 0,
    gap: 8,
  },
  goldStarText: {
    fontSize: 12,
    fontWeight: "800",
    color: FitSchoolColors.gold,
    letterSpacing: 1,
  },
  talentCardHeader: {
    flexDirection: "row",
    alignItems: "center",
    padding: 18,
    gap: 12,
  },
  talentIconContainer: {
    width: 60,
    height: 60,
    borderRadius: 18,
    backgroundColor: FitSchoolColors.goldLight,
    borderWidth: 0,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: FitSchoolColors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  talentInfo: {
    flex: 1,
  },
  talentName: {
    fontSize: 19,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 4,
    letterSpacing: -0.3,
  },
  talentDetails: {
    fontSize: 14,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
  },
  talentScoreBadge: {
    backgroundColor: FitSchoolColors.deepNavy,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 14,
    alignItems: "center",
    borderWidth: 0,
    shadowColor: FitSchoolColors.gold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 4,
  },
  talentScoreText: {
    fontSize: 22,
    fontWeight: "800",
    color: FitSchoolColors.gold,
    letterSpacing: -0.5,
  },
  talentScoreLabel: {
    fontSize: 10,
    fontWeight: "700",
    color: "#FFFFFF",
  },
  categoriesContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    paddingHorizontal: 16,
    paddingBottom: 12,
    gap: 8,
  },
  categoryChip: {
    backgroundColor: FitSchoolColors.goldLight,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 0,
    shadowColor: FitSchoolColors.gold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  categoryChipText: {
    fontSize: 12,
    fontWeight: "700",
    color: FitSchoolColors.gold,
  },
  talentCardFooter: {
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  testsCount: {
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
    backgroundColor: "rgba(15, 23, 42, 0.8)",
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: FitSchoolColors.surface,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingBottom: 40,
    maxHeight: "90%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    padding: 20,
    borderBottomWidth: 2,
    borderBottomColor: FitSchoolColors.gold,
    backgroundColor: FitSchoolColors.goldLight,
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
    borderColor: FitSchoolColors.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  alertBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.goldLight,
    paddingVertical: 16,
    marginHorizontal: 20,
    marginTop: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: FitSchoolColors.gold,
    gap: 12,
  },
  alertBannerText: {
    fontSize: 15,
    fontWeight: "800",
    color: FitSchoolColors.gold,
  },
  modalSection: {
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  modalSectionTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 12,
  },
  categoriesGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  categoryCard: {
    backgroundColor: FitSchoolColors.goldLight,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: FitSchoolColors.gold,
  },
  categoryCardText: {
    fontSize: 14,
    fontWeight: "800",
    color: FitSchoolColors.gold,
  },
  testResultCard: {
    backgroundColor: FitSchoolColors.background,
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    marginBottom: 12,
  },
  testResultHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  testResultName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "800",
    color: FitSchoolColors.text,
  },
  gradeChip: {
    paddingVertical: 4,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: FitSchoolColors.border,
  },
  gradeChipAPlus: {
    backgroundColor: FitSchoolColors.gold,
  },
  gradeChipA: {
    backgroundColor: FitSchoolColors.success,
  },
  gradeChipText: {
    fontSize: 14,
    fontWeight: "800",
    color: "#FFFFFF",
  },
  testResultScore: {
    fontSize: 14,
    fontWeight: "600",
    color: FitSchoolColors.textSecondary,
    marginBottom: 4,
  },
  testResultDate: {
    fontSize: 12,
    fontWeight: "600",
    color: FitSchoolColors.textMuted,
  },
  recommendButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: FitSchoolColors.gold,
    marginHorizontal: 20,
    marginTop: 20,
    paddingVertical: 16,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#F59E0B",
    gap: 10,
  },
  recommendButtonText: {
    fontSize: 16,
    fontWeight: "800",
    color: "#FFFFFF",
  },
});
