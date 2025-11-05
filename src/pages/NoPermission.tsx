import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const NoPermission = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
      <Header />
      <main className="flex-1 px-4 py-8">
        <div className="container mx-auto max-w-4xl flex items-center justify-center min-h-[60vh]">
          <Card className="w-full max-w-md">
            <CardHeader className="text-center">
              <CardTitle className="text-4xl mb-2">🚫</CardTitle>
              <CardTitle>Access Denied</CardTitle>
              <CardDescription>
                You don't have permission to access this page.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="bg-muted p-3 rounded-md text-sm">
                <p className="font-semibold mb-2">Access Details</p>
                <p className="text-sm">This area is restricted. If you believe you should have access, contact the site administrator.</p>
              </div>
              <p className="text-sm text-muted-foreground text-center">
                Only authorized users can access this section. Authorized users must have:
              </p>
              <ul className="text-sm text-muted-foreground list-disc list-inside space-y-1">
                <li>Username: <code className="bg-background px-1 rounded">7975035</code></li>
                <li>OR First Name: <code className="bg-background px-1 rounded">Mickias</code> (case-insensitive)</li>
                <li>OR Email containing: <code className="bg-background px-1 rounded">7975035</code> or <code className="bg-background px-1 rounded">mickias</code></li>
              </ul>
              <div className="flex flex-col gap-2">
                <Button onClick={() => navigate("/")} className="w-full">
                  Return to Home
                </Button>
                <Button 
                  onClick={() => navigate("/enter-scores")} 
                  variant="outline" 
                  className="w-full"
                >
                  Go to Enter Scores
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

export default NoPermission;

