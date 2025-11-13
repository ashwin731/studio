import Link from 'next/link';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { PlusCircle } from 'lucide-react';
import Header from '@/components/layout/header';

export default function DashboardPage() {
  return (
    <div className="flex flex-col h-full bg-background">
      <Header title="Dashboard" />
      <div className="flex-1 p-4 md:p-8">
        <div className="grid gap-8">
          <Card className="max-w-4xl mx-auto shadow-md">
            <CardHeader>
              <CardTitle className="text-3xl font-headline text-primary">
                Welcome to Synergy HR
              </CardTitle>
              <CardDescription className="text-base">
                Your central hub for managing employee information.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-6 text-foreground/80">
                From here you can manage all aspects of your employee data. To
                get started, you can add a new employee to the system.
              </p>
              <Button asChild size="lg">
                <Link href="/employees/new">
                  <PlusCircle className="mr-2 h-5 w-5" />
                  Add New Employee
                </Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
