import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import LoginForm from "@/components/auth/LoginForm";
import RegisterForm from "@/components/auth/RegisterForm";
import { BarChart2 } from "lucide-react";

export default function Auth() {
  const [activeTab, setActiveTab] = useState<string>("login");
  const { user, isLoading } = useAuth();
  const [location, navigate] = useLocation();

  // Redirect to dashboard if already logged in
  useEffect(() => {
    if (user && !isLoading) {
      navigate("/");
    }
  }, [user, isLoading, navigate]);

  // Set active tab based on location
  useEffect(() => {
    if (location === "/auth/register") {
      setActiveTab("register");
    } else {
      setActiveTab("login");
    }
  }, [location]);

  const switchTab = (tab: string) => {
    setActiveTab(tab);
    navigate(tab === "register" ? "/auth/register" : "/auth/login");
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-neutral-50 p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="w-12 h-12 rounded-full bg-primary flex items-center justify-center">
              <BarChart2 className="text-white" size={24} />
            </div>
          </div>
          <h1 className="text-2xl font-bold text-neutral-800">DataInsight</h1>
          <p className="text-neutral-500 mt-1">Data analysis tool for designers</p>
        </div>

        <Card className="rounded-xl shadow-sm">
          <CardHeader>
            <Tabs value={activeTab} onValueChange={switchTab}>
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="login">Log In</TabsTrigger>
                <TabsTrigger value="register">Register</TabsTrigger>
              </TabsList>
            </Tabs>
          </CardHeader>
          <CardContent>
            <TabsContent value="login" className={activeTab === "login" ? "block" : "hidden"}>
              <CardDescription className="text-center mb-6">
                Welcome back! Log in to your account to continue.
              </CardDescription>
              <LoginForm />
            </TabsContent>
            <TabsContent value="register" className={activeTab === "register" ? "block" : "hidden"}>
              <CardDescription className="text-center mb-6">
                Create a new account to get started with DataInsight.
              </CardDescription>
              <RegisterForm />
            </TabsContent>
          </CardContent>
          <CardFooter className="border-t border-neutral-200 pt-6 text-center text-sm text-neutral-500">
            By using DataInsight, you agree to our Terms of Service and Privacy Policy.
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
