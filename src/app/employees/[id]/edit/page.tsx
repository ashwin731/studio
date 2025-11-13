'use client';

import { useParams } from 'next/navigation';
import { doc } from 'firebase/firestore';

import EmployeeForm from '@/components/employee-form';
import Header from '@/components/layout/header';
import { useDoc } from '@/firebase/firestore/use-doc';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { EmployeeFormValues } from '@/lib/schemas';
import { Skeleton } from '@/components/ui/skeleton';

function FormSkeleton() {
    return (
      <div className="space-y-8 max-w-5xl mx-auto">
        <div className="space-y-6">
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-24 w-full" />
        </div>
         <div className="space-y-6">
            <Skeleton className="h-10 w-1/3" />
            <Skeleton className="h-40 w-full" />
        </div>
      </div>
    );
  }

export default function EditEmployeePage() {
  const { id } = useParams();
  const firestore = useFirestore();
  const employeeId = Array.isArray(id) ? id[0] : id;

  const employeeDocRef = useMemoFirebase(
    () => (firestore && employeeId ? doc(firestore, 'employees', employeeId) : null),
    [firestore, employeeId]
  );
  
  const { data: employee, isLoading, error } = useDoc<EmployeeFormValues>(employeeDocRef);

  return (
    <div className="flex flex-col h-screen max-h-screen">
      <Header title="Edit Employee" />
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-8">
          {isLoading && <FormSkeleton />}
          {error && <p className="text-destructive">Error loading employee: {error.message}</p>}
          {employee && <EmployeeForm employee={employee} />}
        </div>
      </div>
    </div>
  );
}
