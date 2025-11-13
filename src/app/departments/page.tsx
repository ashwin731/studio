'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { collection, addDoc } from 'firebase/firestore';
import { Loader2, Plus } from 'lucide-react';
import { useCollection, WithId } from '@/firebase/firestore/use-collection';
import { useFirestore, useMemoFirebase } from '@/firebase';

import Header from '@/components/layout/header';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

const departmentSchema = z.object({
  name: z.string().min(2, { message: 'Department name must be at least 2 characters.' }),
});

type DepartmentFormValues = z.infer<typeof departmentSchema>;
type Department = WithId<{ name: string }>;

function DepartmentForm() {
  const [isPending, startTransition] = useTransition();
  const firestore = useFirestore();
  const { toast } = useToast();

  const form = useForm<DepartmentFormValues>({
    resolver: zodResolver(departmentSchema),
    defaultValues: { name: '' },
  });

  const onSubmit = (data: DepartmentFormValues) => {
    startTransition(async () => {
      try {
        const departmentsCollection = collection(firestore, 'departments');
        await addDoc(departmentsCollection, data);
        toast({
          title: 'Success!',
          description: 'Department added successfully.',
        });
        form.reset();
      } catch (error) {
        toast({
          variant: 'destructive',
          title: 'Error',
          description: 'Could not add department.',
        });
      }
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Add New Department</CardTitle>
        <CardDescription>
          Create a new department for your organization.
        </CardDescription>
      </CardHeader>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <CardContent>
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department Name</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g., Human Resources" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
          <CardFooter>
            <Button type="submit" disabled={isPending}>
              {isPending ? (
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
              ) : (
                <Plus className="mr-2 h-4 w-4" />
              )}
              Add Department
            </Button>
          </CardFooter>
        </form>
      </Form>
    </Card>
  );
}

function DepartmentList({
  departments,
  isLoading,
}: {
  departments: Department[] | null;
  isLoading: boolean;
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Department List</CardTitle>
        <CardDescription>
          A list of all departments in your company.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Department Name</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <>
                <TableRow>
                  <TableCell><Skeleton className="h-6 w-1/2" /></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><Skeleton className="h-6 w-1/3" /></TableCell>
                </TableRow>
              </>
            )}
            {!isLoading && departments?.length === 0 && (
              <TableRow>
                <TableCell>No departments found.</TableCell>
              </TableRow>
            )}
            {departments?.map((dept) => (
              <TableRow key={dept.id}>
                <TableCell className="font-medium capitalize">{dept.name}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default function DepartmentsPage() {
  const firestore = useFirestore();
  const departmentsQuery = useMemoFirebase(
    () => (firestore ? collection(firestore, 'departments') : null),
    [firestore]
  );
  const { data: departments, isLoading } = useCollection<{ name: string }>(departmentsQuery);

  return (
    <div className="flex flex-col h-full bg-background">
      <Header title="Departments" />
      <main className="flex-1 p-4 md:p-8">
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <DepartmentList departments={departments} isLoading={isLoading} />
          </div>
          <div>
            <DepartmentForm />
          </div>
        </div>
      </main>
    </div>
  );
}
