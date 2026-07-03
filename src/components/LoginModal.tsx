import { useState } from "react";
import { Mail, Lock, User, ArrowRight, ShieldCheck } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { loginSchema, signupSchema, type LoginSchemaType, type SignupSchemaType } from "@/lib/schemas";
import { login, register } from "@/api/auth";
import { useAppDispatch } from "@/store";
import { setCredentials } from "@/store/slices/authSlice";
import { useNavigate } from "react-router-dom";
import { toast } from "sonner";



interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function LoginModal({ isOpen, onClose }: LoginModalProps) {
  const [activeTab, setActiveTab] = useState<"login" | "signup">("login");
  const [isLoading, setIsLoading] = useState(false);
  const dispatch = useAppDispatch();
  const navigate = useNavigate();


  // React Hook Form for Login
  const {
    register: registerLogin,
    handleSubmit: handleLoginSubmit,
    formState: { errors: loginErrors },
    reset: resetLoginForm
  } = useForm<LoginSchemaType>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" }
  });

  // React Hook Form for Sign Up
  const {
    register: registerSignup,
    handleSubmit: handleSignupSubmit,
    formState: { errors: signupErrors },
    reset: resetSignupForm
  } = useForm<SignupSchemaType>({
    resolver: zodResolver(signupSchema),
    defaultValues: { email: "", password: "", confirmPassword: "" }
  });

  const toggleTab = (tab: "login" | "signup") => {
    setActiveTab(tab);
    resetLoginForm();
    resetSignupForm();
  };

  const handleModalClose = (open: boolean) => {
    if (!open) {
      resetLoginForm();
      resetSignupForm();
      onClose();
    }
  };

  const onLoginSubmit = async (data: LoginSchemaType) => {
    setIsLoading(true);
    try {
      const response = await login(data);

      // Dispatch setCredentials to Redux Toolkit
      dispatch(setCredentials({
        token: response.accessToken,
        user: response.user
      }));

      toast.success("Signed in successfully!");
      handleModalClose(false);

      // Navigate to protected dashboard
      navigate("/dashboard", { replace: true });
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to log in. Please check your credentials.");
    } finally {
      setIsLoading(false);
    }
  };


  const onSignUpSubmit = async (data: SignupSchemaType) => {
    setIsLoading(true);
    try {
      await register({ email: data.email, password: data.password });
      toast.success("Account registered successfully! Please sign in.");
      toggleTab("login");
    } catch (err: any) {
      console.error(err);
      toast.error(err.response?.data?.message || "Failed to sign up. Email might already exist.");
    } finally {
      setIsLoading(false);
    }
  };



  return (
    <Dialog open={isOpen} onOpenChange={handleModalClose}>
      <DialogContent className="sm:max-w-[400px] p-5.5 bg-zinc-950 border border-zinc-800 shadow-2xl rounded-xl transition-all duration-300">

        {/* Sleek top accent border */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-blue-600" />

        <DialogHeader className="space-y-1 pb-2.5 text-center">
          <div className="mx-auto w-9 h-9 bg-blue-600/10 rounded-lg flex items-center justify-center mb-1">
            <ShieldCheck className="w-4.5 h-4.5 text-blue-500" />
          </div>
          <DialogTitle className="text-lg font-bold tracking-tight text-foreground">
            {activeTab === "login" ? "Sign In" : "Register"}
          </DialogTitle>
          <DialogDescription className="text-muted-foreground text-[11px] leading-normal">
            {activeTab === "login"
              ? "Access your secure health diagnostic dashboard"
              : "Set up an account to store diagnostic reports"}
          </DialogDescription>
        </DialogHeader>

        {/* Tab Switcher */}
        <div className="grid grid-cols-2 p-0.5 bg-zinc-900 border border-zinc-800/80 rounded-lg mb-4">
          <button
            type="button"
            onClick={() => toggleTab("login")}
            className={`py-1.5 text-xs font-semibold rounded transition-all cursor-pointer ${activeTab === "login"
              ? "bg-zinc-800 text-zinc-100 shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
              }`}
          >
            Login
          </button>
          <button
            type="button"
            onClick={() => toggleTab("signup")}
            className={`py-1.5 text-xs font-semibold rounded transition-all cursor-pointer ${activeTab === "signup"
              ? "bg-zinc-800 text-zinc-100 shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
              }`}
          >
            Sign Up
          </button>
        </div>

        {/* Forms Content */}
        {activeTab === "login" ? (
          <form onSubmit={handleLoginSubmit(onLoginSubmit)} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="email" className="text-[11px] text-muted-foreground font-semibold">
                Email
              </Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/80" />
                <Input
                  id="email"
                  type="text"
                  placeholder="Enter your email"
                  disabled={isLoading}
                  {...registerLogin("email")}
                  className="pl-8.5 h-9 bg-zinc-900 border-zinc-800 text-xs placeholder:text-zinc-600 focus-visible:border-blue-500/50 hover:border-zinc-700 transition-colors"
                />
              </div>
              {loginErrors.email && (
                <p className="text-[10px] text-rose-500 font-medium mt-0.5">{loginErrors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <Label htmlFor="password-login" className="text-[11px] text-muted-foreground font-semibold">
                  Password
                </Label>
                <a
                  href="#"
                  onClick={(e: React.MouseEvent<HTMLAnchorElement>) => e.preventDefault()}
                  className="text-[11px] text-blue-500 hover:text-blue-600 transition-colors"
                >
                  Forgot Password?
                </a>
              </div>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/80" />
                <Input
                  id="password-login"
                  type="password"
                  placeholder="Enter your password"
                  disabled={isLoading}
                  {...registerLogin("password")}
                  className="pl-8.5 h-9 bg-zinc-900 border-zinc-800 text-xs placeholder:text-zinc-600 focus-visible:border-blue-500/50 hover:border-zinc-700 transition-colors"
                />
              </div>
              {loginErrors.password && (
                <p className="text-[10px] text-rose-500 font-medium mt-0.5">{loginErrors.password.message}</p>
              )}
            </div>

            <Button
              type="submit"
              size="default"
              disabled={isLoading}
              className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-colors mt-2 cursor-pointer text-xs"
            >
              {isLoading ? "Signing In..." : "Sign In"}
              {!isLoading && <ArrowRight className="w-3.5 h-3.5 ml-1" />}
            </Button>
          </form>
        ) : (
          <form onSubmit={handleSignupSubmit(onSignUpSubmit)} className="space-y-2.5">
            <div className="space-y-1">
              <Label htmlFor="email" className="text-[11px] text-muted-foreground font-semibold">
                Email Address
              </Label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/80" />
                <Input
                  id="email"
                  type="email"
                  placeholder="name@example.com"
                  disabled={isLoading}
                  {...registerSignup("email")}
                  className="pl-8.5 h-9 bg-zinc-900 border-zinc-800 text-xs placeholder:text-zinc-600 focus-visible:border-blue-500/50 hover:border-zinc-700 transition-colors"
                />
              </div>
              {signupErrors.email && (
                <p className="text-[10px] text-rose-500 font-medium mt-0.5">{signupErrors.email.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="password-signup" className="text-[11px] text-muted-foreground font-semibold">
                Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/80" />
                <Input
                  id="password-signup"
                  type="password"
                  placeholder="Create password"
                  disabled={isLoading}
                  {...registerSignup("password")}
                  className="pl-8.5 h-9 bg-zinc-900 border-zinc-800 text-xs placeholder:text-zinc-600 focus-visible:border-blue-500/50 hover:border-zinc-700 transition-colors"
                />
              </div>
              {signupErrors.password && (
                <p className="text-[10px] text-rose-500 font-medium mt-0.5">{signupErrors.password.message}</p>
              )}
            </div>

            <div className="space-y-1">
              <Label htmlFor="confirm-password" className="text-[11px] text-muted-foreground font-semibold">
                Confirm Password
              </Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground/80" />
                <Input
                  id="confirm-password"
                  type="password"
                  placeholder="Repeat password"
                  disabled={isLoading}
                  {...registerSignup("confirmPassword")}
                  className="pl-8.5 h-9 bg-zinc-900 border-zinc-800 text-xs placeholder:text-zinc-600 focus-visible:border-blue-500/50 hover:border-zinc-700 transition-colors"
                />
              </div>
              {signupErrors.confirmPassword && (
                <p className="text-[10px] text-rose-500 font-medium mt-0.5">{signupErrors.confirmPassword.message}</p>
              )}
            </div>

            <Button
              type="submit"
              size="default"
              disabled={isLoading}
              className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-lg shadow-sm transition-colors mt-2 cursor-pointer text-xs"
            >
              {isLoading ? "Registering..." : "Sign Up"}
              {!isLoading && <ArrowRight className="w-3.5 h-3.5 ml-1" />}
            </Button>
          </form>
        )}

        {/* Separator */}
        <div className="relative my-3 flex items-center justify-center">
          <Separator className="bg-zinc-800 absolute left-0 right-0" />
          <span className="relative z-10 px-2.5 bg-zinc-950 text-[10px] text-zinc-500 font-semibold uppercase tracking-wider">
            Or continue with
          </span>
        </div>

        {/* Google SSO */}
        <Button
          variant="outline"
          type="button"
          size="default"
          className="w-full h-9 border-zinc-800 hover:bg-zinc-900 font-medium rounded-lg transition-colors cursor-pointer flex items-center justify-center gap-1.5 text-xs"
          onClick={() => {
            window.location.href = `${import.meta.env.VITE_API_URL}/auth/google`;
          }}
        >
          <svg className="w-3.5 h-3.5 mr-0.5" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335" />
          </svg>
          Sign in with Google
        </Button>

        {/* Toggle Form Footer */}
        <div className="mt-3.5 text-center text-xs text-muted-foreground">
          {activeTab === "login" ? (
            <p className="text-[11px]">
              Don't have an account?{" "}
              <button
                type="button"
                onClick={() => toggleTab("signup")}
                className="text-blue-500 hover:text-blue-600 hover:underline font-semibold cursor-pointer"
              >
                Sign up for free
              </button>
            </p>
          ) : (
            <p className="text-[11px]">
              Already have an account?{" "}
              <button
                type="button"
                onClick={() => toggleTab("login")}
                className="text-blue-500 hover:text-blue-600 hover:underline font-semibold cursor-pointer"
              >
                Log in
              </button>
            </p>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
