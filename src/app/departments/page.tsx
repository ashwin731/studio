import Header from '@/components/layout/header';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function DepartmentsPage() {
  return (
    <div className="flex flex-col h-full bg-background">
      <Header title="Departments" />
      <main className="flex-1 p-4 md:p-8">
        <Card>
          <CardHeader>
            <CardTitle>Departments</CardTitle>
            <CardDescription>
              Manage your company's departments here.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <p>Department management functionality will be implemented here.</p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
