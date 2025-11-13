'use server';

import { employeeSchema, type EmployeeFormValues } from '@/lib/schemas';
import { initializeFirebase, addDocumentNonBlocking } from '@/firebase';
import { collection } from 'firebase/firestore';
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

  const { firestore } = initializeFirebase();
  const employeesCollection = collection(firestore, 'employees');

  addDocumentNonBlocking(employeesCollection, parsed.data);

  revalidatePath('/employees');

  return {
    success: true,
    message: 'Employee profile created successfully!',
  };
}
