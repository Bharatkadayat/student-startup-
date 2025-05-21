
"use client";

import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/context/AuthContext';
import type { UserRole } from '@/lib/types';
import { AlertCircle, Loader2, Mail, Shield, User as UserIconLucide, Users as UsersIconLucide, Rocket, LogIn, Chrome, Lock } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { cn } from '@/lib/utils';
import { useToast } from "@/hooks/use-toast"; // Added this import

// Updated schema to include password
const loginSchema = z.object({
  email: z.string().email({ message: "Invalid email address." }),
  password: z.string().min(6, { message: "Password must be at least 6 characters." }),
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
  const { toast } = useToast(); // This will now work

  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: '',
      password: '',
      role: 'student',
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    setIsLoading(true);
    setError(null);
    const success = await login(data.email, data.password, data.role as UserRole);
    setIsLoading(false);
    if (!success) {
      setError("Login failed. Please check your email, password, and role combination. Ensure your account exists in Firebase and your selected role matches the one in the database.");
    }
  };

  const handleGoogleSignIn = () => {
    setError(null); 
    toast({
        title: "Coming Soon!",
        description: "Google Sign-In will be available in a future update.",
    });
  };

  const handleSignUp = () => {
    setError(null);
    toast({
        title: "Account Creation",
        description: "Please contact an administrator to create an account. New user registration is not self-serve yet.",
    });
  };
  
  const handleForgotPassword = () => {
    setError(null);
    toast({
      title: "Forgot Password",
      description: "Password recovery is not yet implemented. Please contact support.",
    });
  };


  return (
    <div className="login-container w-full max-w-md">
      <div className="login-card-nexus animate-fade-in-up"> {/* Use class from globals.css for light translucent glass */}
        <div className="logo-container-login">
          <a href="#" className="logo" onClick={(e) => e.preventDefault()}>
            <div className="logo-icon-login">
              <Rocket className="w-10 h-10" />
            </div>
            <span className="logo-text-login">Nexus</span>
            <span className="logo-subtext-login">Launchpad</span>
          </a>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6 bg-red-900/30 border-red-700/50 text-red-300">
            <AlertCircle className="h-4 w-4 !text-red-300" />
            <AlertTitle className="text-red-200">Login Failed</AlertTitle>
            <AlertDescription className="text-red-300/90">{error}</AlertDescription>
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
                  "form-input-login pl-12",
                  form.formState.errors.email && "border-destructive focus:border-destructive focus:ring-destructive/50"
                )}
              />
            </div>
            {form.formState.errors.email && (
              <p className="mt-1 text-xs text-destructive">{form.formState.errors.email.message}</p>
            )}
          </div>

          <div className="form-group-login">
            <label htmlFor="password" className="form-label-login">Password</label>
            <div className="relative">
               <Lock className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-gray" />
              <Input
                id="password"
                type="password"
                placeholder="••••••••"
                {...form.register('password')}
                className={cn(
                  "form-input-login pl-12",
                  form.formState.errors.password && "border-destructive focus:border-destructive focus:ring-destructive/50"
                )}
              />
            </div>
            {form.formState.errors.password && (
              <p className="mt-1 text-xs text-destructive">{form.formState.errors.password.message}</p>
            )}
             <a href="#" onClick={(e) => { e.preventDefault(); handleForgotPassword(); }} className="forgot-password text-gray hover:text-primary-light">Forgot password?</a>
          </div>


          <div className="form-group-login">
            <label className="form-label-login">Select Your Role</label>
            <Controller
              control={form.control}
              name="role"
              render={({ field }) => (
                <div className="role-selector-login">
                  {roles.map((roleOption) => (
                    <button
                      type="button"
                      key={roleOption.value}
                      onClick={() => field.onChange(roleOption.value)}
                      className={cn(
                        "role-option-login",
                        field.value === roleOption.value && "active"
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
            onClick={handleGoogleSignIn}
          >
            <Chrome className="h-5 w-5" /> Google
          </Button>
        </form>

        <div className="signup-link-login">
          Don't have an account? <a href="#" onClick={(e) => { e.preventDefault(); handleSignUp(); }}>Sign up</a>
        </div>
      </div>
    </div>
  );
};

export default LoginForm;
