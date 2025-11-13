'use server';

import { employeeSchema, type EmployeeFormValues } from '@/lib/schemas';
import { initializeFirebase } from '@/firebase';
import { doc, setDoc } from 'firebase/firestore';
import { revalidatePath } from 'next/cache';

type ActionResponse = {
  success: boolean;
  message: string;
  issues?: string[] | Record<string, string[] | undefined>;
};

export async function addEmployee(
  userId: string,
  data: EmployeeFormValues
): Promise<ActionResponse> {
  if (!userId) {
    return {
      success: false,
      message: 'Authentication error. Unable to get user ID.',
    };
  }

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
    const employeeRef = doc(firestore, 'employees', userId);

    // Note: We are not using the non-blocking update here because we want to await the result
    // to give user feedback. For a different UX, we could use setDocumentNonBlocking.
    await setDoc(employeeRef, parsed.data);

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
