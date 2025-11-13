
'use client';

import { useState, useMemo } from 'react';
import { useRouter } from 'next/navigation';
import { collection, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { Search, UserX } from 'lucide-react';

import { useCollection, WithId } from '@/firebase/firestore/use-collection';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { EmployeeFormValues } from '@/lib/schemas';

import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/layout/header';
import { Input } from '@/components/ui/input';

type TerminatedEmployee = WithId<EmployeeFormValues & {
  terminationDate: Timestamp;
  terminationReason: string;
}>;

function TerminatedEmployeeRow({ employee }: { employee: TerminatedEmployee }) {
  const router = useRouter();
  const fallbackText = employee.fullName
    .split(' ')
    .map((n) => n[0])
    .join('');

  const terminationDate =
    employee.terminationDate instanceof Timestamp
      ? employee.terminationDate.toDate()
      : new Date(employee.terminationDate);
      
  const handleDoubleClick = () => {
    router.push(`/terminated/${employee.id}`);
  };

  return (
    <TableRow onDoubleClick={handleDoubleClick} className="cursor-pointer">
      <TableCell>
        <div className="flex items-center gap-4">
          <Avatar>
            <AvatarImage src={employee.photo} alt={employee.fullName} />
            <AvatarFallback>{fallbackText}</AvatarFallback>
          </Avatar>
          <div className="font-medium">{employee.fullName}</div>
        </div>
      </TableCell>
       <TableCell>{employee.employeeId}</TableCell>
      <TableCell>
        <Badge variant="outline" className="capitalize">
          {employee.department}
        </Badge>
      </TableCell>
      <TableCell>{terminationDate ? format(terminationDate, 'PP') : '-'}</TableCell>
      <TableCell>{employee.terminationReason}</TableCell>
    </TableRow>
  );
}

function TerminatedEmployeeTable({ employees }: { employees: TerminatedEmployee[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Employee</TableHead>
          <TableHead>Employee ID</TableHead>
          <TableHead>Department</TableHead>
          <TableHead>Termination Date</TableHead>
          <TableHead>Reason</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {employees.map((employee) => (
          <TerminatedEmployeeRow key={employee.id} employee={employee} />
        ))}
      </TableBody>
    </Table>
  );
}

function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed rounded-lg bg-muted/50">
      <UserX className="w-16 h-16 text-muted-foreground" />
      <p className="mt-4 text-lg font-semibold">No terminated employees found</p>
      <p className="text-muted-foreground">
        The list of terminated employees will appear here.
      </p>
    </div>
  );
}

function LoadingSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

export default function TerminatedEmployeesPage() {
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');

  const employeesQuery = useMemoFirebase(
    () => collection(firestore, 'terminatedEmployees'),
    [firestore]
  );

  const { data: employees, isLoading } =
    useCollection<TerminatedEmployee>(employeesQuery);

  const filteredEmployees = useMemo(() => {
    if (!employees) return [];
    const lowercasedTerm = searchTerm.toLowerCase();
    return employees.filter(
      (employee) =>
        employee.fullName.toLowerCase().includes(lowercasedTerm) ||
        (employee.employeeId && employee.employeeId.toLowerCase().includes(lowercasedTerm))
    );
  }, [employees, searchTerm]);

  return (
    <div className="flex flex-col h-full bg-background">
      <Header title="Terminated Employees" />
      <main className="flex-1 p-4 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Termination Directory</h2>
        </div>

        <div className="mb-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by employee name or ID..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>

        <Card className="shadow-md">
          <CardContent className="pt-6">
            {isLoading && <LoadingSkeleton />}
            {!isLoading &&
              filteredEmployees &&
              filteredEmployees.length > 0 && (
                <TerminatedEmployeeTable employees={filteredEmployees} />
              )}
            {!isLoading &&
              (!filteredEmployees || filteredEmployees.length === 0) && (
                <EmptyState />
              )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
