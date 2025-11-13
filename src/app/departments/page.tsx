
'use client';

import { useState, useTransition } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';
import { zodResolver } from '@hookform/resolvers/zod';
import { collection, addDoc, doc, deleteDoc } from 'firebase/firestore';
import { Loader2, Plus, Trash2 } from 'lucide-react';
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
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from '@/components/ui/alert-dialog';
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
  const firestore = useFirestore();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDelete = async (departmentId: string) => {
    setIsDeleting(true);
    try {
      const departmentDoc = doc(firestore, 'departments', departmentId);
      await deleteDoc(departmentDoc);
      toast({
        title: 'Deleted!',
        description: 'The department has been successfully deleted.',
      });
    } catch (error) {
      toast({
        variant: 'destructive',
        title: 'Error',
        description: 'Failed to delete department.',
      });
    } finally {
      setIsDeleting(false);
    }
  };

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
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {isLoading && (
              <>
                <TableRow>
                  <TableCell><Skeleton className="h-6 w-1/2" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
                <TableRow>
                  <TableCell><Skeleton className="h-6 w-1/3" /></TableCell>
                  <TableCell><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                </TableRow>
              </>
            )}
            {!isLoading && departments?.length === 0 && (
              <TableRow>
                <TableCell colSpan={2}>No departments found.</TableCell>
              </TableRow>
            )}
            {departments?.map((dept) => (
              <TableRow key={dept.id}>
                <TableCell className="font-medium capitalize">{dept.name}</TableCell>
                <TableCell className="text-right">
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="ghost" size="icon" disabled={isDeleting}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. This will permanently delete the <strong>{dept.name}</strong> department.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(dept.id)} className="bg-destructive hover:bg-destructive/90">
                          Delete
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </TableCell>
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
