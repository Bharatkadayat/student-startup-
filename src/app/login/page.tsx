
import LoginForm from '@/components/auth/LoginForm';

export default function LoginPage() {
  return (
    <div className="container mx-auto px-4 py-8 flex flex-col items-center justify-center min-h-[calc(100vh-200px)]">
      {/* Adjust min-height based on header/footer height approx */}
      <LoginForm />
    </div>
  );
}
