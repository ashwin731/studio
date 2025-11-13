'use server';

import { employeeSchema, type EmployeeFormValues } from '@/lib/schemas';
import { initializeFirebase } from '@/firebase';
import { collection, addDoc } from 'firebase/firestore';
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
    const { firestore } = initializeFirebase();
    const employeesCollection = collection(firestore, 'employees');

    await addDoc(employeesCollection, parsed.data);

    revalidatePath('/employees');

    return {
      success: true,
      message: 'Employee profile created successfully!',
    };
  } catch (e: any) {
    console.error(e);
    return {
      success: false,
      message: 'An unexpected error occurred.',
      issues: [e.message],
    };
  }
}
