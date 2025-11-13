
'use client';

import { useState, useTransition, useEffect, useMemo } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { format } from 'date-fns';
import { CalendarIcon, Loader2, User, Upload } from 'lucide-react';
import { cn, generateEmployeeId } from '@/lib/utils';
import { employeeSchema, type EmployeeFormValues } from '@/lib/schemas';
import { useToast } from '@/hooks/use-toast';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { collection, doc, setDoc, serverTimestamp, Timestamp } from 'firebase/firestore';
import { FirestorePermissionError, errorEmitter } from '@/firebase';
import type { WithId } from '@/firebase/firestore/use-collection';
import { useRouter } from 'next/navigation';

async function fileToBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = (error) => reject(error);
    });
}

const RequiredIndicator = () => <span className="text-destructive">*</span>;

type Department = WithId<{ name: string }>;

type EmployeeFormProps = {
  employee?: WithId<EmployeeFormValues>;
};

export default function EmployeeForm({ employee }: EmployeeFormProps) {
  const [isPending, startTransition] = useTransition();
  const { toast } = useToast();
  const firestore = useFirestore();
  const router = useRouter();
  const [photoPreview, setPhotoPreview] = useState<string | null>(employee?.photo || null);
  const isEditMode = !!employee;

  const departmentsQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'departments') : null),
    [firestore]
  );
  const { data: departments } = useCollection<Department>(departmentsQuery);
  
  const defaultValues = useMemo(() => isEditMode ? {
      ...employee,
      dob: employee.dob instanceof Timestamp ? employee.dob.toDate() : new Date(employee.dob),
      joiningDate: employee.joiningDate instanceof Timestamp ? employee.joiningDate.toDate() : new Date(employee.joiningDate),
      photo: undefined,
      govtIdPhoto: undefined,
  } : {
      employeeId: generateEmployeeId(),
      fullName: '',
      gender: '',
      phoneNumber: '',
      department: '',
      hostelRoomNumber: '',
      maritalStatus: 'single',
      spouseName: '',
      numberOfChildren: 0,
      govtIdType: '',
      govtIdNumber: '',
  }, [employee, isEditMode]);


  const form = useForm<EmployeeFormValues>({
    resolver: zodResolver(employeeSchema),
    defaultValues,
  });
  
  useEffect(() => {
    if (isEditMode) {
      form.reset(defaultValues);
      setPhotoPreview(employee.photo || null);
    }
  }, [employee, isEditMode]);


  const maritalStatus = form.watch('maritalStatus');

  const onSubmit = (data: EmployeeFormValues) => {
    startTransition(async () => {
      try {
        const employeeData: any = {
          ...data,
          updatedAt: serverTimestamp(),
        };

        if (!isEditMode) {
            employeeData.createdAt = serverTimestamp();
        }

        if (data.photo && data.photo.length > 0) {
            const file = data.photo[0];
            employeeData.photo = await fileToBase64(file);
        } else {
            employeeData.photo = employee?.photo || null; // Keep existing photo if not changed
        }
        
        if (data.govtIdPhoto && data.govtIdPhoto.length > 0) {
            const file = data.govtIdPhoto[0];
            employeeData.govtIdPhoto = await fileToBase64(file);
        } else {
            employeeData.govtIdPhoto = employee?.govtIdPhoto || null; // Keep existing ID photo if not changed
        }

        const employeeDocRef = doc(firestore, 'employees', data.employeeId);
        setDoc(employeeDocRef, employeeData, { merge: true }) // Use merge: true for updates
          .catch((error) => {
            const contextualError = new FirestorePermissionError({
              operation: isEditMode ? 'update' : 'create',
              path: employeeDocRef.path,
              requestResourceData: employeeData,
            });
            errorEmitter.emit('permission-error', contextualError);
            throw contextualError;
          });
        
        toast({
          title: `Success!`,
          description: `Employee profile ${isEditMode ? 'updated' : 'created'} successfully!`,
          className: 'bg-accent text-accent-foreground border-green-500',
        });
        
        if (isEditMode) {
            router.push(`/employees/${employee.id}`);
        } else {
            form.reset({
                ...form.getValues(),
                fullName: '',
                gender: '',
                phoneNumber: '',
                employeeId: generateEmployeeId(),
                department: '',
                hostelRoomNumber: '',
                maritalStatus: 'single',
                spouseName: '',
                numberOfChildren: 0,
                govtIdType: '',
                govtIdNumber: '',
                photo: undefined,
                govtIdPhoto: undefined,
                dob: undefined,
                joiningDate: undefined,
            });
            setPhotoPreview(null);
        }

      } catch (error: any) {
        toast({
          variant: 'destructive',
          title: 'Submission Error',
          description: error.message || `An unexpected error occurred. Could not ${isEditMode ? 'update' : 'save'} employee.`,
        });
      }
    });
  };
  
  const photoRef = form.register('photo');
  const govtIdPhotoRef = form.register('govtIdPhoto');


  return (
    <div className="max-w-5xl mx-auto">
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader>
              <CardTitle>Personal Details</CardTitle>
              <CardDescription>Basic information about the employee.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center gap-6">
                <Avatar className="w-24 h-24">
                  <AvatarImage src={photoPreview ?? undefined} alt="Employee Photo" />
                  <AvatarFallback><User className="w-10 h-10" /></AvatarFallback>
                </Avatar>
                <FormField
                  control={form.control}
                  name="photo"
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormLabel>Employee Photo</FormLabel>
                      <FormControl>
                        <div className="relative">
                            <Button type="button" variant="outline" className="w-full justify-start text-left font-normal">
                                <Upload className="mr-2 h-4 w-4" />
                                {field.value?.[0]?.name || 'Upload a file'}
                            </Button>
                            <Input 
                                type="file" 
                                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                accept="image/*"
                                {...photoRef}
                                onChange={(e) => {
                                    field.onChange(e.target.files);
                                    if (e.target.files && e.target.files[0]) {
                                        setPhotoPreview(URL.createObjectURL(e.target.files[0]));
                                    } else {
                                        setPhotoPreview(employee?.photo || null);
                                    }
                                }}
                            />
                        </div>
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="fullName" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name (as per Govt ID) <RequiredIndicator /></FormLabel>
                      <FormControl><Input placeholder="John Doe" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={form.control} name="dob" render={({ field }) => (
                    <FormItem className="flex flex-col">
                      <FormLabel>Date of Birth <RequiredIndicator /></FormLabel>
                      <Popover>
                        <PopoverTrigger asChild>
                          <FormControl>
                            <Button variant={'outline'} className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}>
                              {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                              <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                            </Button>
                          </FormControl>
                        </PopoverTrigger>
                        <PopoverContent className="w-auto p-0" align="start">
                          <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date() || date < new Date('1900-01-01')} initialFocus />
                        </PopoverContent>
                      </Popover>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={form.control} name="gender" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Gender <RequiredIndicator /></FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select gender" /></SelectTrigger></FormControl>
                        <SelectContent>
                          <SelectItem value="male">Male</SelectItem>
                          <SelectItem value="female">Female</SelectItem>
                          <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField control={form.control} name="phoneNumber" render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number <RequiredIndicator /></FormLabel>
                      <FormControl><Input placeholder="+1 123 456 7890" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Professional Information</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
               <FormField control={form.control} name="employeeId" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Employee ID <RequiredIndicator /></FormLabel>
                    <FormControl><Input placeholder="EMP123" {...field} disabled /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="department" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department <RequiredIndicator /></FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl><SelectTrigger><SelectValue placeholder="Select department" /></SelectTrigger></FormControl>
                      <SelectContent>
                        {departments?.map((dept) => (
                          <SelectItem key={dept.id} value={dept.name} className="capitalize">
                            {dept.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="joiningDate" render={({ field }) => (
                  <FormItem className="flex flex-col">
                    <FormLabel>Joining Date <RequiredIndicator /></FormLabel>
                    <Popover>
                      <PopoverTrigger asChild>
                        <FormControl>
                          <Button variant={'outline'} className={cn('w-full pl-3 text-left font-normal', !field.value && 'text-muted-foreground')}>
                            {field.value ? format(field.value, 'PPP') : <span>Pick a date</span>}
                            <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                          </Button>
                        </FormControl>
                      </PopoverTrigger>
                      <PopoverContent className="w-auto p-0" align="start">
                        <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date > new Date()} initialFocus />
                      </PopoverContent>
                    </Popover>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField control={form.control} name="hostelRoomNumber" render={({ field }) => (
                  <FormItem>
                    <FormLabel>Hostel Room Number (Optional)</FormLabel>
                    <FormControl><Input placeholder="B-201" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>
          
          <Card>
            <CardHeader>
              <CardTitle>Family Information</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
                <FormField control={form.control} name="maritalStatus" render={({ field }) => (
                    <FormItem className="space-y-3">
                        <FormLabel>Marital Status <RequiredIndicator /></FormLabel>
                        <FormControl>
                        <RadioGroup onValueChange={field.onChange} value={field.value} className="flex items-center gap-x-8">
                            <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl><RadioGroupItem value="single" /></FormControl>
                                <FormLabel className="font-normal">Single</FormLabel>
                            </FormItem>
                            <FormItem className="flex items-center space-x-3 space-y-0">
                                <FormControl><RadioGroupItem value="married" /></FormControl>
                                <FormLabel className="font-normal">Married</FormLabel>
                            </FormItem>
                        </RadioGroup>
                        </FormControl>
                        <FormMessage />
                    </FormItem>
                )} />

              {maritalStatus === 'married' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-in fade-in duration-300">
                  <FormField control={form.control} name="spouseName" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Spouse Name <RequiredIndicator /></FormLabel>
                        <FormControl><Input placeholder="Jane Doe" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField control={form.control} name="numberOfChildren" render={({ field }) => (
                      <FormItem>
                        <FormLabel>Number of Children <RequiredIndicator /></FormLabel>
                        <FormControl><Input type="number" min="0" placeholder="2" {...field} onChange={event => field.onChange(+event.target.value)} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
                <CardTitle>Identity Verification</CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <FormField control={form.control} name="govtIdType" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Government ID Type <RequiredIndicator /></FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select ID type" /></SelectTrigger></FormControl>
                        <SelectContent>
                            <SelectItem value="passport">Passport</SelectItem>
                            <SelectItem value="drivers-license">Driver's License</SelectItem>
                            <SelectItem value="national-id">National ID Card</SelectItem>
                            <SelectItem value="other">Other</SelectItem>
                        </SelectContent>
                        </Select>
                        <FormMessage />
                    </FormItem>
                )}
                />
                <FormField control={form.control} name="govtIdNumber" render={({ field }) => (
                    <FormItem>
                        <FormLabel>Government ID Number <RequiredIndicator /></FormLabel>
                        <FormControl><Input placeholder="ABC12345" {...field} /></FormControl>
                        <FormMessage />
                    </FormItem>
                )}
                />
                <FormField control={form.control} name="govtIdPhoto" render={({ field }) => {
                    return (
                        <FormItem className="md:col-span-2">
                            <FormLabel>Photo of ID</FormLabel>
                             <FormControl>
                                <div className="relative">
                                    <Button type="button" variant="outline" className="w-full justify-start text-left font-normal">
                                        <Upload className="mr-2 h-4 w-4" />
                                        {field.value?.[0]?.name || 'Upload a file'}
                                    </Button>
                                    <Input 
                                        type="file" 
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                        accept="image/*"
                                        {...govtIdPhotoRef}
                                        onChange={(e) => field.onChange(e.target.files)}
                                    />
                                </div>
                            </FormControl>
                            <FormMessage />
                        </FormItem>
                    )
                }}
                />
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => isEditMode ? router.back() : form.reset()} disabled={isPending}>
              Cancel
            </Button>
            <Button type="submit" disabled={isPending} className="bg-accent hover:bg-accent/90">
              {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditMode ? 'Save Changes' : 'Create Employee'}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  );
}
