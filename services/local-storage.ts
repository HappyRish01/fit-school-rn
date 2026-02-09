import AsyncStorage from "@react-native-async-storage/async-storage";

const CLASSES_KEY = "@fitschool:classes";
const STUDENTS_KEY = "@fitschool:students";
const EQUIPMENT_KEY = "@fitschool:equipment";
const CHECKOUTS_KEY = "@fitschool:checkouts";
const ISSUED_ITEMS_KEY = "@fitschool:issued_items";
const INJURY_REPORTS_KEY = "@fitschool:injury_reports";
const TEST_RECORDS_KEY = "@fitschool:test_records";

export interface Class {
  id: number;
  name: string;
  grade: string;
  section?: string;
  academicYear: string;
  createdAt: string;
}

export interface Student {
  id: number;
  classId: number;
  name: string;
  rollNumber: string;
  age: number;
  dateOfBirth: string;
  gender: "male" | "female" | "other";
  contactNumber?: string;
  createdAt: string;
}

export interface Equipment {
  id: number;
  name: string;
  totalPieces: number;
  createdAt: string;
}

export interface Checkout {
  id: number;
  equipmentId: number;
  studentId: number;
  studentName: string;
  quantity: number;
  checkedOutAt: string;
  returnedAt?: string;
}

export interface IssuedItem {
  id: number;
  equipmentId: number;
  equipmentName: string;
  studentId: number;
  studentName: string;
  studentClass: string;
  studentRollNumber: string;
  quantity: number;
  issuedAt: string;
  returnedAt?: string;
}

export interface InjuryReport {
  id: number;
  studentId: number;
  studentName: string;
  studentClass: string;
  studentRollNumber: string;
  parentContact?: string;
  description: string;
  treatment: string;
  imagePath?: string;
  timestamp: string;
  notificationSent: boolean;
}

export interface TestRecord {
  id: number;
  studentId: number;
  classId: number;
  testType: string;
  score: number;
  grade: string;
  dateOfTest: string;
  createdAt: string;
}

// Dummy data
const DUMMY_CLASSES: Class[] = [
  {
    id: 1,
    name: "Morning Fitness",
    grade: "6th",
    section: "A",
    academicYear: "2025-2026",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    name: "Athletics Squad",
    grade: "7th",
    section: "B",
    academicYear: "2025-2026",
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    name: "Swimming Basics",
    grade: "8th",
    section: "",
    academicYear: "2025-2026",
    createdAt: new Date().toISOString(),
  },
  {
    id: 4,
    name: "Football Team",
    grade: "9th",
    section: "C",
    academicYear: "2025-2026",
    createdAt: new Date().toISOString(),
  },
  {
    id: 5,
    name: "Yoga & Wellness",
    grade: "10th",
    section: "",
    academicYear: "2025-2026",
    createdAt: new Date().toISOString(),
  },
];

const DUMMY_STUDENTS: Student[] = [
  {
    id: 1,
    classId: 1,
    name: "Arjun Sharma",
    rollNumber: "MF001",
    age: 12,
    dateOfBirth: "15/05/2014",
    gender: "male",
    contactNumber: "9876543210",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    classId: 1,
    name: "Priya Patel",
    rollNumber: "MF002",
    age: 11,
    dateOfBirth: "20/08/2014",
    gender: "female",
    contactNumber: "9876543211",
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    classId: 1,
    name: "Rahul Kumar",
    rollNumber: "MF003",
    age: 12,
    dateOfBirth: "10/03/2014",
    gender: "male",
    contactNumber: "9876543212",
    createdAt: new Date().toISOString(),
  },
  {
    id: 4,
    classId: 2,
    name: "Sneha Reddy",
    rollNumber: "AS001",
    age: 13,
    dateOfBirth: "25/06/2013",
    gender: "female",
    contactNumber: "9876543213",
    createdAt: new Date().toISOString(),
  },
  {
    id: 5,
    classId: 2,
    name: "Vikram Singh",
    rollNumber: "AS002",
    age: 13,
    dateOfBirth: "12/09/2013",
    gender: "male",
    contactNumber: "9876543214",
    createdAt: new Date().toISOString(),
  },
  {
    id: 6,
    classId: 2,
    name: "Ananya Gupta",
    rollNumber: "AS003",
    age: 12,
    dateOfBirth: "30/11/2013",
    gender: "female",
    contactNumber: "9876543215",
    createdAt: new Date().toISOString(),
  },
  {
    id: 7,
    classId: 3,
    name: "Rohan Mehta",
    rollNumber: "SB001",
    age: 14,
    dateOfBirth: "05/02/2012",
    gender: "male",
    contactNumber: "9876543216",
    createdAt: new Date().toISOString(),
  },
  {
    id: 8,
    classId: 3,
    name: "Kavya Iyer",
    rollNumber: "SB002",
    age: 14,
    dateOfBirth: "18/07/2012",
    gender: "female",
    contactNumber: "9876543217",
    createdAt: new Date().toISOString(),
  },
  {
    id: 9,
    classId: 4,
    name: "Aditya Verma",
    rollNumber: "FT001",
    age: 15,
    dateOfBirth: "22/01/2011",
    gender: "male",
    contactNumber: "9876543218",
    createdAt: new Date().toISOString(),
  },
  {
    id: 10,
    classId: 4,
    name: "Ishaan Kapoor",
    rollNumber: "FT002",
    age: 15,
    dateOfBirth: "14/04/2011",
    gender: "male",
    contactNumber: "9876543219",
    createdAt: new Date().toISOString(),
  },
  {
    id: 11,
    classId: 4,
    name: "Neha Joshi",
    rollNumber: "FT003",
    age: 14,
    dateOfBirth: "28/10/2011",
    gender: "female",
    contactNumber: "9876543220",
    createdAt: new Date().toISOString(),
  },
  {
    id: 12,
    classId: 4,
    name: "Karthik Nair",
    rollNumber: "FT004",
    age: 15,
    dateOfBirth: "06/12/2010",
    gender: "male",
    contactNumber: "9876543221",
    createdAt: new Date().toISOString(),
  },
  {
    id: 13,
    classId: 5,
    name: "Maya Desai",
    rollNumber: "YW001",
    age: 16,
    dateOfBirth: "11/03/2010",
    gender: "female",
    contactNumber: "9876543222",
    createdAt: new Date().toISOString(),
  },
  {
    id: 14,
    classId: 5,
    name: "Siddharth Rao",
    rollNumber: "YW002",
    age: 16,
    dateOfBirth: "19/08/2009",
    gender: "male",
    contactNumber: "9876543223",
    createdAt: new Date().toISOString(),
  },
];

// Dummy test records
const DUMMY_TEST_RECORDS: TestRecord[] = [
  // Class 6A - 100m Sprint
  {
    id: 1,
    studentId: 1,
    classId: 1,
    testType: "100m Sprint",
    score: 15.2,
    grade: "B+",
    dateOfTest: "2026-02-01",
    createdAt: new Date().toISOString(),
  },
  {
    id: 2,
    studentId: 2,
    classId: 1,
    testType: "100m Sprint",
    score: 16.8,
    grade: "B",
    dateOfTest: "2026-02-01",
    createdAt: new Date().toISOString(),
  },
  {
    id: 3,
    studentId: 3,
    classId: 1,
    testType: "100m Sprint",
    score: 17.5,
    grade: "C+",
    dateOfTest: "2026-02-01",
    createdAt: new Date().toISOString(),
  },
  // Class 6A - BMI Assessment
  {
    id: 4,
    studentId: 1,
    classId: 1,
    testType: "BMI Assessment",
    score: 18.5,
    grade: "A",
    dateOfTest: "2026-02-05",
    createdAt: new Date().toISOString(),
  },
  {
    id: 5,
    studentId: 2,
    classId: 1,
    testType: "BMI Assessment",
    score: 19.2,
    grade: "A",
    dateOfTest: "2026-02-05",
    createdAt: new Date().toISOString(),
  },
  // Class 7B - Yoga Flexibility
  {
    id: 6,
    studentId: 5,
    classId: 2,
    testType: "Yoga Flexibility Test",
    score: 85,
    grade: "A-",
    dateOfTest: "2026-01-28",
    createdAt: new Date().toISOString(),
  },
  {
    id: 7,
    studentId: 6,
    classId: 2,
    testType: "Yoga Flexibility Test",
    score: 92,
    grade: "A+",
    dateOfTest: "2026-01-28",
    createdAt: new Date().toISOString(),
  },
  // Class 7B - Push-ups Endurance
  {
    id: 8,
    studentId: 5,
    classId: 2,
    testType: "Push-ups Endurance",
    score: 25,
    grade: "B+",
    dateOfTest: "2026-02-03",
    createdAt: new Date().toISOString(),
  },
  {
    id: 9,
    studentId: 6,
    classId: 2,
    testType: "Push-ups Endurance",
    score: 18,
    grade: "B",
    dateOfTest: "2026-02-03",
    createdAt: new Date().toISOString(),
  },
  // Class 8 - Swimming 50m
  {
    id: 10,
    studentId: 7,
    classId: 3,
    testType: "Swimming 50m",
    score: 42.5,
    grade: "A",
    dateOfTest: "2026-01-25",
    createdAt: new Date().toISOString(),
  },
  {
    id: 11,
    studentId: 8,
    classId: 3,
    testType: "Swimming 50m",
    score: 48.2,
    grade: "B+",
    dateOfTest: "2026-01-25",
    createdAt: new Date().toISOString(),
  },
];

class LocalStorageService {
  private initialized = false;

  async init() {
    if (this.initialized) return;

    try {
      const classes = await this.getClasses();
      if (classes.length === 0) {
        await AsyncStorage.setItem(CLASSES_KEY, JSON.stringify(DUMMY_CLASSES));
      }

      const students = await this.getStudents();
      if (students.length === 0) {
        await AsyncStorage.setItem(
          STUDENTS_KEY,
          JSON.stringify(DUMMY_STUDENTS),
        );
      }

      this.initialized = true;
    } catch (error) {
      console.error(
        "Error initializing localStorage, clearing corrupted data:",
        error,
      );
      // Clear corrupted data and reinitialize
      await AsyncStorage.removeItem(CLASSES_KEY);
      await AsyncStorage.removeItem(STUDENTS_KEY);
      await AsyncStorage.setItem(CLASSES_KEY, JSON.stringify(DUMMY_CLASSES));
      await AsyncStorage.setItem(STUDENTS_KEY, JSON.stringify(DUMMY_STUDENTS));
      this.initialized = true;
    }
  }

  // Classes
  async getClasses(): Promise<Class[]> {
    try {
      const data = await AsyncStorage.getItem(CLASSES_KEY);
      if (!data) return [];

      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) {
        console.error("Invalid classes data format, expected array");
        await AsyncStorage.removeItem(CLASSES_KEY);
        return [];
      }
      return parsed;
    } catch (error) {
      console.error("Error getting classes:", error);
      // Clear corrupted data
      await AsyncStorage.removeItem(CLASSES_KEY);
      return [];
    }
  }

  async getClassById(id: number): Promise<Class | null> {
    const classes = await this.getClasses();
    return classes.find((c) => c.id === id) || null;
  }

  async createClass(
    classData: Omit<Class, "id" | "createdAt">,
  ): Promise<Class> {
    const classes = await this.getClasses();
    const newClass: Class = {
      ...classData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    classes.push(newClass);
    await AsyncStorage.setItem(CLASSES_KEY, JSON.stringify(classes));
    return newClass;
  }

  async updateClass(
    id: number,
    classData: Partial<Class>,
  ): Promise<Class | null> {
    const classes = await this.getClasses();
    const index = classes.findIndex((c) => c.id === id);
    if (index === -1) return null;

    classes[index] = { ...classes[index], ...classData };
    await AsyncStorage.setItem(CLASSES_KEY, JSON.stringify(classes));
    return classes[index];
  }

  async deleteClass(id: number): Promise<boolean> {
    const classes = await this.getClasses();
    const filtered = classes.filter((c) => c.id !== id);
    await AsyncStorage.setItem(CLASSES_KEY, JSON.stringify(filtered));

    // Also delete students in this class
    const students = await this.getStudents();
    const filteredStudents = students.filter((s) => s.classId !== id);
    await AsyncStorage.setItem(STUDENTS_KEY, JSON.stringify(filteredStudents));

    return true;
  }

  // Students
  async getStudents(): Promise<Student[]> {
    try {
      const data = await AsyncStorage.getItem(STUDENTS_KEY);
      if (!data) return [];

      const parsed = JSON.parse(data);
      if (!Array.isArray(parsed)) {
        console.error("Invalid students data format, expected array");
        await AsyncStorage.removeItem(STUDENTS_KEY);
        return [];
      }
      return parsed;
    } catch (error) {
      console.error("Error getting students:", error);
      // Clear corrupted data
      await AsyncStorage.removeItem(STUDENTS_KEY);
      return [];
    }
  }

  async getStudentsByClass(classId: number): Promise<Student[]> {
    const students = await this.getStudents();
    return students.filter((s) => s.classId === classId);
  }

  async getStudentById(id: number): Promise<Student | null> {
    const students = await this.getStudents();
    return students.find((s) => s.id === id) || null;
  }

  async createStudent(
    studentData: Omit<Student, "id" | "createdAt">,
  ): Promise<Student> {
    const students = await this.getStudents();
    const newStudent: Student = {
      ...studentData,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    students.push(newStudent);
    await AsyncStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
    return newStudent;
  }

  async updateStudent(
    id: number,
    studentData: Partial<Student>,
  ): Promise<Student | null> {
    const students = await this.getStudents();
    const index = students.findIndex((s) => s.id === id);
    if (index === -1) return null;

    students[index] = { ...students[index], ...studentData };
    await AsyncStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
    return students[index];
  }

  async deleteStudent(id: number): Promise<boolean> {
    const students = await this.getStudents();
    const filtered = students.filter((s) => s.id !== id);
    await AsyncStorage.setItem(STUDENTS_KEY, JSON.stringify(filtered));
    return true;
  }

  async getStudentCountByClass(classId: number): Promise<number> {
    const students = await this.getStudentsByClass(classId);
    return students.length;
  }

  // Equipment CRUD operations
  async getEquipment(): Promise<Equipment[]> {
    try {
      const data = await AsyncStorage.getItem(EQUIPMENT_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting equipment:", error);
      await AsyncStorage.removeItem(EQUIPMENT_KEY);
      return [];
    }
  }

  async getEquipmentById(id: number): Promise<Equipment | null> {
    const equipment = await this.getEquipment();
    return equipment.find((e) => e.id === id) || null;
  }

  async createEquipment(name: string, totalPieces: number): Promise<Equipment> {
    const equipment = await this.getEquipment();
    const newEquipment: Equipment = {
      id: Date.now(),
      name,
      totalPieces,
      createdAt: new Date().toISOString(),
    };
    equipment.push(newEquipment);
    await AsyncStorage.setItem(EQUIPMENT_KEY, JSON.stringify(equipment));
    return newEquipment;
  }

  async updateEquipment(
    id: number,
    data: Partial<Equipment>,
  ): Promise<Equipment | null> {
    const equipment = await this.getEquipment();
    const index = equipment.findIndex((e) => e.id === id);
    if (index === -1) return null;

    equipment[index] = { ...equipment[index], ...data };
    await AsyncStorage.setItem(EQUIPMENT_KEY, JSON.stringify(equipment));
    return equipment[index];
  }

  async deleteEquipment(id: number): Promise<boolean> {
    const equipment = await this.getEquipment();
    const filtered = equipment.filter((e) => e.id !== id);
    await AsyncStorage.setItem(EQUIPMENT_KEY, JSON.stringify(filtered));
    return true;
  }

  // Checkout CRUD operations
  async getCheckouts(): Promise<Checkout[]> {
    try {
      const data = await AsyncStorage.getItem(CHECKOUTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting checkouts:", error);
      await AsyncStorage.removeItem(CHECKOUTS_KEY);
      return [];
    }
  }

  async getCheckoutsByEquipment(equipmentId: number): Promise<Checkout[]> {
    const checkouts = await this.getCheckouts();
    return checkouts.filter(
      (c) => c.equipmentId === equipmentId && !c.returnedAt,
    );
  }

  async createCheckout(
    equipmentId: number,
    studentId: number,
    studentName: string,
    quantity: number,
  ): Promise<Checkout | null> {
    const equipment = await this.getEquipmentById(equipmentId);
    if (!equipment) return null;

    const availableStock = await this.getAvailableStock(equipmentId);
    if (availableStock < quantity) return null;

    const checkouts = await this.getCheckouts();
    const newCheckout: Checkout = {
      id: Date.now(),
      equipmentId,
      studentId,
      studentName,
      quantity,
      checkedOutAt: new Date().toISOString(),
    };
    checkouts.push(newCheckout);
    await AsyncStorage.setItem(CHECKOUTS_KEY, JSON.stringify(checkouts));
    return newCheckout;
  }

  async returnCheckout(id: number): Promise<Checkout | null> {
    const checkouts = await this.getCheckouts();
    const index = checkouts.findIndex((c) => c.id === id);
    if (index === -1) return null;

    checkouts[index].returnedAt = new Date().toISOString();
    await AsyncStorage.setItem(CHECKOUTS_KEY, JSON.stringify(checkouts));
    return checkouts[index];
  }

  async getAvailableStock(equipmentId: number): Promise<number> {
    const equipment = await this.getEquipmentById(equipmentId);
    if (!equipment) return 0;

    const activeCheckouts = await this.getCheckoutsByEquipment(equipmentId);
    const checkedOutQuantity = activeCheckouts.reduce(
      (sum, c) => sum + c.quantity,
      0,
    );
    return equipment.totalPieces - checkedOutQuantity;
  }

  async getCheckedOutQuantity(equipmentId: number): Promise<number> {
    const activeCheckouts = await this.getCheckoutsByEquipment(equipmentId);
    return activeCheckouts.reduce((sum, c) => sum + c.quantity, 0);
  }

  // Issued Items CRUD operations
  async getIssuedItems(): Promise<IssuedItem[]> {
    try {
      const data = await AsyncStorage.getItem(ISSUED_ITEMS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting issued items:", error);
      await AsyncStorage.removeItem(ISSUED_ITEMS_KEY);
      return [];
    }
  }

  async getActiveIssuedItems(): Promise<IssuedItem[]> {
    const items = await this.getIssuedItems();
    return items.filter((item) => !item.returnedAt);
  }

  async getIssuedItemsByEquipment(equipmentId: number): Promise<IssuedItem[]> {
    const items = await this.getIssuedItems();
    return items.filter((item) => item.equipmentId === equipmentId && !item.returnedAt);
  }

  async issueEquipment(
    equipmentId: number,
    equipmentName: string,
    studentId: number,
    studentName: string,
    studentClass: string,
    studentRollNumber: string,
    quantity: number
  ): Promise<IssuedItem | null> {
    const equipment = await this.getEquipmentById(equipmentId);
    if (!equipment) return null;

    const availableStock = await this.getAvailableStock(equipmentId);
    if (availableStock < quantity) return null;

    const items = await this.getIssuedItems();
    const newItem: IssuedItem = {
      id: Date.now(),
      equipmentId,
      equipmentName,
      studentId,
      studentName,
      studentClass,
      studentRollNumber,
      quantity,
      issuedAt: new Date().toISOString(),
    };
    items.push(newItem);
    await AsyncStorage.setItem(ISSUED_ITEMS_KEY, JSON.stringify(items));
    return newItem;
  }

  async returnIssuedItem(id: number): Promise<IssuedItem | null> {
    const items = await this.getIssuedItems();
    const index = items.findIndex((item) => item.id === id);
    if (index === -1) return null;

    items[index].returnedAt = new Date().toISOString();
    await AsyncStorage.setItem(ISSUED_ITEMS_KEY, JSON.stringify(items));
    return items[index];
  }

  async getIssuedQuantity(equipmentId: number): Promise<number> {
    const activeItems = await this.getIssuedItemsByEquipment(equipmentId);
    return activeItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  async getTotalStockValue(): Promise<number> {
    const equipment = await this.getEquipment();
    return equipment.reduce((sum, item) => sum + item.totalPieces, 0);
  }

  async getTotalIssuedCount(): Promise<number> {
    const activeItems = await this.getActiveIssuedItems();
    return activeItems.reduce((sum, item) => sum + item.quantity, 0);
  }

  // Override getAvailableStock to use IssuedItems instead of Checkouts
  async getAvailableStock(equipmentId: number): Promise<number> {
    const equipment = await this.getEquipmentById(equipmentId);
    if (!equipment) return 0;

    const issuedQuantity = await this.getIssuedQuantity(equipmentId);
    return equipment.totalPieces - issuedQuantity;
  }

  // ==================== INJURY REPORTS ====================

  async getInjuryReports(): Promise<InjuryReport[]> {
    try {
      const data = await AsyncStorage.getItem(INJURY_REPORTS_KEY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      console.error("Error getting injury reports:", error);
      return [];
    }
  }

  async getInjuryReportById(id: number): Promise<InjuryReport | null> {
    const reports = await this.getInjuryReports();
    return reports.find((report) => report.id === id) || null;
  }

  async getInjuryReportsByStudent(studentId: number): Promise<InjuryReport[]> {
    const reports = await this.getInjuryReports();
    return reports.filter((report) => report.studentId === studentId);
  }

  async createInjuryReport(
    studentId: number,
    studentName: string,
    studentClass: string,
    studentRollNumber: string,
    parentContact: string | undefined,
    description: string,
    treatment: string,
    imagePath?: string
  ): Promise<InjuryReport> {
    const reports = await this.getInjuryReports();
    const newReport: InjuryReport = {
      id: Date.now(),
      studentId,
      studentName,
      studentClass,
      studentRollNumber,
      parentContact,
      description,
      treatment,
      imagePath,
      timestamp: new Date().toISOString(),
      notificationSent: false,
    };

    reports.push(newReport);
    await AsyncStorage.setItem(INJURY_REPORTS_KEY, JSON.stringify(reports));
    return newReport;
  }

  async updateInjuryReport(
    id: number,
    updates: Partial<Omit<InjuryReport, "id">>
  ): Promise<boolean> {
    const reports = await this.getInjuryReports();
    const index = reports.findIndex((report) => report.id === id);

    if (index !== -1) {
      reports[index] = { ...reports[index], ...updates };
      await AsyncStorage.setItem(INJURY_REPORTS_KEY, JSON.stringify(reports));
      return true;
    }
    return false;
  }

  async deleteInjuryReport(id: number): Promise<boolean> {
    const reports = await this.getInjuryReports();
    const filtered = reports.filter((report) => report.id !== id);

    if (filtered.length !== reports.length) {
      await AsyncStorage.setItem(INJURY_REPORTS_KEY, JSON.stringify(filtered));
      return true;
    }
    return false;
  }

  async markNotificationSent(id: number): Promise<boolean> {
    return this.updateInjuryReport(id, { notificationSent: true });
  }

  async getRecentInjuryReports(limit: number = 10): Promise<InjuryReport[]> {
    const reports = await this.getInjuryReports();
    return reports
      .sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime())
      .slice(0, limit);
  }

  // Test Records
  async getTestRecords(): Promise<TestRecord[]> {
    try {
      const data = await AsyncStorage.getItem(TEST_RECORDS_KEY);
      if (data) {
        return JSON.parse(data);
      }
      // Return dummy data on first load
      await AsyncStorage.setItem(TEST_RECORDS_KEY, JSON.stringify(DUMMY_TEST_RECORDS));
      return DUMMY_TEST_RECORDS;
    } catch (error) {
      console.error("Error getting test records:", error);
      return [];
    }
  }

  async createTestRecord(record: Omit<TestRecord, "id" | "createdAt">): Promise<TestRecord> {
    const records = await this.getTestRecords();
    const newRecord: TestRecord = {
      ...record,
      id: Date.now(),
      createdAt: new Date().toISOString(),
    };
    records.push(newRecord);
    await AsyncStorage.setItem(TEST_RECORDS_KEY, JSON.stringify(records));
    return newRecord;
  }

  async getTestRecordsForClass(classId: number): Promise<TestRecord[]> {
    const records = await this.getTestRecords();
    return records.filter((record) => record.classId === classId);
  }

  async getTestRecordsForStudent(studentId: number): Promise<TestRecord[]> {
    const records = await this.getTestRecords();
    return records.filter((record) => record.studentId === studentId);
  }

  async deleteTestRecord(id: number): Promise<boolean> {
    const records = await this.getTestRecords();
    const filtered = records.filter((record) => record.id !== id);

    if (filtered.length !== records.length) {
      await AsyncStorage.setItem(TEST_RECORDS_KEY, JSON.stringify(filtered));
      return true;
    }
    return false;
  }
}

export const localStorage = new LocalStorageService();
