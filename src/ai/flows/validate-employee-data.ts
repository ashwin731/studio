'use server';

/**
 * @fileOverview Employee data validation flow.
 *
 * This flow uses AI to detect inconsistencies in employee data entries.
 * - validateEmployeeData - Validates employee data for inconsistencies.
 * - ValidateEmployeeDataInput - Input type for the validateEmployeeData function.
 * - ValidateEmployeeDataOutput - Return type for the validateEmployeeData function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateEmployeeDataInputSchema = z.object({
  fullName: z.string().describe('The full name of the employee as per government ID.'),
  dob: z.string().describe('The date of birth of the employee (YYYY-MM-DD).'),
  gender: z.string().describe('The gender of the employee.'),
  phoneNumber: z.string().describe('The phone number of the employee.'),
  govtIdType: z.string().describe('The type of government ID provided.'),
  govtIdNumber: z.string().describe('The government ID number.'),
});
export type ValidateEmployeeDataInput = z.infer<typeof ValidateEmployeeDataInputSchema>;

const ValidateEmployeeDataOutputSchema = z.object({
  inconsistencies: z.array(
    z.string().describe('A list of inconsistencies found in the employee data.')
  ).describe('List of detected inconsistencies'),
  isValid: z.boolean().describe('Whether the employee data is valid or not.'),
});
export type ValidateEmployeeDataOutput = z.infer<typeof ValidateEmployeeDataOutputSchema>;

export async function validateEmployeeData(input: ValidateEmployeeDataInput): Promise<ValidateEmployeeDataOutput> {
  return validateEmployeeDataFlow(input);
}

const validateEmployeeDataPrompt = ai.definePrompt({
  name: 'validateEmployeeDataPrompt',
  input: {schema: ValidateEmployeeDataInputSchema},
  output: {schema: ValidateEmployeeDataOutputSchema},
  prompt: `You are an expert in data validation and compliance.

  Your task is to identify any inconsistencies in the provided employee data.
  Specifically, check for discrepancies between the full name, date of birth, gender, phone number, government ID type, and government ID number.

  Provide a list of any inconsistencies found and a boolean indicating whether the data is valid or not.

  Employee Data:
  Full Name: {{{fullName}}}
  Date of Birth: {{{dob}}}
  Gender: {{{gender}}}
  Phone Number: {{{phoneNumber}}}
  Government ID Type: {{{govtIdType}}}
  Government ID Number: {{{govtIdNumber}}}

  Respond with a JSON object containing an array of inconsistencies and a boolean indicating data validity.
  `,
});

const validateEmployeeDataFlow = ai.defineFlow(
  {
    name: 'validateEmployeeDataFlow',
    inputSchema: ValidateEmployeeDataInputSchema,
    outputSchema: ValidateEmployeeDataOutputSchema,
  },
  async input => {
    const {output} = await validateEmployeeDataPrompt(input);
    return output!;
  }
);
