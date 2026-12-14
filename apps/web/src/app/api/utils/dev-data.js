import { mkdir, readFile, writeFile } from "node:fs/promises";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const DEV_DATA_PATH = fileURLToPath(
  new URL("../../../../.create-dev-data.json", import.meta.url),
);

const DEFAULT_DATA = {
  users: {},
  profiles: {},
  courses: {},
  enrollments: {},
};

let cachePromise = null;

const clone = (value) => JSON.parse(JSON.stringify(value));

const withDefaults = (data) => ({
  users: data?.users ?? {},
  profiles: data?.profiles ?? {},
  courses: data?.courses ?? {},
  enrollments: data?.enrollments ?? {},
});

const loadDevData = async () => {
  if (!cachePromise) {
    cachePromise = (async () => {
      try {
        const raw = await readFile(DEV_DATA_PATH, "utf8");
        return withDefaults(JSON.parse(raw));
      } catch {
        return clone(DEFAULT_DATA);
      }
    })();
  }
  return cachePromise;
};

const saveDevData = async (data) => {
  await mkdir(dirname(DEV_DATA_PATH), { recursive: true });
  const safeData = withDefaults(data);
  await writeFile(DEV_DATA_PATH, JSON.stringify(safeData, null, 2), "utf8");
  cachePromise = Promise.resolve(safeData);
};

export const getDevAuthUser = async (email) => {
  const data = await loadDevData();
  return data.users[email] ?? null;
};

export const saveDevAuthUser = async (user) => {
  const data = await loadDevData();
  data.users[user.email] = user;
  await saveDevData(data);
  return user;
};

export const getDevProfile = async (userId) => {
  const data = await loadDevData();
  return data.profiles[userId] ?? null;
};

export const saveDevProfile = async (profile) => {
  const data = await loadDevData();
  data.profiles[profile.user_id] = profile;
  await saveDevData(data);
  return profile;
};

export const listDevCourses = async () => {
  const data = await loadDevData();
  return Object.values(data.courses);
};

export const saveDevCourse = async (course) => {
  const data = await loadDevData();
  data.courses[course.id] = course;
  await saveDevData(data);
  return course;
};

export const listDevEnrollments = async () => {
  const data = await loadDevData();
  return Object.values(data.enrollments);
};

export const saveDevEnrollment = async (enrollment) => {
  const data = await loadDevData();
  data.enrollments[enrollment.id] = enrollment;
  await saveDevData(data);
  return enrollment;
};
