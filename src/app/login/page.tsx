import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen overflow-hidden bg-[linear-gradient(135deg,#667eea_0%,#764ba2_100%)]">
      {/* Floating Shapes */}
      <div className="absolute inset-0 w-full h-full overflow-hidden z-0">
        <div 
          className="absolute w-[300px] h-[300px] top-[-100px] right-[-100px] rounded-full bg-[rgba(255,255,255,0.05)] backdrop-blur-[5px] animate-float-fast"
        />
        <div 
          className="absolute w-[200px] h-[200px] bottom-[-50px] left-[-50px] rounded-full bg-[rgba(255,255,255,0.05)] backdrop-blur-[5px] animate-float-slow"
        />
      </div>
      
      {/* Login Form is a direct child now, its own Card component will handle the glass effect */}
      <LoginForm />
    </div>
  );
}
