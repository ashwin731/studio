'use server';

import { employeeSchema, type EmployeeFormValues } from '@/lib/schemas';

type ActionResponse = {
  success: boolean;
  message: string;
  issues?: string[] | Record<string, string[] | undefined>;
};

export async function addEmployee(data: EmployeeFormValues): Promise<ActionResponse> {
  const parsed = employeeSchema.safeParse(data);

  if (!parsed.success) {
    return {
      success: false,
      message: 'Invalid data format. Please check the form.',
      issues: parsed.error.flatten().fieldErrors,
    };
  }

  // In a real application, you would save the data to a database here.
  // e.g., await db.insert(employees).values(parsed.data);
  console.log('Employee data is valid and would be saved:', parsed.data);

  return { success: true, message: 'Employee profile created successfully!' };
}
