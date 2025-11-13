import EmployeeForm from '@/components/employee-form';
import Header from '@/components/layout/header';

export default function AddEmployeePage() {
  return (
    <div className="flex flex-col h-screen max-h-screen">
      <Header title="Add New Employee" />
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-8">
            <EmployeeForm />
        </div>
      </div>
    </div>
  );
}
