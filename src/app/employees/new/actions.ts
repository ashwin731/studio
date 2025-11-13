'use server';

import { revalidatePath } from 'next/cache';
import { getFirebaseAdmin } from '@/firebase/server-init';
import { employeeSchema, type EmployeeFormValues } from '@/lib/schemas';

type ActionResponse = {
  success: boolean;
  message: string;
  issues?: string[] | Record<string, string[] | undefined>;
};

export async function addEmployee(
  data: EmployeeFormValues
): Promise<ActionResponse> {
  const parsed = employeeSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: 'Invalid data format. Please check the form.',
      issues: parsed.error.flatten().fieldErrors,
    };
  }

  // By removing the try/catch, any error from Firestore will now be
  // thrown and displayed in the Next.js overlay, revealing the true cause.
  const { firestore } = getFirebaseAdmin();
  const employeesCollection = firestore.collection('employees');

  // The Admin SDK can handle native JavaScript Date objects directly.
  await employeesCollection.add(parsed.data);

  revalidatePath('/employees');

  // This will only be reached if the Firestore write is successful.
  return {
    success: true,
    message: 'Employee profile created successfully!',
  };
}
