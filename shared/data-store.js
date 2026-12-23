/**
 * ============================================================================
 *  DIVINE PUBLIC SCHOOL, BALRAMPUR — UNIFIED FIRESTORE DATA STORE
 * ============================================================================
 *  Reads/writes directly to Cloud Firestore (`chat-7c5d9`) when live.
 *  Falls back gracefully to clearly-badged localStorage Demo Preview data
 *  if rules are not deployed yet or while exploring unsigned.
 * ============================================================================
 */

import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  setDoc,
  updateDoc,
  deleteDoc,
  query,
  orderBy,
  limit,
  where,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js";
import { db, isFirebaseReady } from "./firebase-config.js";

const DEMO_KEY = "dps_balrampur_demo_store_v1";

export const DEFAULT_SCHOOL_SETTINGS = {
  schoolName: "Divine Public School",
  tagline: "Inspiring Minds, Building Character, Shaping Futures",
  city: "Balrampur",
  state: "Uttar Pradesh",
  pincode: "271201",
  address: "Nai Bazar / Teachers Colony, Balrampur, Uttar Pradesh – 271201",
  udise: "09522901604",
  academicYear: "2026–27",
  admissionsOpen: true,
  phone: "+91 98XXX XXXXX",
  email: "info@divinepublicschool.edu.in",
  timing: "Mon – Sat · 7:45 AM to 2:00 PM",
  principalName: "Dr. Arvind Kumar Mishra",
  principalMessage:
    "At Divine Public School, Balrampur, every child is nurtured with strong moral roots, modern digital literacy, and curiosity-led learning. Our integrated Student, Parent, and Admin ecosystem ensures complete transparency and partnership in every learner's journey.",
  stats: {
    students: "950+",
    teachers: "42+",
    passRate: "99.4%",
    smartClasses: "24+"
  },
  feeStructure: [
    { group: "Pre-Primary (Nursery – UKG)", tuition: 950, transport: 600, annual: 2500 },
    { group: "Primary (Classes I – V)", tuition: 1250, transport: 650, annual: 3200 },
    { group: "Middle (Classes VI – VIII)", tuition: 1550, transport: 700, annual: 3800 }
  ],
  busRoutes: [
    { route: "Route 01", area: "Tulsipur Road → Nai Bazar → DPS Campus", driver: "Ramesh Yadav", time: "7:05 AM", busNo: "UP-47-T-1042" },
    { route: "Route 02", area: "Veer Vinay Chauraha → Hospital Road → DPS Campus", driver: "Suresh Verma", time: "7:12 AM", busNo: "UP-47-T-1185" },
    { route: "Route 03", area: "Civil Lines → Teachers Colony → DPS Campus", driver: "Mahesh Tiwari", time: "7:18 AM", busNo: "UP-47-T-1260" },
    { route: "Route 04", area: "Jharkhandi Mandir → Balrampur Station → DPS Campus", driver: "Dinesh Shukla", time: "7:00 AM", busNo: "UP-47-T-1394" }
  ]
};

export const SEED_DATA = {
  notices: [
    { id: "ntc-1", title: "Admissions Open for Academic Session 2026–27 (Nursery to Class VIII)", category: "Admissions", date: "2026-12-20", audience: "all", isPublic: true, pinned: true, body: "Registration forms are available online through the Admissions section and at the Nai Bazar campus office between 8:00 AM and 1:30 PM." },
    { id: "ntc-2", title: "Winter Vacation & Reopening Schedule Announced", category: "Circular", date: "2026-12-18", audience: "all", isPublic: true, pinned: false, body: "School remains closed for winter break as per district calendar. Holiday homework has been uploaded to the Student Portal." },
    { id: "ntc-3", title: "Parent-Teacher Meeting (PTM) — Term II Progress Review", category: "Parents", date: "2026-12-15", audience: "parents", isPublic: true, pinned: true, body: "Parents are kindly requested to meet class teachers between 9:00 AM and 12:30 PM. You can reserve a preferred time slot on the Parents Page." },
    { id: "ntc-4", title: "Inter-House Science & Robotics Exhibition Winners", category: "Achievements", date: "2026-12-10", audience: "all", isPublic: true, pinned: false, body: "Congratulations to Tagore House (1st) and Vivekananda House (2nd) for showcasing working solar and rainwater harvesting models." }
  ],
  events: [
    { id: "evt-1", title: "Annual Science & Innovation Fair", date: "2027-01-24", time: "9:30 AM", venue: "Central Courtyard & STEM Lab", category: "Academic", description: "Live student prototypes in robotics, renewable energy, eco-farming, and astronomy." },
    { id: "evt-2", title: "Republic Day Parade & Cultural Gala", date: "2027-01-26", time: "8:00 AM", venue: "Sports Arena", category: "Celebration", description: "Flag hoisting, patriotic choir, march-past, and prize distribution for meritorious students." },
    { id: "evt-3", title: "Inter-School Sports Meet 2027", date: "2027-02-12", time: "8:30 AM", venue: "DPS Sports Ground", category: "Sports", description: "Track events, relay races, badminton championship, and tug-of-war finals." }
  ],
  teachers: [
    { id: "tch-1", name: "Dr. Arvind Kumar Mishra", designation: "Principal", subject: "Leadership & Physics", qualification: "Ph.D., M.Sc., B.Ed.", experience: "18 yrs", color: "#1d4ed8", bio: "Passionate educator dedicated to values-based modern schooling in Balrampur." },
    { id: "tch-2", name: "Mrs. Sunita Pandey", designation: "Vice Principal", subject: "English Literature", qualification: "M.A. (Eng), B.Ed.", experience: "14 yrs", color: "#b45309", bio: "Leads curriculum excellence, communication clubs, and student mentorship." },
    { id: "tch-3", name: "Mr. Rajesh Srivastava", designation: "Senior Faculty", subject: "Mathematics", qualification: "M.Sc. (Maths), B.Ed.", experience: "11 yrs", color: "#0f766e", bio: "Specializes in Olympiad prep, visual algebra, and conceptual problem-solving." },
    { id: "tch-4", name: "Ms. Kavita Verma", designation: "STEM Coordinator", subject: "Computer & Robotics", qualification: "MCA, B.Ed.", experience: "8 yrs", color: "#6d28d9", bio: "Mentors students in coding, digital safety, and hands-on science projects." },
    { id: "tch-5", name: "Mr. Deepak Tiwari", designation: "Faculty", subject: "Science & EVS", qualification: "M.Sc. (Chem), B.Ed.", experience: "9 yrs", color: "#be123c", bio: "Brings experiments to life with interactive laboratory demonstrations." },
    { id: "tch-6", name: "Mrs. Rekha Shukla", designation: "Cultural Head", subject: "Hindi & Sanskrit", qualification: "M.A. (Hindi), B.Ed.", experience: "12 yrs", color: "#047857", bio: "Guides Hindi debate, poetry recitation, and school annual cultural productions." }
  ],
  gallery: [
    { id: "gal-1", title: "Grand Smart Classroom Wing", category: "Campus", icon: "🏛️", gradient: "linear-gradient(135deg,#183666,#0c1e3e)", caption: "Ventilated digital classrooms with interactive boards and ergonomic seating." },
    { id: "gal-2", title: "STEM & Robotics Discovery Lab", category: "Labs", icon: "🔬", gradient: "linear-gradient(135deg,#0f5f58,#0a2936)", caption: "Hands-on microscopes, Arduino kits, physics benches, and coding workstations." },
    { id: "gal-3", title: "Golden Dome Knowledge Library", category: "Library", icon: "📚", gradient: "linear-gradient(135deg,#7c5416,#2c1e0c)", caption: "Over 8,500 curated volumes, reference encyclopedias, and reading lounges." },
    { id: "gal-4", title: "Annual Sports & Track Meet", category: "Sports", icon: "🏆", gradient: "linear-gradient(135deg,#8b3430,#2a1426)", caption: "Nurturing discipline, teamwork, and athleticism across every grade." },
    { id: "gal-5", title: "Cultural & Annual Day Stage", category: "Events", icon: "🎭", gradient: "linear-gradient(135deg,#4f2c82,#171333)", caption: "Celebrating dance, music, drama, and Balrampur's rich cultural heritage." },
    { id: "gal-6", title: "Safe GPS Transport Fleet", category: "Transport", icon: "🚌", gradient: "linear-gradient(135deg,#1f4e78,#0a1d33)", caption: "Verified drivers covering Tulsipur Road, Civil Lines, Nai Bazar, and nearby areas." }
  ],
  students: [
    { id: "stu-1", uid: "demo-student", parentUid: "demo-parent", rollNo: "DPS-26-0801", name: "Aarav Verma", className: "Class VIII", section: "A", fatherName: "Mr. Vivek Verma", phone: "98390XXXXX", attendancePct: 94, avgScore: 91.2, house: "Tagore House", feeStatus: "Paid", status: "Active" },
    { id: "stu-2", uid: "", parentUid: "", rollNo: "DPS-26-0802", name: "Ananya Mishra", className: "Class VIII", section: "A", fatherName: "Mr. Sanjay Mishra", phone: "94150XXXXX", attendancePct: 97, avgScore: 95.4, house: "Vivekananda House", feeStatus: "Paid", status: "Active" },
    { id: "stu-3", uid: "", parentUid: "", rollNo: "DPS-26-0705", name: "Rohan Pandey", className: "Class VII", section: "B", fatherName: "Mr. Alok Pandey", phone: "99350XXXXX", attendancePct: 86, avgScore: 82.6, house: "Raman House", feeStatus: "Pending", status: "Active" },
    { id: "stu-4", uid: "", parentUid: "", rollNo: "DPS-26-0611", name: "Priya Srivastava", className: "Class VI", section: "A", fatherName: "Mr. Manish Srivastava", phone: "97940XXXXX", attendancePct: 92, avgScore: 88.5, house: "Sarojini House", feeStatus: "Paid", status: "Active" },
    { id: "stu-5", uid: "", parentUid: "", rollNo: "DPS-26-0509", name: "Kabir Tiwari", className: "Class V", section: "B", fatherName: "Mr. Rakesh Tiwari", phone: "98890XXXXX", attendancePct: 89, avgScore: 79.8, house: "Tagore House", feeStatus: "Partial", status: "Active" }
  ],
  homework: [
    { id: "hw-1", className: "Class VIII", subject: "Mathematics", title: "Algebraic Identities — Worksheet 4", dueDate: "2026-12-27", description: "Solve Exercise 9.5 Q1–Q10 neatly in your fair notebook showing step-by-step identity expansion.", teacher: "Mr. Rajesh Srivastava", status: "Pending" },
    { id: "hw-2", className: "Class VIII", subject: "Science", title: "Solar Energy Working Model Synopsis", dueDate: "2026-12-29", description: "Prepare a 1-page diagram & materials list for the upcoming Annual Science Fair.", teacher: "Mr. Deepak Tiwari", status: "Submitted" },
    { id: "hw-3", className: "Class VIII", subject: "English", title: "Essay: Digital Literacy in Rural India", dueDate: "2026-12-30", description: "Write 250–300 words with clear introduction, 3 key arguments, and a positive conclusion.", teacher: "Mrs. Sunita Pandey", status: "Pending" },
    { id: "hw-4", className: "Class VIII", subject: "Computer", title: "HTML & CSS School Card Mini-Project", dueDate: "2027-01-03", description: "Design a responsive student bio card with clean typography and hover animation.", teacher: "Ms. Kavita Verma", status: "Graded" }
  ],
  attendance: [
    { id: "att-1", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", className: "Class VIII", date: "2026-12-22", status: "Present" },
    { id: "att-2", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", className: "Class VIII", date: "2026-12-21", status: "Present" },
    { id: "att-3", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", className: "Class VIII", date: "2026-12-19", status: "Present" },
    { id: "att-4", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", className: "Class VIII", date: "2026-12-18", status: "Absent" },
    { id: "att-5", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", className: "Class VIII", date: "2026-12-17", status: "Present" },
    { id: "att-6", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", className: "Class VIII", date: "2026-12-16", status: "Present" }
  ],
  results: [
    {
      id: "res-1",
      studentUid: "demo-student",
      parentUid: "demo-parent",
      rollNo: "DPS-26-0801",
      studentName: "Aarav Verma",
      className: "Class VIII - A",
      examName: "Half-Yearly Examination 2026–27",
      subjects: [
        { subject: "Mathematics", marks: 94, max: 100 },
        { subject: "Science", marks: 91, max: 100 },
        { subject: "English", marks: 89, max: 100 },
        { subject: "Hindi", marks: 92, max: 100 },
        { subject: "Social Science", marks: 86, max: 100 },
        { subject: "Computer Science", marks: 95, max: 100 }
      ],
      percentage: 91.2,
      remarks: "Consistent analytical thinker. Keep shining in Science & Mathematics!"
    }
  ],
  fees: [
    { id: "fee-1", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", rollNo: "DPS-26-0801", className: "Class VIII", title: "Quarter 1 Tuition + Transport", amount: 6750, dueDate: "2026-04-15", status: "Paid", receiptNo: "DPS-RCP-1041" },
    { id: "fee-2", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", rollNo: "DPS-26-0801", className: "Class VIII", title: "Quarter 2 Tuition + Transport", amount: 6750, dueDate: "2026-07-15", status: "Paid", receiptNo: "DPS-RCP-1492" },
    { id: "fee-3", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", rollNo: "DPS-26-0801", className: "Class VIII", title: "Quarter 3 Tuition + Transport", amount: 6750, dueDate: "2026-10-15", status: "Paid", receiptNo: "DPS-RCP-1834" },
    { id: "fee-4", studentUid: "demo-student", parentUid: "demo-parent", studentName: "Aarav Verma", rollNo: "DPS-26-0801", className: "Class VIII", title: "Quarter 4 Tuition + Transport", amount: 6750, dueDate: "2027-01-15", status: "Pending", receiptNo: "" }
  ],
  materials: [
    { id: "mat-1", className: "Class VIII", subject: "Mathematics", title: "NCERT Chapter 9 — Algebraic Expressions Notes", type: "PDF Guide", size: "2.4 MB", url: "#library-note" },
    { id: "mat-2", className: "Class VIII", subject: "Science", title: "Light, Reflection & Refraction Revision Deck", type: "Slides", size: "4.1 MB", url: "#library-note" },
    { id: "mat-3", className: "Class VIII", subject: "Computer", title: "Intro to Modern Web & AI Safety Handbook", type: "E-Book", size: "3.2 MB", url: "#library-note" },
    { id: "mat-4", className: "Class VIII", subject: "English", title: "Grammar Mastery & Essay Templates", type: "Workbook", size: "1.8 MB", url: "#library-note" }
  ],
  admissions: [
    { id: "adm-1", studentName: "Saanvi Gupta", parentName: "Mr. Vikram Gupta", phone: "94501XXXXX", classApplied: "Class IV", previousSchool: "Little Angels Balrampur", status: "pending", createdAt: "2026-12-21" },
    { id: "adm-2", studentName: "Vivaan Yadav", parentName: "Mrs. Seema Yadav", phone: "99182XXXXX", classApplied: "Class I", previousSchool: "New Admission", status: "reviewed", createdAt: "2026-12-19" }
  ],
  ptmRequests: [
    { id: "ptm-1", parentName: "Mr. Vivek Verma", studentName: "Aarav Verma", phone: "98390XXXXX", preferredDate: "2026-12-28", preferredSlot: "10:00 AM – 10:30 AM", teacher: "Mr. Rajesh Srivastava", status: "requested" }
  ],
  feedbacks: [
    { id: "fb-1", name: "Mrs. Neha Mishra", category: "Appreciation", message: "The new digital homework updates and clean campus buses have made mornings stress-free!", status: "new", createdAt: "2026-12-20" }
  ]
};

function readDemoStore() {
  try {
    const raw = localStorage.getItem(DEMO_KEY);
    if (!raw) {
      const seeded = { settings: DEFAULT_SCHOOL_SETTINGS, ...SEED_DATA };
      localStorage.setItem(DEMO_KEY, JSON.stringify(seeded));
      return seeded;
    }
    return JSON.parse(raw);
  } catch {
    return { settings: DEFAULT_SCHOOL_SETTINGS, ...SEED_DATA };
  }
}

function writeDemoStore(store) {
  try {
    localStorage.setItem(DEMO_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage quota issues
  }
}

export async function getSchoolSettings() {
  if (isFirebaseReady()) {
    try {
      const snap = await getDoc(doc(db, "settings", "school"));
      if (snap.exists()) {
        return { data: { ...DEFAULT_SCHOOL_SETTINGS, ...snap.data() }, source: "live" };
      }
    } catch (err) {
      console.info("[DPS Store] settings fallback:", err?.code || err?.message);
    }
  }
  return { data: readDemoStore().settings || DEFAULT_SCHOOL_SETTINGS, source: "demo" };
}

export async function saveSchoolSettings(payload) {
  if (isFirebaseReady()) {
    try {
      await setDoc(doc(db, "settings", "school"), { ...payload, updatedAt: serverTimestamp() }, { merge: true });
      return { source: "live" };
    } catch (err) {
      throw err;
    }
  }
  const s = readDemoStore();
  s.settings = { ...(s.settings || DEFAULT_SCHOOL_SETTINGS), ...payload };
  writeDemoStore(s);
  return { source: "demo" };
}

export async function listCollection(name, { orderField = null, desc = true, max = 50, whereEq = null } = {}) {
  if (isFirebaseReady()) {
    try {
      const constraints = [];
      if (whereEq && whereEq.length === 2) {
        constraints.push(where(whereEq[0], "==", whereEq[1]));
      }
      if (orderField) {
        constraints.push(orderBy(orderField, desc ? "desc" : "asc"));
      }
      if (max) constraints.push(limit(max));
      const q = constraints.length ? query(collection(db, name), ...constraints) : collection(db, name);
      const snap = await getDocs(q);
      const items = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      if (items.length > 0) {
        return { items, source: "live" };
      }
      // If Firestore is connected & readable but empty, return live empty only for admin/submissions, otherwise show seed for public showcase
      if (["admissions", "ptmRequests", "feedbacks", "submissions"].includes(name)) {
        return { items: [], source: "live" };
      }
    } catch (err) {
      console.info(`[DPS Store] ${name} fallback:`, err?.code || err?.message);
    }
  }
  const demoItems = [...(readDemoStore()[name] || [])];
  if (whereEq && whereEq.length === 2) {
    return { items: demoItems.filter((x) => x[whereEq[0]] === whereEq[1]), source: "demo" };
  }
  return { items: demoItems, source: "demo" };
}

export async function createRecord(name, data, { allowDemoFallback = true } = {}) {
  if (isFirebaseReady()) {
    try {
      const ref = await addDoc(collection(db, name), {
        ...data,
        createdAt: serverTimestamp()
      });
      return { id: ref.id, source: "live" };
    } catch (err) {
      if (!allowDemoFallback) throw err;
      console.warn(`[DPS Store] create ${name} fell back to demo:`, err?.code || err?.message);
    }
  }
  const store = readDemoStore();
  const id = `${name.slice(0, 3)}-${Date.now()}`;
  const item = { id, ...data, createdAt: new Date().toISOString().slice(0, 10) };
  store[name] = [item, ...(store[name] || [])];
  writeDemoStore(store);
  return { id, source: "demo" };
}

export async function updateRecord(name, id, patch, { allowDemoFallback = false } = {}) {
  if (isFirebaseReady()) {
    try {
      await updateDoc(doc(db, name, id), { ...patch, updatedAt: serverTimestamp() });
      return { source: "live" };
    } catch (err) {
      if (!allowDemoFallback) throw err;
    }
  }
  const store = readDemoStore();
  store[name] = (store[name] || []).map((x) => (x.id === id ? { ...x, ...patch } : x));
  writeDemoStore(store);
  return { source: "demo" };
}

export async function deleteRecord(name, id, { allowDemoFallback = false } = {}) {
  if (isFirebaseReady()) {
    try {
      await deleteDoc(doc(db, name, id));
      return { source: "live" };
    } catch (err) {
      if (!allowDemoFallback) throw err;
    }
  }
  const store = readDemoStore();
  store[name] = (store[name] || []).filter((x) => x.id !== id);
  writeDemoStore(store);
  return { source: "demo" };
}

export async function seedAllSampleDataToFirestore() {
  if (!isFirebaseReady()) throw new Error("Firebase not initialized.");
  await setDoc(doc(db, "settings", "school"), { ...DEFAULT_SCHOOL_SETTINGS, updatedAt: serverTimestamp() }, { merge: true });
  let written = 1;

  for (const row of SEED_DATA.notices) {
    await setDoc(doc(db, "notices", row.id), {
      title: row.title, category: row.category, audience: row.audience,
      isPublic: Boolean(row.isPublic), pinned: Boolean(row.pinned), body: row.body,
      createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  for (const row of SEED_DATA.events) {
    await setDoc(doc(db, "events", row.id), {
      title: row.title, date: row.date, location: row.venue, category: row.category,
      description: row.description, createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  for (let i = 0; i < SEED_DATA.teachers.length; i++) {
    const row = SEED_DATA.teachers[i];
    await setDoc(doc(db, "teachers", row.id), {
      name: row.name, designation: row.designation, subject: row.subject,
      qualification: row.qualification, experience: row.experience, bio: row.bio, order: i + 1,
      createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  for (const row of SEED_DATA.gallery) {
    await setDoc(doc(db, "gallery", row.id), {
      title: row.title, category: row.category, caption: row.caption,
      createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  for (const row of SEED_DATA.students) {
    await setDoc(doc(db, "students", row.id), {
      uid: row.uid || "", parentUid: row.parentUid || "", rollNo: row.rollNo,
      name: row.name, className: row.className, section: row.section,
      parentName: row.fatherName, phone: row.phone.replace(/X/g, "0"), status: row.status,
      createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  for (const row of SEED_DATA.homework) {
    await setDoc(doc(db, "homework", row.id), {
      className: row.className, subject: row.subject, title: row.title,
      dueDate: row.dueDate, description: row.description, teacherName: row.teacher,
      createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  for (const row of SEED_DATA.attendance) {
    await setDoc(doc(db, "attendance", row.id), {
      studentUid: row.studentUid, parentUid: row.parentUid, studentName: row.studentName,
      className: row.className, date: row.date, status: row.status,
      createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  for (const row of SEED_DATA.results) {
    await setDoc(doc(db, "results", row.id), {
      studentUid: row.studentUid, parentUid: row.parentUid, studentName: row.studentName,
      className: row.className, examName: row.examName, subjects: row.subjects,
      percentage: row.percentage, remarks: row.remarks,
      createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  for (const row of SEED_DATA.fees) {
    await setDoc(doc(db, "fees", row.id), {
      studentUid: row.studentUid, parentUid: row.parentUid, studentName: row.studentName,
      className: row.className, title: row.title, amount: Number(row.amount),
      dueDate: row.dueDate, status: row.status, receiptNo: row.receiptNo || "",
      createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  for (const row of SEED_DATA.materials) {
    await setDoc(doc(db, "materials", row.id), {
      className: row.className, subject: row.subject, title: row.title,
      type: row.type, description: `Size: ${row.size}`,
      createdAt: serverTimestamp()
    }, { merge: true });
    written++;
  }
  return written;
}

export function getDemoTimetable() {
  return [
    { day: "Monday", slots: ["Mathematics", "English", "Science", "Hindi", "Break", "Social Sci", "Computer", "Library"] },
    { day: "Tuesday", slots: ["Science", "Mathematics", "Hindi", "English", "Break", "Robotics", "Sanskrit", "Sports"] },
    { day: "Wednesday", slots: ["English", "Social Sci", "Mathematics", "Science", "Break", "Hindi", "Art & Craft", "Music"] },
    { day: "Thursday", slots: ["Mathematics", "Computer", "English", "Sanskrit", "Break", "Science", "Social Sci", "Club Hour"] },
    { day: "Friday", slots: ["Science", "Hindi", "Mathematics", "Social Sci", "Break", "English", "Lab Activity", "PT Drill"] },
    { day: "Saturday", slots: ["Assembly", "Quiz / GK", "Math Drills", "Moral Ed", "Break", "House Meet", "Sports", "—"] }
  ];
}

export function resetDemoData() {
  localStorage.removeItem(DEMO_KEY);
  return readDemoStore();
}
