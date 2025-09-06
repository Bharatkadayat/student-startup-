
"use client";

import React, { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import type { User } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from "@/hooks/use-toast";
import { collection, query, getDocs, orderBy, Timestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { format, parseISO, isValid } from 'date-fns';
import { Loader2, UserCog, Shield, GraduationCap, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

const RoleBadge = ({ role }: { role: User['role'] }) => {
  const roleClasses = {
    student: 'role-student',
    mentor: 'role-mentor',
    admin: 'role-admin',
  };
  const roleIcons = {
    student: <GraduationCap className="h-3 w-3 mr-1.5" />,
    mentor: <Users className="h-3 w-3 mr-1.5" />,
    admin: <Shield className="h-3 w-3 mr-1.5" />,
  };
  return (
    <Badge className={cn(roleClasses[role], "capitalize")}>
      {roleIcons[role]}
      {role}
    </Badge>
  );
};

const AdminDashboardPage = () => {
  const { currentUser } = useAuth();
  const { toast } = useToast();
  const [users, setUsers] = useState<User[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchUsers = async () => {
      setIsLoading(true);
      try {
        const usersCollectionRef = collection(db, "users");
        const usersQuery = query(usersCollectionRef, orderBy("name"));
        const querySnapshot = await getDocs(usersQuery);
        
        const fetchedUsers = querySnapshot.docs.map(doc => {
          const data = doc.data();
          const createdAt = data.createdAt as Timestamp;
          return {
            id: doc.id,
            ...data,
            createdAt: createdAt ? createdAt.toDate() : null,
          } as User;
        });

        setUsers(fetchedUsers);
      } catch (error: any) {
        console.error("Error fetching users: ", error);
        toast({
          title: "Error Fetching Users",
          description: error.message || "Could not load user data.",
          variant: "destructive",
        });
      } finally {
        setIsLoading(false);
      }
    };

    fetchUsers();
  }, [toast]);

  if (!currentUser) {
    return <div className="text-center p-8">Redirecting...</div>;
  }

  return (
    <div className="p-4 md:p-8">
      <header className="mb-8">
        <h1 className="text-4xl font-bold text-light flex items-center gap-3">
          <UserCog className="w-10 h-10 text-primary" />
          Admin Dashboard
        </h1>
        <p className="text-gray mt-2">User management and system overview.</p>
      </header>

      <div className="admin-panel-dark">
        <h2 className="text-2xl font-semibold mb-6 text-light">User Management</h2>
        {isLoading ? (
          <div className="flex justify-center items-center py-16">
            <Loader2 className="h-12 w-12 animate-spin text-primary" />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table className="admin-data-table">
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Role</TableHead>
                  <TableHead>Date Joined</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {users.map((user, index) => (
                  <TableRow key={user.id} style={{ animationDelay: `${index * 50}ms` }} className="animate-fadeInRow opacity-0">
                    <TableCell className="font-medium text-light">{user.name}</TableCell>
                    <TableCell className="text-gray">{user.email}</TableCell>
                    <TableCell>
                      <RoleBadge role={user.role} />
                    </TableCell>
                    <TableCell className="text-gray">
                      {user.createdAt && isValid(user.createdAt) ? format(user.createdAt, "MMM dd, yyyy") : 'N/A'}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button variant="ghost" size="sm" className="action-btn-admin-primary mr-2">Edit</Button>
                      <Button variant="destructive" size="sm" className="action-btn-admin-danger">Delete</Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AdminDashboardPage;
