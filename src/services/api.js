const delay = (ms = 650) => new Promise((resolve) => setTimeout(resolve, ms));

export const facultyProfile = {
  name: 'Dr. Ananya Rao',
  email: 'faculty@smartattendance.edu',
  role: 'Faculty Coordinator',
};

export const subjectOptions = [
  'Computer Vision',
  'Artificial Intelligence',
  'Machine Learning Lab',
  'Data Structures',
  'Operating Systems',
];

export const sectionOptions = ['CSE-A', 'CSE-B', 'ECE-A', 'IT-A'];

export const periodOptions = [
  '09:00 - 09:50',
  '10:00 - 10:50',
  '11:00 - 11:50',
  '13:00 - 13:50',
  '14:00 - 14:50',
];

export const departmentOptions = [
  'Computer Science',
  'Information Technology',
  'Electronics',
  'Data Science',
];

export const cameraOptions = [
  'Front Gate CCTV - Cam 01',
  'Classroom North - Cam 02',
  'Classroom South - Cam 03',
  'Lab Entrance - Cam 04',
];

const seededStudents = [
  { id: 'CSE24001', name: 'Aarav Menon', department: 'Computer Science', section: 'CSE-A' },
  { id: 'CSE24002', name: 'Diya Shah', department: 'Computer Science', section: 'CSE-A' },
  { id: 'CSE24003', name: 'Rohan Verma', department: 'Computer Science', section: 'CSE-A' },
  { id: 'CSE24004', name: 'Isha Kapoor', department: 'Computer Science', section: 'CSE-B' },
  { id: 'IT24011', name: 'Karan Sethi', department: 'Information Technology', section: 'IT-A' },
  { id: 'IT24012', name: 'Meera Joshi', department: 'Information Technology', section: 'IT-A' },
  { id: 'ECE24021', name: 'Vihaan Kumar', department: 'Electronics', section: 'ECE-A' },
  { id: 'ECE24022', name: 'Sana Ahmed', department: 'Electronics', section: 'ECE-A' },
  { id: 'CSE24005', name: 'Nikhil Batra', department: 'Computer Science', section: 'CSE-B' },
  { id: 'DS24031', name: 'Aditi Roy', department: 'Data Science', section: 'CSE-B' },
  { id: 'DS24032', name: 'Dev Patel', department: 'Data Science', section: 'CSE-A' },
  { id: 'CSE24006', name: 'Tara Nambiar', department: 'Computer Science', section: 'CSE-A' },
];

const formatDateKey = (date) => date.toISOString().split('T')[0];
const formatTime = (date) =>
  date.toLocaleTimeString([], {
    hour: '2-digit',
    minute: '2-digit',
  });

const createInitialRecords = () => {
  const records = [];

  for (let dayOffset = 0; dayOffset < 4; dayOffset += 1) {
    const date = new Date();
    date.setDate(date.getDate() - dayOffset);

    seededStudents.slice(0, 8).forEach((student, index) => {
      const present = (index + dayOffset) % 4 !== 0;
      const time = new Date(date);
      time.setHours(9, 5 + index * 3, 0, 0);

      records.push({
        recordId: `REC-${dayOffset}-${student.id}`,
        studentId: student.id,
        studentName: student.name,
        section: student.section,
        date: formatDateKey(date),
        time: formatTime(time),
        status: present ? 'Present' : 'Absent',
        confidence: present ? Number((89 + (index % 5) * 1.6).toFixed(1)) : null,
        subject: subjectOptions[dayOffset % subjectOptions.length],
      });
    });
  }

  return records.sort((left, right) => {
    const leftStamp = `${left.date} ${left.time}`;
    const rightStamp = `${right.date} ${right.time}`;
    return leftStamp < rightStamp ? 1 : -1;
  });
};

let studentsDb = [...seededStudents];
let recordsDb = createInitialRecords();
let settingsDb = {
  camera: cameraOptions[1],
  detectionSensitivity: 72,
  confidenceThreshold: 88,
  autoAttendance: true,
  notifications: true,
};
let currentSessionDb = {
  id: 'SESSION-LIVE',
  subject: 'Computer Vision',
  section: 'CSE-A',
  period: '10:00 - 10:50',
  startedAt: new Date().toISOString(),
  active: true,
};

let detectionTick = 0;

const livePool = seededStudents.slice(0, 8);

const clone = (value) => JSON.parse(JSON.stringify(value));

const formatFacultyName = (email) => {
  const [handle] = email.split('@');
  const parts = handle.split(/[._-]/).filter(Boolean);

  if (!parts.length) {
    return facultyProfile.name;
  }

  return parts.map((part) => part[0].toUpperCase() + part.slice(1)).join(' ');
};

export async function login({ email, password }) {
  await delay(900);

  if (password !== 'admin123') {
    throw new Error('Use the demo password admin123 to access the faculty portal.');
  }

  return {
    token: 'mock-jwt-token',
    faculty: {
      ...facultyProfile,
      email,
      name: formatFacultyName(email),
    },
  };
}

export async function getStudents() {
  await delay(450);
  return clone(studentsDb);
}

export async function getRecords() {
  await delay(500);
  return clone(recordsDb);
}

export async function getSettings() {
  await delay(350);
  return clone(settingsDb);
}

export async function getCurrentSession() {
  await delay(300);
  return clone(currentSessionDb);
}

export async function startSession(payload) {
  await delay(700);

  currentSessionDb = {
    id: `SESSION-${Date.now()}`,
    ...payload,
    startedAt: new Date().toISOString(),
    active: true,
  };

  return clone(currentSessionDb);
}

export async function endSession() {
  await delay(500);
  const closedSession = currentSessionDb
    ? { ...currentSessionDb, active: false, endedAt: new Date().toISOString() }
    : null;

  currentSessionDb = null;
  return clone(closedSession);
}

export async function saveStudent(payload) {
  await delay(800);

  const nextStudent = {
    id: payload.studentId,
    name: payload.name,
    department: payload.department,
    section: payload.section || 'Unassigned',
    images: payload.images || [],
  };

  studentsDb = [nextStudent, ...studentsDb];
  return clone(nextStudent);
}

export async function saveSettings(payload) {
  await delay(500);
  settingsDb = { ...settingsDb, ...payload };
  return clone(settingsDb);
}

export async function markAttendance({ student, confidence, session }) {
  await delay(250);

  const now = new Date();
  const nextRecord = {
    recordId: `REC-${Date.now()}-${student.id}`,
    studentId: student.id,
    studentName: student.name,
    section: session?.section || student.section || 'CSE-A',
    date: formatDateKey(now),
    time: formatTime(now),
    status: 'Present',
    confidence: Number(confidence.toFixed(1)),
    subject: session?.subject || 'General Session',
  };

  recordsDb = [nextRecord, ...recordsDb];
  return clone(nextRecord);
}

export async function getLiveDetections() {
  await delay(220);

  detectionTick += 1;
  const count = 2 + (detectionTick % 3);

  const detections = Array.from({ length: count }, (_, index) => {
    const student = livePool[(detectionTick + index) % livePool.length];
    const phase = detectionTick + index * 1.25;
    const confidence = 86 + ((Math.sin(phase) + 1) / 2) * 11;

    return {
      ...student,
      confidence: Number(confidence.toFixed(1)),
      timeDetected: formatTime(new Date()),
      box: {
        x: 7 + ((Math.sin(phase * 0.58) + 1) / 2) * 66,
        y: 12 + ((Math.cos(phase * 0.44) + 1) / 2) * 48,
        width: 15 + ((index + detectionTick) % 3) * 2.4,
        height: 25 + ((index + 1) % 3) * 4.2,
      },
    };
  });

  return clone(detections);
}

export function createCsv(rows) {
  const headers = ['Student Name', 'Student ID', 'Section', 'Date', 'Time', 'Status', 'Confidence %'];
  const csvRows = rows.map((row) =>
    [
      row.studentName,
      row.studentId,
      row.section,
      row.date,
      row.time,
      row.status,
      row.confidence ?? '--',
    ]
      .map((value) => `"${String(value).replaceAll('"', '""')}"`)
      .join(',')
  );

  return [headers.join(','), ...csvRows].join('\n');
}
