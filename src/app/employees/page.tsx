import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PlusCircle, Users } from 'lucide-react';
import Header from '@/components/layout/header';

export default function EmployeesPage() {
  return (
    <div className="flex flex-col h-full bg-background">
      <Header title="Employees" />
      <div className="flex-1 p-4 md:p-8">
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
            <div className="flex flex-col items-center justify-center py-20 text-center border-2 border-dashed rounded-lg bg-muted/50">
              <Users className="w-16 h-16 text-muted-foreground" />
              <p className="mt-4 text-lg font-semibold">No employees found</p>p
              <p className="text-muted-foreground">
                The employee list will appear here. Start by adding a new employee.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
