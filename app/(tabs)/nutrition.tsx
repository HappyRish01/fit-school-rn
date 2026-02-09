import { MaterialIcons } from "@expo/vector-icons";
import React, { useEffect, useState } from "react";
import {
  Alert,
  Animated,
  Modal,
  ScrollView,
  SectionList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

import { FitSchoolColors } from "@/constants/colors";
import { useThemeColor } from "@/hooks/use-theme-color";
import { Equipment, localStorage } from "@/services/local-storage";

// Sport Category Interface
interface SportCategory {
  id: string;
  name: string;
  icon: string;
  category: string;
  equipment: EquipmentItem[];
}

interface EquipmentItem {
  name: string;
  icon: string;
}

interface SportSection {
  title: string;
  data: SportCategory[];
}

// Level 1: Global Games Directory - Comprehensive List
const SPORTS_CATEGORIES: SportSection[] = [
  {
    title: "Traditional & Indigenous Sports",
    data: [
      {
        id: "kho-kho",
        name: "Kho-Kho",
        icon: "directions-run",
        category: "Traditional & Indigenous Sports",
        equipment: [
          { name: "Kho-Kho Poles", icon: "flag" },
          { name: "Marking Powder", icon: "brush" },
          { name: "Stopwatches", icon: "timer" },
          { name: "Kho-Kho Mat", icon: "square-foot" },
          { name: "Ground Marker", icon: "location-on" },
        ],
      },
      {
        id: "kabaddi",
        name: "Kabaddi",
        icon: "sports-kabaddi",
        category: "Traditional & Indigenous Sports",
        equipment: [
          { name: "Floor Mats", icon: "square-foot" },
          { name: "Marking Tape", icon: "line-style" },
          { name: "Scoreboard", icon: "scoreboard" },
          { name: "Ankle Support", icon: "security" },
          { name: "Knee Pad", icon: "shield" },
          { name: "Boundary Rope", icon: "line-style" },
        ],
      },
      {
        id: "mallakhamba",
        name: "Mallakhamba",
        icon: "self-improvement",
        category: "Traditional & Indigenous Sports",
        equipment: [
          { name: "Wooden Pole", icon: "view-column" },
          { name: "Hanging Pole", icon: "height" },
          { name: "Castor Oil", icon: "opacity" },
          { name: "Ropes", icon: "line-style" },
          { name: "Safety Mat", icon: "square-foot" },
        ],
      },
      {
        id: "archery",
        name: "Archery",
        icon: "gps-fixed",
        category: "Traditional & Indigenous Sports",
        equipment: [
          { name: "Recurve Bows", icon: "sports" },
          { name: "Compound Bows", icon: "sports" },
          { name: "Arrows", icon: "arrow-forward" },
          { name: "Targets", icon: "gps-fixed" },
          { name: "Arm Guards", icon: "shield" },
          { name: "Finger Tab", icon: "back-hand" },
          { name: "Quiver", icon: "inventory" },
        ],
      },
    ],
  },
  {
    title: "Team & Ball Games",
    data: [
      {
        id: "hockey",
        name: "Hockey",
        icon: "sports-hockey",
        category: "Team & Ball Games",
        equipment: [
          { name: "Hockey Sticks", icon: "sports-hockey" },
          { name: "Turf Balls", icon: "circle" },
          { name: "Goal Post Nets", icon: "grid-on" },
          { name: "Shin Guards", icon: "shield" },
          { name: "Goal Keeper Kits", icon: "security" },
          { name: "Goalkeeper Pads", icon: "security" },
          { name: "Training Cones", icon: "change-history" },
        ],
      },
      {
        id: "volleyball",
        name: "Volleyball",
        icon: "sports-volleyball",
        category: "Team & Ball Games",
        equipment: [
          { name: "Volleyballs", icon: "sports-volleyball" },
          { name: "Volleyball Net", icon: "grid-on" },
          { name: "Antennas", icon: "signal-cellular-alt" },
          { name: "Knee Braces", icon: "shield" },
          { name: "Net Pole", icon: "view-column" },
          { name: "Ball Pump", icon: "toys" },
        ],
      },
      {
        id: "handball",
        name: "Handball",
        icon: "sports-handball",
        category: "Team & Ball Games",
        equipment: [
          { name: "Handballs", icon: "sports-handball" },
          { name: "Goal Nets", icon: "grid-on" },
          { name: "Resin", icon: "wash" },
          { name: "Training Bibs", icon: "checkroom" },
          { name: "Cone Markers", icon: "change-history" },
        ],
      },
      {
        id: "basketball",
        name: "Basketball",
        icon: "sports-basketball",
        category: "Team & Ball Games",
        equipment: [
          { name: "Size 7 Balls", icon: "sports-basketball" },
          { name: "Size 6 Balls", icon: "sports-basketball" },
          { name: "Size 5 Balls", icon: "sports-basketball" },
          { name: "Basketball Hoops", icon: "filter-center-focus" },
          { name: "Basketball Net", icon: "grid-on" },
          { name: "Training Bibs", icon: "checkroom" },
          { name: "Ball Pump", icon: "toys" },
          { name: "Training Cones", icon: "change-history" },
        ],
      },
      {
        id: "football",
        name: "Football",
        icon: "sports-soccer",
        category: "Team & Ball Games",
        equipment: [
          { name: "Football Size 5", icon: "sports-soccer" },
          { name: "Football Size 4", icon: "sports-soccer" },
          { name: "Goal Net", icon: "grid-on" },
          { name: "Training Cones", icon: "change-history" },
          { name: "Shin Guards", icon: "shield" },
          { name: "Football Shoes", icon: "sports" },
          { name: "Goalkeeper Gloves", icon: "back-hand" },
          { name: "Practice Bibs", icon: "checkroom" },
        ],
      },
      {
        id: "cricket",
        name: "Cricket",
        icon: "sports-cricket",
        category: "Team & Ball Games",
        equipment: [
          { name: "Cricket Bat", icon: "sports-cricket" },
          { name: "Cricket Ball (Leather)", icon: "sports-baseball" },
          { name: "Cricket Ball (Tennis)", icon: "sports-tennis" },
          { name: "Stumps Set", icon: "flag" },
          { name: "Batting Pads", icon: "security" },
          { name: "Batting Gloves", icon: "back-hand" },
          { name: "Wicket Keeping Gloves", icon: "sports-baseball" },
          { name: "Helmet", icon: "sports-motorsports" },
          { name: "Thigh Pad", icon: "shield" },
          { name: "Guard Box", icon: "inventory" },
        ],
      },
    ],
  },
  {
    title: "Combat & Racket Sports",
    data: [
      {
        id: "lawn-tennis",
        name: "Lawn Tennis",
        icon: "sports-tennis",
        category: "Combat & Racket Sports",
        equipment: [
          { name: "Pro Rackets", icon: "sports-tennis" },
          { name: "Junior Rackets", icon: "sports-tennis" },
          { name: "Tennis Balls (Can)", icon: "sports-tennis" },
          { name: "Tennis Net", icon: "grid-on" },
          { name: "Court Markers", icon: "change-history" },
          { name: "Ball Hoppers", icon: "shopping-basket" },
          { name: "Court Roller", icon: "compress" },
        ],
      },
      {
        id: "wrestling",
        name: "Wrestling",
        icon: "sports-mma",
        category: "Combat & Racket Sports",
        equipment: [
          { name: "Wrestling Mats", icon: "square-foot" },
          { name: "Headgear", icon: "sports-motorsports" },
          { name: "Singlets", icon: "checkroom" },
          { name: "Knee Pads", icon: "shield" },
          { name: "Ankle Bands", icon: "track-changes" },
          { name: "Mat Cleaner", icon: "cleaning-services" },
        ],
      },
      {
        id: "table-tennis",
        name: "Table Tennis",
        icon: "sports-tennis",
        category: "Combat & Racket Sports",
        equipment: [
          { name: "TT Bats", icon: "sports-tennis" },
          { name: "TT Balls", icon: "circle" },
          { name: "TT Table", icon: "table-chart" },
          { name: "Net Set", icon: "grid-on" },
          { name: "Rubber Cleaner", icon: "cleaning-services" },
          { name: "Ball Container", icon: "inventory" },
        ],
      },
      {
        id: "boxing",
        name: "Boxing",
        icon: "sports-mma",
        category: "Combat & Racket Sports",
        equipment: [
          { name: "Boxing Gloves", icon: "sports-mma" },
          { name: "Punching Bags", icon: "fitness-center" },
          { name: "Headgear", icon: "sports-motorsports" },
          { name: "Mouthguards", icon: "health-and-safety" },
          { name: "Hand Wraps", icon: "line-style" },
          { name: "Speed Bag", icon: "sports-mma" },
          { name: "Training Pads", icon: "square-foot" },
        ],
      },
      {
        id: "judo",
        name: "Judo",
        icon: "self-improvement",
        category: "Combat & Racket Sports",
        equipment: [
          { name: "Tatami Mats", icon: "square-foot" },
          { name: "Judo Gi (Uniform)", icon: "checkroom" },
          { name: "Judo Belts", icon: "line-style" },
          { name: "Training Dummy", icon: "accessibility" },
        ],
      },
      {
        id: "karate",
        name: "Karate",
        icon: "sports-martial-arts",
        category: "Combat & Racket Sports",
        equipment: [
          { name: "Tatami Mats", icon: "square-foot" },
          { name: "Karate Gi (Uniform)", icon: "checkroom" },
          { name: "Karate Belts", icon: "line-style" },
          { name: "Focus Mitts", icon: "back-hand" },
          { name: "Sparring Gear", icon: "sports-motorsports" },
        ],
      },
      {
        id: "badminton",
        name: "Badminton",
        icon: "sports-tennis",
        category: "Combat & Racket Sports",
        equipment: [
          { name: "Badminton Rackets", icon: "sports-tennis" },
          { name: "Shuttlecocks (Feather)", icon: "brightness-2" },
          { name: "Shuttlecocks (Plastic)", icon: "brightness-3" },
          { name: "Badminton Net", icon: "grid-on" },
          { name: "Net Stand", icon: "view-column" },
          { name: "Grip Tape", icon: "wrap-text" },
          { name: "Racket Bag", icon: "shopping-bag" },
        ],
      },
    ],
  },
  {
    title: "Athletics & Fitness",
    data: [
      {
        id: "athletics",
        name: "Athletics",
        icon: "directions-run",
        category: "Athletics & Fitness",
        equipment: [
          { name: "Javelin", icon: "trending-up" },
          { name: "Discus", icon: "album" },
          { name: "Shot Put", icon: "circle" },
          { name: "Long Jump Mat", icon: "square-foot" },
          { name: "High Jump Stand", icon: "height" },
          { name: "Hurdles", icon: "border-horizontal" },
          { name: "Starting Blocks", icon: "wysiwyg" },
          { name: "Relay Baton", icon: "straighten" },
          { name: "Measuring Tape", icon: "straighten" },
        ],
      },
      {
        id: "yoga-fitness",
        name: "Yoga & Fitness",
        icon: "self-improvement",
        category: "Athletics & Fitness",
        equipment: [
          { name: "Yoga Mat", icon: "square-foot" },
          { name: "Resistance Bands", icon: "line-style" },
          { name: "Medicine Ball", icon: "sports-basketball" },
          { name: "Skipping Rope", icon: "line-style" },
          { name: "Dumbbells", icon: "fitness-center" },
          { name: "Yoga Block", icon: "crop-square" },
          { name: "Foam Roller", icon: "straighten" },
        ],
      },
    ],
  },
  {
    title: "General Equipment",
    data: [
      {
        id: "general",
        name: "General Equipment",
        icon: "sports",
        category: "General Equipment",
        equipment: [
          { name: "Whistle", icon: "notifications-active" },
          { name: "Stopwatch", icon: "timer" },
          { name: "Measuring Tape", icon: "straighten" },
          { name: "Marker Cones", icon: "change-history" },
          { name: "Training Bibs", icon: "checkroom" },
          { name: "First Aid Kit", icon: "medical-services" },
          { name: "Water Bottles", icon: "local-drink" },
          { name: "Score Board", icon: "scoreboard" },
        ],
      },
    ],
  },
];

export default function SportsStoreScreen() {
  const backgroundColor = useThemeColor({}, "background");
  const textColor = useThemeColor({}, "text");

  // Level tracking
  const [currentLevel, setCurrentLevel] = useState<"games" | "equipment">("games");
  const [selectedSport, setSelectedSport] = useState<SportCategory | null>(null);

  const [equipment, setEquipment] = useState<Equipment[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showQuantityModal, setShowQuantityModal] = useState(false);
  const [selectedEquipmentItem, setSelectedEquipmentItem] = useState<EquipmentItem | null>(null);
  const [totalPieces, setTotalPieces] = useState("");

  const scaleAnim = new Animated.Value(1);

  useEffect(() => {
    loadEquipment();
  }, []);

  const loadEquipment = async () => {
    try {
      setLoading(true);
      const data = await localStorage.getEquipment();
      setEquipment(data);
    } catch (error) {
      console.error("Error loading equipment:", error);
    } finally {
      setLoading(false);
    }
  };

  // Level 1: Select Sport
  const handleSportSelect = (sport: SportCategory) => {
    setSelectedSport(sport);
    setCurrentLevel("equipment");
    setSearchQuery("");
  };

  // Level 2: Select Equipment
  const handleEquipmentSelect = (equipmentItem: EquipmentItem) => {
    setSelectedEquipmentItem(equipmentItem);
    setShowQuantityModal(true);
  };

  // Level 3: Save Equipment with Quantity
  const handleSaveEquipment = async () => {
    if (!selectedEquipmentItem) {
      Alert.alert("Error", "Please select an equipment item");
      return;
    }

    const pieces = parseInt(totalPieces);
    if (isNaN(pieces) || pieces <= 0) {
      Alert.alert("Error", "Please enter a valid number of pieces");
      return;
    }

    try {
      await localStorage.createEquipment(selectedEquipmentItem.name, pieces);
      setShowQuantityModal(false);
      setSelectedEquipmentItem(null);
      setTotalPieces("");
      loadEquipment();
      Alert.alert("Success", `${selectedEquipmentItem.name} added to inventory`);
    } catch (error) {
      console.error("Error saving equipment:", error);
      Alert.alert("Error", "Failed to save equipment");
    }
  };

  const handleBackToGames = () => {
    setCurrentLevel("games");
    setSelectedSport(null);
    setSearchQuery("");
  };

  // Filter sports based on search - searches both name and category
  const filteredSections = SPORTS_CATEGORIES.map((section) => ({
    ...section,
    data: section.data.filter(
      (sport) =>
        sport.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sport.category.toLowerCase().includes(searchQuery.toLowerCase())
    ),
  })).filter((section) => section.data.length > 0);

  // Filter equipment based on search
  const filteredEquipment =
    selectedSport?.equipment.filter((item) =>
      item.name.toLowerCase().includes(searchQuery.toLowerCase())
    ) || [];

  const handlePressIn = () => {
    Animated.spring(scaleAnim, {
      toValue: 0.96,
      useNativeDriver: true,
    }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      useNativeDriver: true,
    }).start();
  };

  return (
    <View style={[styles.container, { backgroundColor }]}>
      {/* Header */}
      <View style={styles.header}>
        {currentLevel === "equipment" && (
          <TouchableOpacity style={styles.backButton} onPress={handleBackToGames} activeOpacity={0.7}>
            <MaterialIcons name="arrow-back" size={24} color={FitSchoolColors.text} />
          </TouchableOpacity>
        )}
        <View style={styles.headerTitleContainer}>
          <View style={styles.headerIconContainer}>
            <MaterialIcons
              name={(currentLevel === "games" ? "sports" : selectedSport?.icon || "sports") as any}
              size={24}
              color={FitSchoolColors.primary}
            />
          </View>
          <Text style={[styles.headerTitle, { color: textColor }]}>
            {currentLevel === "games" ? "Global Games" : selectedSport?.name}
          </Text>
        </View>
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <MaterialIcons name="search" size={20} color={FitSchoolColors.primary} />
        <TextInput
          style={[styles.searchInput, { color: textColor }]}
          placeholder={
            currentLevel === "games" ? "Search sports..." : "Search equipment..."
          }
          placeholderTextColor={FitSchoolColors.textMuted}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* LEVEL 1: Global Games Directory */}
      {currentLevel === "games" && (
        <SectionList
          sections={filteredSections}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.sportCard}
              onPress={() => handleSportSelect(item)}
              activeOpacity={0.7}
            >
              <View style={styles.sportIconContainer}>
                <MaterialIcons name={item.icon as any} size={32} color={FitSchoolColors.primary} />
              </View>
              <View style={styles.sportInfo}>
                <Text style={[styles.sportName, { color: textColor }]}>{item.name}</Text>
                <Text style={styles.sportCategory}>{item.category}</Text>
              </View>
              <View style={styles.sportArrow}>
                <MaterialIcons name="chevron-right" size={24} color={FitSchoolColors.textSecondary} />
              </View>
            </TouchableOpacity>
          )}
          renderSectionHeader={({ section: { title } }) => (
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>{title}</Text>
            </View>
          )}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
          stickySectionHeadersEnabled={true}
        />
      )}

      {/* LEVEL 2: Sport-Specific Equipment Library */}
      {currentLevel === "equipment" && (
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          showsVerticalScrollIndicator={false}
        >
          {filteredEquipment.length === 0 ? (
            <View style={styles.emptyContainer}>
              <MaterialIcons
                name={selectedSport?.icon as any}
                size={64}
                color={FitSchoolColors.border}
              />
              <Text style={[styles.emptyText, { color: textColor }]}>
                No equipment found
              </Text>
            </View>
          ) : (
            filteredEquipment.map((item, index) => (
              <TouchableOpacity
                key={`${item.name}-${index}`}
                style={styles.equipmentCard}
                onPress={() => handleEquipmentSelect(item)}
                activeOpacity={0.7}
              >
                <View style={styles.equipmentIconContainer}>
                  <MaterialIcons name={item.icon as any} size={28} color={FitSchoolColors.primary} />
                </View>
                <Text style={[styles.equipmentName, { color: textColor }]}>
                  {item.name}
                </Text>
                <TouchableOpacity
                  style={styles.addEquipmentButton}
                  onPress={() => handleEquipmentSelect(item)}
                  activeOpacity={0.7}
                >
                  <MaterialIcons name="add" size={20} color={FitSchoolColors.primary} />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}

      {/* Current Inventory Summary */}
      {equipment.length > 0 && (
        <View style={styles.inventorySummary}>
          <TouchableOpacity style={styles.inventoryToggle}>
            <MaterialIcons name="inventory" size={20} color={FitSchoolColors.primary} />
            <Text style={styles.inventoryText}>
              {equipment.length} items in inventory
            </Text>
            <MaterialIcons name="expand-less" size={20} color={FitSchoolColors.textSecondary} />
          </TouchableOpacity>
        </View>
      )}

      {/* LEVEL 3: Quantity Entry Modal */}
      <Modal
        visible={showQuantityModal}
        animationType="slide"
        transparent={true}
        onRequestClose={() => {
          setShowQuantityModal(false);
          setSelectedEquipmentItem(null);
          setTotalPieces("");
        }}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Equipment</Text>
              <TouchableOpacity
                onPress={() => {
                  setShowQuantityModal(false);
                  setSelectedEquipmentItem(null);
                  setTotalPieces("");
                }}
              >
                <MaterialIcons name="close" size={24} color={FitSchoolColors.text} />
              </TouchableOpacity>
            </View>

            {selectedEquipmentItem && (
              <>
                {/* Selected Equipment Display */}
                <View style={styles.selectedEquipmentContainer}>
                  <View style={styles.selectedEquipmentIcon}>
                    <MaterialIcons
                      name={selectedEquipmentItem.icon as any}
                      size={48}
                      color={FitSchoolColors.primary}
                    />
                  </View>
                  <View style={styles.selectedEquipmentInfo}>
                    <Text style={styles.selectedSportLabel}>{selectedSport?.name}</Text>
                    <Text style={styles.selectedEquipmentName}>
                      {selectedEquipmentItem.name}
                    </Text>
                  </View>
                </View>

                {/* Quantity Input */}
                <View style={styles.inputContainer}>
                  <Text style={styles.label}>Number of Pieces</Text>
                  <TextInput
                    style={styles.input}
                    placeholder="Enter quantity (e.g., 50)"
                    placeholderTextColor={FitSchoolColors.textMuted}
                    keyboardType="number-pad"
                    value={totalPieces}
                    onChangeText={setTotalPieces}
                  />
                </View>

                {/* Add to Store Button */}
                <TouchableOpacity
                  style={styles.saveButton}
                  onPress={handleSaveEquipment}
                  activeOpacity={0.8}
                  onPressIn={handlePressIn}
                  onPressOut={handlePressOut}
                >
                  <Animated.View
                    style={[
                      styles.saveButtonInner,
                      { transform: [{ scale: scaleAnim }] },
                    ]}
                  >
                    <MaterialIcons name="add-shopping-cart" size={20} color="#FFF" />
                    <Text style={styles.saveButtonText}>Add to Store</Text>
                  </Animated.View>
                </TouchableOpacity>
              </>
            )}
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
    paddingBottom: 16,
    gap: 12,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.surface,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitleContainer: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  headerIconContainer: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: FitSchoolColors.primaryLight,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: "800",
    letterSpacing: -0.5,
    color: FitSchoolColors.text,
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.surface,
    marginHorizontal: 20,
    marginBottom: 16,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    gap: 10,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    fontWeight: "600",
    color: FitSchoolColors.text,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: 20,
    paddingBottom: 120,
  },
  // Section Headers
  sectionHeader: {
    backgroundColor: FitSchoolColors.background,
    paddingVertical: 12,
    paddingHorizontal: 20,
    marginTop: 8,
    marginBottom: 8,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: "800",
    color: FitSchoolColors.primary,
    textTransform: "uppercase",
    letterSpacing: 1.2,
  },
  // Level 1: Sport Cards
  sportCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.surface,
    padding: 18,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    marginBottom: 12,
    marginHorizontal: 20,
    gap: 16,
  },
  sportIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 14,
    backgroundColor: FitSchoolColors.primaryLight,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  sportInfo: {
    flex: 1,
    gap: 4,
  },
  sportName: {
    fontSize: 18,
    fontWeight: "700",
    color: FitSchoolColors.text,
    letterSpacing: -0.3,
  },
  sportCategory: {
    fontSize: 12,
    fontWeight: "600",
    color: FitSchoolColors.textMuted,
    letterSpacing: 0.3,
  },
  sportArrow: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: FitSchoolColors.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  // Level 2: Equipment Cards
  equipmentCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.surface,
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    marginBottom: 10,
    gap: 14,
  },
  equipmentIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: FitSchoolColors.primaryLight,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  equipmentName: {
    flex: 1,
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
    letterSpacing: -0.2,
  },
  addEquipmentButton: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: FitSchoolColors.primaryLight,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    alignItems: "center",
    justifyContent: "center",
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
  // Inventory Summary
  inventorySummary: {
    position: "absolute",
    bottom: 90,
    left: 20,
    right: 20,
    backgroundColor: FitSchoolColors.surface,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 8,
  },
  inventoryToggle: {
    flexDirection: "row",
    alignItems: "center",
    padding: 16,
    gap: 12,
  },
  inventoryText: {
    flex: 1,
    fontSize: 15,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  // Level 3: Modal
  modalOverlay: {
    flex: 1,
    backgroundColor: FitSchoolColors.overlay,
    justifyContent: "flex-end",
  },
  modalContent: {
    backgroundColor: FitSchoolColors.surface,
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    paddingHorizontal: 20,
    paddingTop: 24,
    paddingBottom: 40,
    maxHeight: "70%",
  },
  modalHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 24,
  },
  modalTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: FitSchoolColors.text,
    letterSpacing: -0.5,
  },
  selectedEquipmentContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: FitSchoolColors.primaryLight,
    padding: 20,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    marginBottom: 24,
    gap: 16,
  },
  selectedEquipmentIcon: {
    width: 72,
    height: 72,
    borderRadius: 18,
    backgroundColor: FitSchoolColors.surface,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  selectedEquipmentInfo: {
    flex: 1,
    gap: 4,
  },
  selectedSportLabel: {
    fontSize: 12,
    fontWeight: "700",
    color: FitSchoolColors.primary,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  selectedEquipmentName: {
    fontSize: 20,
    fontWeight: "800",
    color: FitSchoolColors.text,
    letterSpacing: -0.3,
  },
  inputContainer: {
    marginBottom: 24,
  },
  label: {
    fontSize: 13,
    fontWeight: "800",
    color: FitSchoolColors.text,
    marginBottom: 10,
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  input: {
    backgroundColor: FitSchoolColors.background,
    borderWidth: 1.5,
    borderColor: FitSchoolColors.border,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderRadius: 14,
    fontSize: 16,
    fontWeight: "700",
    color: FitSchoolColors.text,
  },
  saveButton: {
    backgroundColor: FitSchoolColors.primary,
    borderRadius: 14,
    overflow: "hidden",
    borderWidth: 1.5,
    borderColor: FitSchoolColors.primaryDark,
  },
  saveButtonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 18,
    gap: 10,
  },
  saveButtonText: {
    color: "#FFF",
    fontSize: 17,
    fontWeight: "800",
    letterSpacing: 0.5,
  },
});
