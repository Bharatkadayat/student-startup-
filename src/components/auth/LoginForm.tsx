
"use client";

import { useState } from 'react';
import { useForm, Controller, FieldValues } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label'; // Although not explicitly used due to custom styling, good to have
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/lib/types';
import { AlertCircle, Loader2, Mail, Shield, User, Users, Lightbulb, LogIn } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  role: z.enum(['student', 'mentor', 'admin'], { required_error: "Please select a role." }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const roles: { value: UserRole; label: string; icon: React.ElementType }[] = [
  { value: 'student', label: 'Student', icon: User },
  { value: 'mentor', label: 'Mentor', icon: Users },
  { value: 'admin', label: 'Admin', icon: Shield },
];

const LoginForm = () => {
  const { login } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      role: 'student', // Default to student
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setError(null);
    const success = await login(data.email, data.role as UserRole);
    setIsLoading(false);
    if (!success) {
      setError("Invalid email or role combination. Please try again.");
    }
  };

  return (
    <div className="w-[420px] bg-[rgba(255,255,255,0.1)] backdrop-blur-xl border border-[rgba(255,255,255,0.15)] rounded-2xl shadow-2xl overflow-hidden p-10 text-white animate-fade-in-up z-10">
      <div className="text-center mb-10">
        <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center mx-auto mb-4 shadow-lg">
          <Lightbulb className="w-8 h-8 text-[#6366F1]" />
        </div>
        <h1 className="text-3xl font-semibold mb-2">Nexus Incubate</h1>
        <p className="text-sm opacity-80 font-light">Bringing student ideas to life</p>
      </div>

      {error && (
        <Alert variant="destructive" className="mb-6 bg-red-500/30 border-red-500/50 text-white">
          <AlertCircle className="h-4 w-4 !text-white" />
          <AlertTitle>Login Failed</AlertTitle>
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="relative">
          <label htmlFor="email" className="block mb-2 text-sm font-medium">Email Address</label>
          <Mail className="absolute left-3.5 top-[47px] transform -translate-y-1/2 h-5 w-5 text-gray-300" />
          <Input
            id="email"
            type="email"
            placeholder="you@example.com"
            {...form.register('email')}
            className={cn(
              "w-full pl-11 pr-4 py-3.5 bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] rounded-xl text-sm text-white placeholder-gray-300/70 focus:outline-none focus:border-white focus:bg-[rgba(255,255,255,0.2)] transition-all duration-300",
              form.formState.errors.email && "border-red-400"
            )}
          />
          {form.formState.errors.email && (
            <p className="mt-1 text-xs text-red-300">{form.formState.errors.email.message}</p>
          )}
        </div>
        
        <div>
          <label className="block mb-3 text-sm font-medium">Select Your Role</label>
          <Controller
            control={form.control}
            name="role"
            render={({ field }) => (
              <div className="flex gap-2.5">
                {roles.map((roleOption) => (
                  <button
                    type="button"
                    key={roleOption.value}
                    onClick={() => field.onChange(roleOption.value)}
                    className={cn(
                      "flex-1 text-center p-3 cursor-pointer bg-[rgba(255,255,255,0.1)] border border-[rgba(255,255,255,0.2)] rounded-lg transition-all duration-300 text-xs font-medium flex flex-col items-center gap-1.5 hover:bg-[rgba(255,255,255,0.2)]",
                      field.value === roleOption.value && "bg-white text-[#6366F1] border-white shadow-lg"
                    )}
                  >
                    <roleOption.icon className={cn("w-5 h-5 mb-0.5", field.value === roleOption.value ? "text-[#6366F1]" : "text-gray-300" )} />
                    {roleOption.label}
                  </button>
                ))}
              </div>
            )}
          />
           {form.formState.errors.role && (
            <p className="mt-1 text-xs text-red-300">{form.formState.errors.role.message}</p>
          )}
        </div>

        <Button 
          type="submit" 
          className="w-full p-4 bg-white text-[#6366F1] border-none rounded-xl text-base font-semibold cursor-pointer transition-all duration-300 mt-2.5 shadow-md hover:translate-y-[-2px] hover:shadow-xl flex items-center justify-center gap-2 group"
          disabled={isLoading}
        >
          {isLoading ? (
            <Loader2 className="h-5 w-5 animate-spin text-[#6366F1]" />
          ) : (
            <>
              <LogIn className="h-5 w-5 text-[#6366F1] group-hover:scale-110 transition-transform"/> Login
            </>
          )}
        </Button>
      </form>

      <div className="text-center mt-8 text-xs font-light">
        <p className="opacity-80">Don't have an account? <a href="#" onClick={(e) => e.preventDefault()} className="text-white font-medium hover:underline">Contact admin</a></p>
      </div>
    </div>
  );
};

export default LoginForm;
