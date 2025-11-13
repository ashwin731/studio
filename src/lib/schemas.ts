import { z } from 'zod';

const MAX_FILE_SIZE = 5000000; // 5MB
const ACCEPTED_IMAGE_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];

export const employeeSchema = z
  .object({
    // Personal Details
    fullName: z.string().min(2, { message: 'Full name must be at least 2 characters.' }),
    dob: z.date({ required_error: 'Date of birth is required.' }),
    gender: z.string({ required_error: 'Please select a gender.' }),
    phoneNumber: z.string().min(10, { message: 'Phone number must be at least 10 digits.' }),
    photo: z.any()
      .refine((files) => !files || files?.length <= 1, "Only one photo is allowed.")
      .refine((files) => !files || !files?.[0] || files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
      .refine(
        (files) => !files || !files?.[0] || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
        ".jpg, .jpeg, .png and .webp files are accepted."
      )
      .optional(),

    // Professional Information
    employeeId: z.string().min(1, { message: 'Employee ID is required.' }),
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
    govtIdPhoto: z.any()
      .refine((files) => !files || files?.length <= 1, "Only one ID photo is allowed.")
      .refine((files) => !files || !files?.[0] || files?.[0]?.size <= MAX_FILE_SIZE, `Max file size is 5MB.`)
      .refine(
        (files) => !files || !files?.[0] || ACCEPTED_IMAGE_TYPES.includes(files?.[0]?.type),
        ".jpg, .jpeg, .png and .webp files are accepted."
      )
      .optional(),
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
