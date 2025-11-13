
'use client';

import Image from 'next/image';
import { format } from 'date-fns';
import {
  User,
  Cake,
  Phone,
  Briefcase,
  Calendar as CalendarIcon,
  Home,
  Heart,
  Users,
  Fingerprint,
  FileX2
} from 'lucide-react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import type { EmployeeFormValues } from '@/lib/schemas';
import type { WithId } from '@/firebase/firestore/use-collection';
import { Timestamp } from 'firebase/firestore';

type EmployeeDetailViewProps = {
  employee: WithId<EmployeeFormValues & { terminationDate?: Timestamp, terminationReason?: string }>;
};

function DetailItem({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value?: string | number | null;
}) {
  if (!value) return null;
  return (
    <div className="flex items-start gap-4">
      <Icon className="h-5 w-5 text-muted-foreground mt-1" />
      <div>
        <p className="font-medium text-foreground/90">{label}</p>
        <p className="text-muted-foreground capitalize">{value}</p>
      </div>
    </div>
  );
}

export default function EmployeeDetailView({
  employee,
}: EmployeeDetailViewProps) {
  const fallbackText = employee.fullName
    .split(' ')
    .map((n) => n[0])
    .join('');

  const dob =
    employee.dob instanceof Timestamp
      ? employee.dob.toDate()
      : new Date(employee.dob);
  const joiningDate =
    employee.joiningDate instanceof Timestamp
      ? employee.joiningDate.toDate()
      : new Date(employee.joiningDate);
  const terminationDate =
    employee.terminationDate &&
    (employee.terminationDate instanceof Timestamp
        ? employee.terminationDate.toDate()
        : new Date(employee.terminationDate));

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <Card>
        <CardHeader>
          <div className="flex items-center gap-6">
            <Avatar className="w-24 h-24 border">
              <AvatarImage src={employee.photo} alt={employee.fullName} />
              <AvatarFallback className="text-3xl">
                {fallbackText}
              </AvatarFallback>
            </Avatar>
            <div>
              <CardTitle className="text-3xl font-bold">
                {employee.fullName}
              </CardTitle>
              <CardDescription className="text-lg capitalize">
                {employee.department}
              </CardDescription>
            </div>
          </div>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-6 pt-6">
          <DetailItem
            icon={User}
            label="Gender"
            value={employee.gender}
          />
          <DetailItem
            icon={Cake}
            label="Date of Birth"
            value={format(dob, 'PPP')}
          />
          <DetailItem
            icon={Phone}
            label="Phone Number"
            value={employee.phoneNumber}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Professional Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <DetailItem
            icon={Fingerprint}
            label="Employee ID"
            value={employee.employeeId}
          />
          <DetailItem
            icon={Briefcase}
            label="Department"
            value={employee.department}
          />
          <DetailItem
            icon={CalendarIcon}
            label="Joining Date"
            value={format(joiningDate, 'PPP')}
          />
          <DetailItem
            icon={Home}
            label="Hostel Room No."
            value={employee.hostelRoomNumber}
          />
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Family Information</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
          <DetailItem
            icon={Heart}
            label="Marital Status"
            value={employee.maritalStatus}
          />
          {employee.maritalStatus === 'married' && (
            <>
              <DetailItem
                icon={User}
                label="Spouse Name"
                value={employee.spouseName}
              />
              <DetailItem
                icon={Users}
                label="Number of Children"
                value={employee.numberOfChildren}
              />
            </>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Identity Verification</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <DetailItem
              icon={Fingerprint}
              label="Govt. ID Type"
              value={employee.govtIdType}
            />
            <DetailItem
              icon={Fingerprint}
              label="Govt. ID Number"
              value={employee.govtIdNumber}
            />
          </div>
          {employee.govtIdPhoto && (
             <div>
                <p className="font-medium text-foreground/90 mb-2">Govt. ID Photo</p>
                <div className="relative w-full max-w-sm h-64 rounded-lg overflow-hidden border">
                    <Image src={employee.govtIdPhoto} alt="Government ID" layout="fill" objectFit="contain" />
                </div>
             </div>
          )}
        </CardContent>
      </Card>

      {terminationDate && (
        <Card className="border-destructive">
            <CardHeader>
                <CardTitle className="text-destructive flex items-center gap-2">
                    <FileX2 />
                    Termination Information
                </CardTitle>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                <DetailItem 
                    icon={CalendarIcon}
                    label="Termination Date"
                    value={format(terminationDate, 'PPP')}
                />
                <DetailItem
                    icon={Briefcase}
                    label="Reason for Termination"
                    value={employee.terminationReason}
                />
            </CardContent>
        </Card>
      )}
    </div>
  );
}
