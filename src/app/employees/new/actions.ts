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

  try {
    const { firestore } = getFirebaseAdmin();
    const employeesCollection = firestore.collection('employees');

    // The Admin SDK can handle native JavaScript Date objects directly.
    // We pass the parsed data without converting dates to strings.
    await employeesCollection.add(parsed.data);

    revalidatePath('/employees');

    return {
      success: true,
      message: 'Employee profile created successfully!',
    };
  } catch (error: any) {
    console.error('Error adding employee:', error);
    return {
      success: false,
      message: 'An unexpected error occurred. Could not save employee.',
      issues: [error.message],
    };
  }
}
