
"use client";

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/lib/types';
import { AlertCircle, Loader2, Mail, Shield, User as UserIconLucide, Users as UsersIconLucide, Rocket, LogIn, Chrome } from 'lucide-react'; // Changed Lightbulb to Rocket
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from '@/lib/utils';

const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  role: z.enum(['student', 'mentor', 'admin'], { required_error: "Please select a role." }),
});

type LoginFormValues = z.infer<typeof loginSchema>;

const roles: { value: UserRole; label: string; icon: React.ElementType }[] = [
  { value: 'student', label: 'Student', icon: UserIconLucide },
  { value: 'mentor', label: 'Mentor', icon: UsersIconLucide },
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
      role: 'student',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setError(null);
    // Omitted password for current auth system
    const success = await login(data.email, data.role as UserRole);
    setIsLoading(false);
    if (!success) {
      setError("Invalid email or role combination. Please try again.");
    }
  };

  return (
    <div className="login-container w-full max-w-md"> {/* Adjusted max-width */}
      <div className="login-card-nexus animate-fade-in-up">
        <div className="logo-container-login">
          <a href="#" className="logo" onClick={(e) => e.preventDefault()}> {/* Assuming logo doesn't navigate */}
            <div className="logo-icon-login">
              <Rocket className="w-10 h-10" /> {/* Using Rocket icon */}
            </div>
            <span className="logo-text-login">Nexus</span>
            <span className="logo-subtext-login">Launchpad</span>
          </a>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6 bg-red-500/30 border-red-500/50 text-white">
            <AlertCircle className="h-4 w-4 !text-white" />
            <AlertTitle>Login Failed</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        <form onSubmit={form.handleSubmit(onSubmit)}>
          <div className="form-group-login">
            <label htmlFor="email" className="form-label-login">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray" />
              <Input
                id="email"
                type="email"
                placeholder="your@email.com"
                {...form.register('email')}
                className={cn(
                  "form-input-login pl-12", // Added padding for icon
                  form.formState.errors.email && "border-destructive"
                )}
              />
            </div>
            {form.formState.errors.email && (
              <p className="mt-1 text-xs text-destructive">{form.formState.errors.email.message}</p>
            )}
          </div>

          {/* Role Selector (Existing button style adapted) */}
          <div className="form-group-login">
            <label className="form-label-login">Select Your Role</label>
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
                        "flex-1 text-center py-3 px-2 cursor-pointer bg-white/5 border border-white/10 rounded-lg transition-all duration-300 text-xs font-medium flex flex-col items-center gap-1.5 hover:bg-white/10",
                        field.value === roleOption.value && "bg-white text-primary border-white shadow-lg"
                      )}
                    >
                      <roleOption.icon className={cn("w-5 h-5 mb-0.5", field.value === roleOption.value ? "text-primary" : "text-gray" )} />
                      {roleOption.label}
                    </button>
                  ))}
                </div>
              )}
            />
            {form.formState.errors.role && (
              <p className="mt-1 text-xs text-destructive">{form.formState.errors.role.message}</p>
            )}
          </div>
          
          {/* Omitted password field based on current auth system */}
          {/* <a href="#" className="forgot-password">Forgot password?</a> */}


          <Button 
            type="submit" 
            className="btn btn-login-primary"
            disabled={isLoading}
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <>
                <LogIn className="h-5 w-5"/> Sign In
              </>
            )}
          </Button>

          <div className="divider-login">or continue with</div>

          <Button 
            type="button" 
            className="btn btn-login-google"
            onClick={() => alert("Google Sign-In not implemented yet.")} // Placeholder action
          >
            <Chrome className="h-5 w-5" /> Google
          </Button>
        </form>

        <div className="signup-link-login">
          Don't have an account? <a href="#" onClick={(e) => e.preventDefault()}>Sign up</a> {/* Placeholder */}
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
