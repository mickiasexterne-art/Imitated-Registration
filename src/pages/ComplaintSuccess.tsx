import { CheckCircle2 } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const ComplaintSuccess = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="container mx-auto max-w-md">
          <Card className="text-center">
            <CardHeader>
              <div className="mb-4 flex justify-center">
                <CheckCircle2 className="w-20 h-20 text-green-500" />
              </div>
              <CardTitle className="text-3xl font-bold mb-2">
                Complaint Submitted Successfully!
              </CardTitle>
              <CardDescription className="text-base">
                Thank you for reporting the issue. We'll review your complaint and get back to you as soon as possible.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted rounded-lg p-4 text-sm text-muted-foreground">
                <p className="mb-2">What happens next?</p>
                <ul className="text-left space-y-1 list-disc list-inside">
                  <li>Your complaint has been received</li>
                  <li>Our team will review it within 1-2 business days</li>
                  <li>You'll be notified once we've processed your request</li>
                </ul>
              </div>
              <div className="flex flex-col gap-2 pt-2">
                <Button 
                  onClick={() => navigate("/possible-errors")} 
                  className="w-full"
                >
                  Submit Another Complaint
                </Button>
                <Button 
                  onClick={() => navigate("/")} 
                  variant="outline" 
                  className="w-full"
                >
                  Return to Home
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default ComplaintSuccess;

