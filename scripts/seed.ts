// This script is intended to be run manually to seed the database.
// To run this script, you would typically use a command like:
// ts-node scripts/seed.ts

import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, getDocs } from 'firebase/firestore';
import { firebaseConfig } from '../src/firebase/config';

// Initialize Firebase
const firebaseApp = initializeApp(firebaseConfig);
const db = getFirestore(firebaseApp);

const departments = [
  "Engineering",
  "Human Resources",
  "Sales",
  "Marketing",
  "Finance",
];

async function seedDepartments() {
  const departmentsCollection = collection(db, 'departments');
  
  // Check if departments already exist to avoid duplicates
  const snapshot = await getDocs(departmentsCollection);
  if (!snapshot.empty) {
    console.log('Departments collection is not empty. Seeding skipped.');
    return;
  }

  console.log('Seeding departments...');
  for (const deptName of departments) {
    try {
      await addDoc(departmentsCollection, { name: deptName });
      console.log(`Added department: ${deptName}`);
    } catch (error) {
      console.error(`Error adding department ${deptName}: `, error);
    }
  }
  console.log('Department seeding complete.');
}

seedDepartments().then(() => {
  console.log('Script finished.');
  // You might need to manually exit the process if it hangs
  // process.exit(0);
}).catch(error => {
    console.error("An error occurred during seeding:", error);
    // process.exit(1);
});
