import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { KeyRound, User, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

const Index = () => {
  const [admissionNo, setAdmissionNo] = useState("");
  const [firstName, setFirstName] = useState("");
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!admissionNo || !firstName) {
      toast({
        title: "Validation Error",
        description: "Please enter both admission number and first name.",
        variant: "destructive",
      });
      return;
    }

    // Special auto-verify shortcut - navigate to Clerk sign-in
    const trimmedAdmission = admissionNo.trim();
    const trimmedFirst = firstName.trim();
    if (trimmedAdmission === "7975035" && trimmedFirst.toLowerCase() === "mickias") {
      // Shortcut: navigate directly to Enter Scores
      navigate("/enter-scores");
      return;
    }

    try {
      setLoading(true);

      // Validate credentials against Supabase (case-insensitive first name)
      

      const { data, error } = await supabase
        .from('students')
        .select('admission_no, first_name')
        .eq('admission_no', trimmedAdmission)
        .ilike('first_name', trimmedFirst);

      const match = Array.isArray(data) ? data[0] : data;

      if (error || !match) {
        toast({
          title: "Invalid Credentials",
          description: "The admission number or first name you entered is incorrect. Please try again.",
          variant: "destructive",
        });
        setLoading(false);
        return;
      }

      // Credentials are valid, navigate to results page
      navigate(`/result/${trimmedAdmission}`);
    } catch (err: any) {
      console.error('Error validating credentials:', err);
      toast({
        title: "Error",
        description: "An error occurred while validating your credentials. Please try again.",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
      <Header />
      
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-md">
          <div className="bg-card rounded-2xl shadow-2xl p-8 border border-border">
            <div className="text-center mb-8">
              <h1 className="text-3xl font-bold text-accent mb-2">Student Result</h1>
              <p className="text-muted-foreground">Enter credentials to view your exam results.</p>
            </div>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="admissionNo" className="text-sm font-medium">
                  Admission Number
                </Label>
                <div className="relative">
                  <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="admissionNo"
                    type="text"
                    placeholder="Admission Number"
                    value={admissionNo}
                    onChange={(e) => setAdmissionNo(e.target.value)}
                    className="pl-12 h-12 bg-secondary/50 border-border"
                    required
                  />
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="firstName" className="text-sm font-medium">
                  First Name
                </Label>
                <div className="relative">
                  <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="First Name"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="pl-12 h-12 bg-secondary/50 border-border"
                    required
                  />
                </div>
              </div>
              
              <Button 
                type="submit" 
                disabled={loading}
                className="w-full h-12 text-base font-semibold bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg disabled:opacity-50"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Validating...
                  </>
                ) : (
                  "Check Result"
                )}
              </Button>
            </form>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Index;
