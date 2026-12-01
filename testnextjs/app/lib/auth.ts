"use client";

// บัญชีผู้ใช้แบบ demo — เก็บใน localStorage ไม่มี backend
// หมายเหตุ: รหัสผ่านเก็บตรง ๆ เพื่อความง่ายของ demo เท่านั้น (ของจริงห้ามทำแบบนี้)
export type User = {
  username: string;
  password: string;
  createdAt: number;
};

const STORAGE_KEY = "pm-users";

// บัญชีทดลองที่มีอยู่แล้ว
const DEMO_USER: User = { username: "test123", password: "test123", createdAt: 0 };

function loadUsers(): User[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is User =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as User).username === "string" &&
        typeof (item as User).password === "string",
    );
  } catch {
    return [];
  }
}

function saveUsers(users: User[]) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
  } catch {
    // localStorage ใช้ไม่ได้ — ปล่อยผ่าน (demo)
  }
}

// คืน null ถ้าสมัครสำเร็จ, คืนข้อความ error ถ้าไม่สำเร็จ
export function registerUser(username: string, password: string): string | null {
  const name = username.trim();
  const users = loadUsers();
  if (users.some((user) => user.username.toLowerCase() === name.toLowerCase())) {
    return "ชื่อผู้ใช้นี้ถูกใช้แล้ว";
  }
  users.push({ username: name, password, createdAt: Date.now() });
  saveUsers(users);
  return null;
}

// ตรวจ username/password — ใช้ได้ทั้งบัญชี demo และบัญชีที่สมัครไว้
export function verifyUser(username: string, password: string): boolean {
  const name = username.trim().toLowerCase();
  if (name === DEMO_USER.username && password === DEMO_USER.password) return true;
  return loadUsers().some(
    (user) => user.username.toLowerCase() === name && user.password === password,
  );
}
