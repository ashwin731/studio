'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import { collection, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { PlusCircle, Users, MoreHorizontal } from 'lucide-react';

import { useCollection, WithId } from '@/firebase/firestore/use-collection';
import { useFirestore, useMemoFirebase } from '@/firebase';
import { EmployeeFormValues } from '@/lib/schemas';

import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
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
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/layout/header';

type Employee = WithId<EmployeeFormValues>;

function EmployeeRow({ employee }: { employee: Employee }) {
  const fallbackText = employee.fullName
    .split(' ')
    .map((n) => n[0])
    .join('');
  
  const joiningDate = employee.joiningDate instanceof Timestamp 
    ? employee.joiningDate.toDate() 
    : employee.joiningDate;

  return (
    <TableRow>
      <TableCell>
        <div className="flex items-center gap-4">
          <Avatar>
            <AvatarImage src={employee.photo} alt={employee.fullName} />
            <AvatarFallback>{fallbackText}</AvatarFallback>
          </Avatar>
          <div className="font-medium">{employee.fullName}</div>
        </div>
      </TableCell>
      <TableCell>
        <Badge variant="outline" className="capitalize">
          {employee.department}
        </Badge>
      </TableCell>
      <TableCell>{employee.phoneNumber}</TableCell>
      <TableCell>
        {joiningDate ? format(joiningDate, 'PP') : '-'}
      </TableCell>
      <TableCell>
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button aria-haspopup="true" size="icon" variant="ghost">
              <MoreHorizontal className="h-4 w-4" />
              <span className="sr-only">Toggle menu</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>Actions</DropdownMenuLabel>
            <DropdownMenuItem>Edit</DropdownMenuItem>
            <DropdownMenuItem>Delete</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </TableCell>
    </TableRow>
  );
}

function EmployeeTable({ employees }: { employees: Employee[] }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead>Employee</TableHead>
          <TableHead>Department</TableHead>
          <TableHead>Phone</TableHead>
          <TableHead>Joining Date</TableHead>
          <TableHead>
            <span className="sr-only">Actions</span>
          </TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {employees.map((employee) => (
          <EmployeeRow key={employee.id} employee={employee} />
        ))}
      </TableBody>
    </Table>
  );
}

function EmptyState() {
    return (
        <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed rounded-lg bg-muted/50">
            <Users className="w-16 h-16 text-muted-foreground" />
            <p className="mt-4 text-lg font-semibold">No employees found</p>
            <p className="text-muted-foreground">
                The employee list will appear here. Start by adding a new employee.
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
    )
}

export default function EmployeesPage() {
  const firestore = useFirestore();
  
  const employeesQuery = useMemoFirebase(
    () => collection(firestore, 'employees'),
    [firestore]
  );
  
  const { data: employees, isLoading } = useCollection<EmployeeFormValues>(employeesQuery);

  return (
    <div className="flex flex-col h-full bg-background">
      <Header title="Employees" />
      <main className="flex-1 p-4 md:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold">Employee Directory</h2>
          <Button asChild>
            <Link href="/employees/new">
              <PlusCircle className="mr-2 h-4 w-4" />
              Add Employee
            </Link>
          </Button>
        </div>
        <Card className="shadow-md">
          <CardHeader>
            <CardTitle>Employee List</CardTitle>
            <CardDescription>
              Search, filter, and manage all employees in your organization.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {isLoading && <LoadingSkeleton />}
            {!isLoading && employees && employees.length > 0 && (
              <EmployeeTable employees={employees} />
            )}
            {!isLoading && (!employees || employees.length === 0) && (
              <EmptyState />
            )}
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
