import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthFormSplitScreen } from '../components/ui/login';
import { useAuth } from '../context/AuthContext';
import { toast } from 'sonner';

export default function Register() {
  const { registerWithEmail, login } = useAuth();
  const navigate = useNavigate();

  const handleRegister = async (data: any) => {
    try {
      await registerWithEmail(data.email, data.password);
      toast.success('Account created successfully!');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message || 'Failed to create account');
      throw error;
    }
  };

  const handleGoogleLogin = async () => {
    try {
      await login();
      toast.success('Successfully signed in with Google!');
      navigate('/');
    } catch (error: any) {
      toast.error(error.message || 'Failed to sign in with Google');
      throw error;
    }
  };

  return (
    <AuthFormSplitScreen
      logo={
        <h1 className="text-xl font-bold text-primary tracking-wider">LMS Platform</h1>
      }
      title="Create an Account"
      description="Sign up by entering the information below"
      imageSrc="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80"
      imageAlt="A group of students studying together"
      onSubmit={handleRegister}
      onGoogleSignIn={handleGoogleLogin}
      forgotPasswordHref="#"
      createAccountHref="/login"
      isSignUp={true}
    />
  );
}
