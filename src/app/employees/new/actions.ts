'use server';

import { format } from 'date-fns';
import { employeeSchema, type EmployeeFormValues } from '@/lib/schemas';
import { validateEmployeeData, type ValidateEmployeeDataInput } from '@/ai/flows/validate-employee-data';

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

  const aiValidationInput: ValidateEmployeeDataInput = {
    fullName: parsed.data.fullName,
    dob: format(parsed.data.dob, 'yyyy-MM-dd'),
    gender: parsed.data.gender,
    phoneNumber: parsed.data.phoneNumber,
    govtIdType: parsed.data.govtIdType,
    govtIdNumber: parsed.data.govtIdNumber,
  };

  try {
    const validationResult = await validateEmployeeData(aiValidationInput);

    if (!validationResult.isValid || validationResult.inconsistencies.length > 0) {
      return {
        success: false,
        message: 'AI validation detected some issues. Please review the highlighted fields.',
        issues: validationResult.inconsistencies,
      };
    }
  } catch (error) {
    console.error('AI Validation Error:', error);
    return {
      success: false,
      message: 'An unexpected error occurred during AI validation. Please try again later.',
    };
  }

  // In a real application, you would save the data to a database here.
  // e.g., await db.insert(employees).values(parsed.data);
  console.log('Employee data is valid and would be saved:', parsed.data);

  return { success: true, message: 'Employee profile created successfully!' };
}
