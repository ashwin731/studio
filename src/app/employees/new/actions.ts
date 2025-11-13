'use server';

import { employeeSchema, type EmployeeFormValues } from '@/lib/schemas';
import { getFirebaseAdmin } from '@/firebase/server-init';
import { revalidatePath } from 'next/cache';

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
    
    // The Admin SDK uses a different API shape, so we adapt the data slightly.
    const employeeData = {
        ...parsed.data,
        dob: parsed.data.dob.toISOString(),
        joiningDate: parsed.data.joiningDate.toISOString(),
    };

    await employeesCollection.add(employeeData);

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
