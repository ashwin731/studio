import { z } from 'zod';

export const employeeSchema = z
  .object({
    // Personal Details
    fullName: z.string().min(2, { message: 'Full name must be at least 2 characters.' }),
    dob: z.date({ required_error: 'Date of birth is required.' }),
    gender: z.string({ required_error: 'Please select a gender.' }),
    phoneNumber: z.string().min(10, { message: 'Phone number must be at least 10 digits.' }),
    photo: z.string().url({ message: 'Please enter a valid image URL.' }).optional().or(z.literal('')),

    // Professional Information
    department: z.string({ required_error: 'Please select a department.' }),
    joiningDate: z.date({ required_error: 'Joining date is required.' }),
    hostelRoomNumber: z.string().optional(),

    // Family Info
    maritalStatus: z.enum(['single', 'married'], { required_error: 'Marital status is required.' }),
    spouseName: z.string().optional(),
    numberOfChildren: z.coerce.number().int().min(0).optional(),

    // Identity Verification
    govtIdType: z.string({ required_error: 'Please select a Government ID type.' }),
    govtIdNumber: z.string().min(5, { message: 'Government ID number is too short.' }),
    govtIdPhoto: z.string().url({ message: 'Please enter a valid image URL.' }).optional().or(z.literal('')),
  })
  .superRefine((data, ctx) => {
    if (data.maritalStatus === 'married') {
      if (!data.spouseName || data.spouseName.length < 2) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['spouseName'],
          message: 'Spouse name is required for married individuals.',
        });
      }
      if (data.numberOfChildren === undefined) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          path: ['numberOfChildren'],
          message: 'Number of children is required for married individuals.',
        });
      }
    }
    if (data.joiningDate && data.dob && data.joiningDate < data.dob) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ['joiningDate'],
        message: 'Joining date cannot be before date of birth.',
      });
    }
  });

export type EmployeeFormValues = z.infer<typeof employeeSchema>;
