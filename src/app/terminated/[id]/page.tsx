
'use client';

import { useParams, useRouter } from 'next/navigation';
import { doc } from 'firebase/firestore';
import { ArrowLeft } from 'lucide-react';

import { useDoc } from '@/firebase/firestore/use-doc';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { EmployeeFormValues } from '@/lib/schemas';
import type { WithId } from '@/firebase/firestore/use-collection';
import { Timestamp } from 'firebase/firestore';


import Header from '@/components/layout/header';
import EmployeeDetailView from '@/components/employee-detail-view';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';

type TerminatedEmployee = WithId<EmployeeFormValues & {
    terminationDate: Timestamp;
    terminationReason: string;
}>;


function LoadingSkeleton() {
  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      <Skeleton className="h-48 w-full" />
      <Skeleton className="h-40 w-full" />
      <Skeleton className="h-40 w-full" />
    </div>
  );
}

export default function TerminatedEmployeeDetailPage() {
  const { id } = useParams();
  const router = useRouter();
  const firestore = useFirestore();
  const employeeId = Array.isArray(id) ? id[0] : id;

  const employeeDocRef = useMemoFirebase(
    () =>
      firestore && employeeId ? doc(firestore, 'terminatedEmployees', employeeId) : null,
    [firestore, employeeId]
  );
  const {
    data: employee,
    isLoading,
    error,
  } = useDoc<TerminatedEmployee>(employeeDocRef);

  return (
    <div className="flex flex-col h-screen max-h-screen">
      <Header title="Terminated Employee Details" />
      <main className="flex-1 overflow-y-auto p-4 md:p-8">
        <div className="mb-6 flex justify-between items-center">
          <Button variant="outline" onClick={() => router.back()}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Directory
          </Button>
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
