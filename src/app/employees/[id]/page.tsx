'use client';

import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import {
  doc,
  addDoc,
  collection,
  deleteDoc,
  serverTimestamp,
} from 'firebase/firestore';
import { ArrowLeft, Loader2, Calendar as CalendarIcon, XCircle, Pencil } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { format } from 'date-fns';
import { useState, useTransition } from 'react';

import { useDoc } from '@/firebase/firestore/use-doc';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { EmployeeFormValues } from '@/lib/schemas';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

import Header from '@/components/layout/header';
import EmployeeDetailView from '@/components/employee-detail-view';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Textarea } from '@/components/ui/textarea';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { Calendar } from '@/components/ui/calendar';

const terminationSchema = z.object({
  terminationDate: z.date({
    required_error: 'A termination date is required.',
  }),
  terminationReason: z
    .string()
    .min(10, { message: 'Reason must be at least 10 characters.' }),
});

type TerminationFormValues = z.infer<typeof terminationSchema>;

function LoadingSkeleton() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

function TerminateEmployeeDialog({
  employee,
  employeeId,
}: {
  employee: EmployeeFormValues;
  employeeId: string;
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, startTransition] = useTransition();
  const firestore = useFirestore();
  const router = useRouter();
  const { toast } = useToast();

  const form = useForm<TerminationFormValues>({
    resolver: zodResolver(terminationSchema),
  });

  const onSubmit = (data: TerminationFormValues) => {
    startTransition(async () => {
      try {
        const terminatedEmployeeData = {
          ...employee,
          terminationDate: data.terminationDate,
          terminationReason: data.terminationReason,
          terminatedAt: serverTimestamp(),
        };

        // 1. Add to terminatedEmployees collection
        await addDoc(
          collection(firestore, 'terminatedEmployees'),
          terminatedEmployeeData
        );

        // 2. Delete from employees collection
        await deleteDoc(doc(firestore, 'employees', employeeId));

        toast({
          title: 'Employee Terminated',
          description: `${employee.fullName} has been moved to the terminated employees list.`,
        });
        
        setIsOpen(false);
        router.push('/employees');

      } catch (error) {
        console.error('Termination failed:', error);
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not terminate the employee.',
        });
      }
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="destructive">
          <XCircle className="mr-2 h-4 w-4" />
          Terminate Employee
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Terminate Employee</DialogTitle>
          <DialogDescription>
            This action will move the employee to the terminated list. Please
            provide the termination details.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <FormField
              control={form.control}
              name="terminationDate"
              render={({ field }) => (
                <FormItem className="flex flex-col">
                  <FormLabel>Termination Date</FormLabel>
                  <Popover>
                    <PopoverTrigger asChild>
                      <FormControl>
                        <Button
                          variant={'outline'}
                          className={cn(
                            'w-full pl-3 text-left font-normal',
                            !field.value && 'text-muted-foreground'
                          )}
                        >
                          {field.value ? (
                            format(field.value, 'PPP')
                          ) : (
                            <span>Pick a date</span>
                          )}
                          <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                        </Button>
                      </FormControl>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <Calendar
                        mode="single"
                        selected={field.value}
                        onSelect={field.onChange}
                        disabled={(date) => date > new Date()}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="terminationReason"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Reason for Termination</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="e.g., Resignation, end of contract, etc."
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsOpen(false)}
                disabled={isPending}
              >
                Cancel
              </Button>
              <Button type="submit" variant="destructive" disabled={isPending}>
                {isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Confirm Termination
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}


export default function EmployeeDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const firestore = useFirestore();
  const employeeId = Array.isArray(id) ? id[0] : id;

  const employeeDocRef = useMemoFirebase(
    () =>
      firestore && employeeId ? doc(firestore, 'employees', employeeId) : null,
    [firestore, employeeId]
  );
  const {
    data: employee,
    isLoading,
    error,
  } = useDoc<EmployeeFormValues>(employeeDocRef);

  return (
    <div className="flex flex-col h-screen max-h-screen">
      <Header title="Employee Details" />
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="mb-6 flex justify-between items-center">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Directory
          </Button>
          {employee && (
            <div className="flex gap-2">
              <Button asChild variant="outline">
                <Link href={`/employees/${employeeId}/edit`}>
                  <Pencil className="mr-2 h-4 w-4" />
                  Edit
                </Link>
              </Button>
              <TerminateEmployeeDialog employee={employee} employeeId={employeeId} />
            </div>
          )}
        </div>

        {isLoading && <LoadingSkeleton />}

        {!isLoading && error && (
          <div className="text-center text-destructive">
            <p>Error loading employee data: {error.message}</p>
          </div>
        )}

        {!isLoading && !employee && !error && (
          <div className="text-center text-muted-foreground">
            <p>Employee not found.</p>
          </div>
        )}

        {employee && <EmployeeDetailView employee={employee} />}
      </main>
    </div>
  );
}
