'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { useRouter } from 'next/navigation';
import { collection, Timestamp } from 'firebase/firestore';
import { format } from 'date-fns';
import { PlusCircle, Users, MoreHorizontal, Search } from 'lucide-react';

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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import Header from '@/components/layout/header';
import { Input } from '@/components/ui/input';

type Employee = WithId<EmployeeFormValues>;
type Department = WithId<{ name: string }>;

function EmployeeRow({ employee }: { employee: Employee }) {
  const router = useRouter();
  const fallbackText = employee.fullName
    .split(' ')
    .map((n) => n[0])
    .join('');

  const joiningDate =
    employee.joiningDate instanceof Timestamp
      ? employee.joiningDate.toDate()
      : new Date(employee.joiningDate);

  const handleDoubleClick = () => {
    router.push(`/employees/${employee.id}`);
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
      <TableCell>{employee.hostelRoomNumber || '-'}</TableCell>
      <TableCell>{joiningDate ? format(joiningDate, 'PP') : '-'}</TableCell>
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
            <DropdownMenuItem onSelect={() => router.push(`/employees/${employee.id}/edit`)}>Edit</DropdownMenuItem>
            <DropdownMenuItem onSelect={() => router.push(`/employees/${employee.id}`)}>Delete</DropdownMenuItem>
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
          <TableHead>Employee ID</TableHead>
          <TableHead>Department</TableHead>
          <TableHead>Hostel Room No.</TableHead>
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
  );
}

export default function EmployeesPage() {
  const firestore = useFirestore();
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('all');

  const employeesQuery = useMemoFirebase(
    () => collection(firestore, 'employees'),
    [firestore]
  );
  
  const departmentsQuery = useMemoFirebase(
    () => collection(firestore, 'departments'),
    [firestore]
  );

  const { data: employees, isLoading: isLoadingEmployees } =
    useCollection<EmployeeFormValues>(employeesQuery);
  
  const { data: departments, isLoading: isLoadingDepartments } =
    useCollection<Department>(departmentsQuery);

  const filteredEmployees = useMemo(() => {
    if (!employees) return [];
    
    return employees.filter((employee) => {
        const lowercasedTerm = searchTerm.toLowerCase();
        const matchesSearch =
            employee.fullName.toLowerCase().includes(lowercasedTerm) ||
            employee.employeeId.toLowerCase().includes(lowercasedTerm);
        
        const matchesDepartment = 
            departmentFilter === 'all' || employee.department === departmentFilter;

        return matchesSearch && matchesDepartment;
    });
  }, [employees, searchTerm, departmentFilter]);
  
  const isLoading = isLoadingEmployees || isLoadingDepartments;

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

        <div className="flex gap-4 mb-6">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by employee name or ID..."
              className="pl-10"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <Select value={departmentFilter} onValueChange={setDepartmentFilter}>
            <SelectTrigger className="w-[180px]">
                <SelectValue placeholder="Filter by department" />
            </SelectTrigger>
            <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                {departments?.map(dept => (
                    <SelectItem key={dept.id} value={dept.name} className="capitalize">{dept.name}</SelectItem>
                ))}
            </SelectContent>
          </Select>
        </div>

        <Card className="shadow-md">
          <CardContent className="pt-6">
            {isLoading && <LoadingSkeleton />}
            {!isLoading &&
              filteredEmployees &&
              filteredEmployees.length > 0 && (
                <EmployeeTable employees={filteredEmployees} />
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
