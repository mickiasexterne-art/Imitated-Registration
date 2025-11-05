import { Construction } from "lucide-react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const UnderDevelopment = () => {
  return (
    <div className="min-h-screen flex flex-col">
      <Header />
      <main className="flex-1 flex items-center justify-center px-4 py-16">
        <div className="text-center max-w-md">
          <div className="mb-6 flex justify-center">
            <Construction className="w-24 h-24 text-primary" />
          </div>
          <h1 className="text-3xl font-bold text-foreground mb-4">
            Under Development
          </h1>
          <p className="text-muted-foreground mb-8">
            This feature is currently under development. Please check back later.
          </p>
          <Link to="/">
            <Button className="bg-primary text-primary-foreground hover:bg-primary/90">
              Back to Home
            </Button>
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default UnderDevelopment;
