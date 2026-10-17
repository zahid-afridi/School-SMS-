/**
 * Local school demo data, matching prisma/schema.sqlite.prisma.
 *
 *   10 classes (Class 1–Class 10), each with sections A and B
 *   1 principal (can log in)
 *   15 teachers (can log in)
 *   1000 students, each with a father and a mother, enrolled in 2026-2027
 *
 * Login (password for every account): password123
 *   principal@schoolsms.local
 *   teacher1@schoolsms.local … teacher15@schoolsms.local
 *
 * Run from backend/:  npm run db:seed
 * Re-running replaces the school with email seed@schoolsms.local only.
 */
import "dotenv/config";
import { mkdirSync } from "node:fs";
import { randomUUID } from "node:crypto";
import { dirname, resolve } from "node:path";
import bcrypt from "bcrypt";
import { PrismaBetterSqlite3 } from "@prisma/adapter-better-sqlite3";
import { PrismaClient } from "../src/generated/prisma-sqlite/client.js";

const SCHOOL_EMAIL = "seed@schoolsms.local";
const PASSWORD = "password123";
const ACADEMIC_YEAR = "2026-2027";
const STUDENT_COUNT = 5000;
const CLASS_COUNT = 10;
const TEACHER_COUNT = 15;

const MALE_NAMES = [
  "Ali", "Hassan", "Ahmed", "Usman", "Bilal", "Hamza", "Omar", "Zain",
  "Ibrahim", "Yusuf", "Saad", "Fahad", "Imran", "Tariq", "Kamran", "Adeel",
  "Noman", "Shahzaib", "Haris", "Danish", "Abdullah", "Mustafa", "Rehan",
  "Arham", "Ayan", "Rayyan", "Talha", "Waqas", "Khurram", "Sheraz",
  "Moeez", "Zubair", "Faizan", "Sami", "Umair", "Babar", "Shoaib",
  "Zeeshan", "Kashif", "Asad", "Junaid", "Farhan", "Rizwan", "Sohail",
  "Muneeb", "Hamid", "Haider", "Shahid", "Nouman", "Taha", "Subhan",
  "Azan", "Huzaifa", "Affan", "Waleed", "Rohail", "Shahmeer", "Hussain",
];
const FEMALE_NAMES = [
  "Ayesha", "Fatima", "Maryam", "Hira", "Sana", "Zara", "Amna", "Laiba",
  "Hania", "Iqra", "Maham", "Noor", "Eman", "Khadija", "Rabia", "Sidra",
  "Mehwish", "Anum", "Bushra", "Nimra", "Zainab", "Kinza", "Rameen",
  "Areeba", "Aiman", "Malaika", "Sadia", "Zunaira", "Manahil", "Arooj",
  "Alishba", "Hoorain", "Fizza", "Aleena", "Anaya", "Bareera", "Esha",
  "Haleema", "Momina", "Natasha", "Rimsha", "Sahar", "Shanza", "Sumbal",
  "Warda", "Yumna", "Zobia", "Ayla", "Meerab", "Syeda", "Inaya", "Zoya",
];
const SURNAMES = [
  "Khan", "Ahmed", "Malik", "Hussain", "Sheikh", "Butt", "Chaudhry", "Qureshi",
  "Siddiqui", "Raza", "Iqbal", "Farooq", "Nawaz", "Akhtar", "Baig", "Mirza",
  "Abbasi", "Dar", "Lone", "Shah", "Ansari", "Bhatti", "Gujjar", "Awan",
  "Jutt", "Rathore", "Rajput", "Gill", "Mughal", "Tariq", "Javed", "Saeed",
  "Hashmi", "Virk", "Bajwa", "Cheema", "Warraich", "Tarar", "Rehman", "Zahid",
];

function sqliteUrl(): string {
  const dataRoot = process.env.SCHOOL_SMS_DATA_DIR?.trim();
  if (dataRoot) {
    mkdirSync(dataRoot, { recursive: true });
    return `file:${resolve(dataRoot, "school.db").replace(/\\/g, "/")}`;
  }
  const raw = process.env.SQLITE_DATABASE_URL ?? "file:./data/school.db";
  const pathPart = raw.replace(/^file:/, "");
  const abs = resolve(process.cwd(), pathPart);
  mkdirSync(dirname(abs), { recursive: true });
  return `file:${abs.replace(/\\/g, "/")}`;
}

function pad(n: number, width: number): string {
  return String(n).padStart(width, "0");
}

function personName(index: number, female: boolean): string {
  const firsts = female ? FEMALE_NAMES : MALE_NAMES;
  return `${firsts[index % firsts.length]} ${SURNAMES[index % SURNAMES.length]}`;
}

async function inBatches<T>(
  rows: T[],
  size: number,
  write: (batch: T[]) => Promise<unknown>
) {
  for (let i = 0; i < rows.length; i += size) {
    await write(rows.slice(i, i + size));
  }
}

async function clearSeedSchool(prisma: PrismaClient, schoolId: string) {
  await prisma.student.deleteMany({ where: { schoolId } });
  await prisma.parent.deleteMany({ where: { schoolId } });
  await prisma.section.deleteMany({ where: { class: { schoolId } } });
  await prisma.class.deleteMany({ where: { schoolId } });
  await prisma.user.deleteMany({ where: { schoolId } });
  await prisma.employee.deleteMany({ where: { schoolId } });
  await prisma.school.delete({ where: { id: schoolId } });
}

async function main() {
  const prisma = new PrismaClient({
    adapter: new PrismaBetterSqlite3({ url: sqliteUrl() }),
  });

  const password = await bcrypt.hash(PASSWORD, 10);
  const admissionDate = new Date(2026, 3, 1);

  try {
    const existing = await prisma.school.findUnique({
      where: { email: SCHOOL_EMAIL },
      select: { id: true },
    });
    if (existing) {
      console.log("Replacing previous seed school…");
      await clearSeedSchool(prisma, existing.id);
    }

    const school = await prisma.school.create({
      data: {
        name: "Demo Public School",
        email: SCHOOL_EMAIL,
        phone: "042-11100010",
        address: "Main Campus, Lahore",
        website: "https://schoolsms.local",
      },
    });

    const principalId = randomUUID();
    await prisma.employee.create({
      data: {
        id: principalId,
        employeeCode: "EMP-001",
        name: "Rashid Mehmood",
        designation: "PRINCIPAL",
        gender: "MALE",
        joiningDate: new Date(2018, 7, 1),
        salary: 150000,
        phone: "03001110001",
        education: "M.Ed",
        status: "ACTIVE",
        schoolId: school.id,
      },
    });
    await prisma.user.create({
      data: {
        email: "principal@schoolsms.local",
        username: "principal",
        password,
        role: "ADMIN",
        isActive: true,
        isVerified: true,
        schoolId: school.id,
        employeeId: principalId,
      },
    });

    const teachers = Array.from({ length: TEACHER_COUNT }, (_, i) => {
      const n = i + 1;
      const female = i % 2 === 1;
      return {
        id: randomUUID(),
        employeeCode: `EMP-${pad(n + 1, 3)}`,
        name: personName(i + 3, female),
        designation: "TEACHER" as const,
        gender: female ? ("FEMALE" as const) : ("MALE" as const),
        joiningDate: new Date(2020, i % 12, 1),
        salary: 45000 + (i % 5) * 5000,
        phone: `0301${pad(n, 7)}`,
        education: "B.Ed",
        status: "ACTIVE" as const,
        schoolId: school.id,
      };
    });
    await prisma.employee.createMany({ data: teachers });
    await prisma.user.createMany({
      data: teachers.map((teacher, i) => ({
        email: `teacher${i + 1}@schoolsms.local`,
        username: `teacher${i + 1}`,
        password,
        role: "TEACHER" as const,
        isActive: true,
        isVerified: true,
        schoolId: school.id,
        employeeId: teacher.id,
      })),
    });

    const classes = Array.from({ length: CLASS_COUNT }, (_, i) => ({
      id: randomUUID(),
      className: `Class ${i + 1}`,
      montlyFee: 2000 + i * 300,
      schoolId: school.id,
    }));
    await prisma.class.createMany({ data: classes });

    const sections = classes.flatMap((klass, classIndex) => {
      const teacherA = teachers[classIndex];
      const teacherB = teachers[CLASS_COUNT + (classIndex % 5)];
      return [
        {
          id: randomUUID(),
          sectionName: "A",
          classId: klass.id,
          teacherId: teacherA.id,
        },
        {
          id: randomUUID(),
          sectionName: "B",
          classId: klass.id,
          teacherId: classIndex < 5 ? teacherB.id : null,
        },
      ];
    });
    await prisma.section.createMany({ data: sections });

    const perClass = STUDENT_COUNT / CLASS_COUNT;
    const students: Array<{
      id: string;
      registrationNo: string;
      name: string;
      admissionDate: Date;
      contactPhone: string;
      gender: "MALE" | "FEMALE";
      dateOfBirth: Date;
      religion: string;
      nationality: string;
      motherTongue: string;
      address: string;
      city: string;
      province: string;
      familyCode: string;
      status: "ACTIVE";
      schoolId: string;
      classId: string;
      sectionId: string;
      rollNo: string;
    }> = [];

    for (let i = 0; i < STUDENT_COUNT; i += 1) {
      const classIndex = Math.floor(i / perClass);
      const indexInClass = i % perClass;
      const section = sections[classIndex * 2 + (indexInClass < perClass / 2 ? 0 : 1)];
      const rollInSection =
        indexInClass < perClass / 2
          ? indexInClass + 1
          : indexInClass - perClass / 2 + 1;
      const female = i % 2 === 1;
      const age = 6 + classIndex;
      students.push({
        id: randomUUID(),
        registrationNo: `2026-${pad(i + 1, 4)}`,
        name: personName(i, female),
        admissionDate,
        contactPhone: `0302${pad(i + 1, 7)}`,
        gender: female ? "FEMALE" : "MALE",
        dateOfBirth: new Date(2026 - age, i % 12, (i % 27) + 1),
        religion: "Islam",
        nationality: "Pakistani",
        motherTongue: "Urdu",
        address: `House ${i + 1}, Street ${(i % 40) + 1}`,
        city: "Lahore",
        province: "Punjab",
        familyCode: `FAM-${pad(i + 1, 4)}`,
        status: "ACTIVE",
        schoolId: school.id,
        classId: classes[classIndex].id,
        sectionId: section.id,
        rollNo: String(rollInSection),
      });
    }

    const parents: Array<{
      id: string;
      name: string;
      type: "FATHER" | "MOTHER";
      nationalId: string;
      mobileNo: string;
      whatsappNo: string;
      occupation: string;
      schoolId: string;
      studentId: string;
      isPrimaryGuardian: boolean;
    }> = [];

    for (const student of students) {
      const n = Number(student.registrationNo.slice(-4));
      const surname = student.name.split(" ").slice(-1)[0];
      parents.push(
        {
          id: randomUUID(),
          name: `${MALE_NAMES[n % MALE_NAMES.length]} ${surname}`,
          type: "FATHER",
          nationalId: `35202-${pad(1000000 + n, 7)}-1`,
          mobileNo: student.contactPhone,
          whatsappNo: student.contactPhone,
          occupation: "Business",
          schoolId: school.id,
          studentId: student.id,
          isPrimaryGuardian: true,
        },
        {
          id: randomUUID(),
          name: `${FEMALE_NAMES[(n + 3) % FEMALE_NAMES.length]} ${surname}`,
          type: "MOTHER",
          nationalId: `35202-${pad(2000000 + n, 7)}-2`,
          mobileNo: `0303${pad(n, 7)}`,
          whatsappNo: `0303${pad(n, 7)}`,
          occupation: "Homemaker",
          schoolId: school.id,
          studentId: student.id,
          isPrimaryGuardian: false,
        }
      );
    }

    console.log(`Writing ${STUDENT_COUNT} students…`);
    await inBatches(students, 40, (batch) =>
      prisma.student.createMany({
        data: batch.map(({ classId: _c, sectionId: _s, rollNo: _r, ...row }) => row),
      })
    );
    await inBatches(parents, 80, (batch) =>
      prisma.parent.createMany({
        data: batch.map(({ studentId: _s, isPrimaryGuardian: _g, ...row }) => row),
      })
    );
    await inBatches(parents, 80, (batch) =>
      prisma.studentParent.createMany({
        data: batch.map((row) => ({
          studentId: row.studentId,
          parentId: row.id,
          isPrimaryGuardian: row.isPrimaryGuardian,
          isEmergencyContact: row.isPrimaryGuardian,
          canPickup: true,
        })),
      })
    );
    await inBatches(students, 80, (batch) =>
      prisma.studentEnrollment.createMany({
        data: batch.map((student) => ({
          academicYear: ACADEMIC_YEAR,
          rollNo: student.rollNo,
          feeDiscount: 0,
          status: "ENROLLED" as const,
          isCurrent: true,
          enrolledAt: admissionDate,
          studentId: student.id,
          classId: student.classId,
          sectionId: student.sectionId,
        })),
      })
    );

    console.log("Seed complete.");
    console.log(`  School:    ${school.name}`);
    console.log(`  Classes:   ${CLASS_COUNT} (Class 1–Class 10, sections A and B)`);
    console.log(`  Principal: Rashid Mehmood  (principal@schoolsms.local)`);
    console.log(`  Teachers:  ${TEACHER_COUNT}  (teacher1@schoolsms.local … teacher${TEACHER_COUNT}@schoolsms.local)`);
    console.log(`  Students:  ${STUDENT_COUNT} with father and mother`);
    console.log(`  Password:  ${PASSWORD}`);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
