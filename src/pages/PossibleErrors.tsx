import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";
 

const PossibleErrors = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [admissionNo, setAdmissionNo] = useState("");
  const [issue, setIssue] = useState("Name Error");
  const [details, setDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const submitComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      const { error } = await supabase.from("complaints").insert({
        admission_no: admissionNo.trim(),
        issue_type: issue,
        details,
      });
      if (error) throw error;
      
      // Reset form
      setAdmissionNo("");
      setIssue("Name Error");
      setDetails("");
      
      // Navigate to success page
      navigate("/complaint-success");
    } catch (err: any) {
      console.error("Error submitting complaint:", err);
      toast({
        title: "Submission Failed",
        description: err.message || "Could not submit complaint. Please try again.",
        variant: "destructive",
      });
    } finally {
      setSubmitting(false);
    }
  };
  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
      <Header />
      <main className="flex-1 px-4 py-8">
        <div className="container mx-auto max-w-4xl">
          <h1 className="text-3xl font-bold mb-6">Submit Complaints</h1>
          
          <Card className="mb-8">
            <CardHeader>
              <CardTitle>Submit a Complaint</CardTitle>
              <CardDescription>Report issues like wrong name, age, or scores</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={submitComplaint} className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Admission Number</label>
                  <Input value={admissionNo} onChange={(e) => setAdmissionNo(e.target.value)} required />
                </div>
                <div>
                  <label className="text-sm font-medium">Issue Type</label>
                  <select
                    className="w-full h-10 rounded-md border border-input bg-background px-3 text-sm"
                    value={issue}
                    onChange={(e) => setIssue(e.target.value)}
                  >
                    <option>Name Error</option>
                    <option>Age Error</option>
                    <option>Score Error</option>
                    <option>Subject Error</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="text-sm font-medium">Details</label>
                  <Textarea value={details} onChange={(e) => setDetails(e.target.value)} placeholder="Describe the problem clearly..." required />
                </div>
                <Button type="submit" disabled={submitting}>{submitting ? "Submitting..." : "Submit Complaint"}</Button>
              </form>
            </CardContent>
          </Card>

          
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default PossibleErrors;

