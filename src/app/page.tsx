
import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="container mx-auto flex flex-col items-center justify-center min-h-[calc(100vh-200px)] py-2">
      {/* Adjust min-height based on header/footer height approx */}
      <LoginForm />
    </div>
  );
}
