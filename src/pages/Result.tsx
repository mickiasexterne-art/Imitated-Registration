import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { RotateCcw, FileText, Printer, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StudentCard from "@/components/StudentCard";
import SubjectScore from "@/components/SubjectScore";
import { supabase } from "@/lib/supabase";
import { useToast } from "@/hooks/use-toast";

interface StudentData {
  name: string;
  school: string;
  admissionNo: string;
  stream: string;
  sex: string;
  age?: string;
  totalScore: number;
  subjects: { subject: string; score: number | string }[];
}

const Result = () => {
  const { admissionNo } = useParams<{ admissionNo: string }>();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!admissionNo) {
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setError(null);

        // Fetch student information
        const { data: student, error: studentError } = await supabase
          .from('students')
          .select('*')
          .eq('admission_no', admissionNo)
          .single();

        // Handle 404/NOT_FOUND errors gracefully (student doesn't exist)
        if (studentError) {
          // Check if it's a "not found" error (PGRST116 or 404)
          if (studentError.code === 'PGRST116' || 
              studentError.message?.includes('NOT_FOUND') || 
              studentError.message?.includes('not found') ||
              studentError.status === 404) {
            // Student doesn't exist - this is a valid case, show "not found" message
            setStudentData(null);
            setLoading(false);
            return;
          }
          // For other errors, throw them
          throw studentError;
        }

        if (!student) {
          setStudentData(null);
          setLoading(false);
          return;
        }

        // Fetch subject scores for this student
        const { data: subjects, error: subjectsError } = await supabase
          .from('subjects')
          .select('*')
          .eq('admission_no', admissionNo)
          .order('subject');

        if (subjectsError) {
          throw subjectsError;
        }

        // Build the subject list from DB subject_names or env fallback, so we can show missing ones as "Subject Not Yet Taken"
        const subjectNames: string[] = (() => {
          const env = import.meta.env.VITE_SUBJECTS as string | undefined;
          const list = env ? env.split(/[\n,]/).map((s) => s.trim()).filter(Boolean) : [];
          return list.length > 0 ? list : [
            "English",
            "Chemistry",
            "Biology",
            "Mathematics",
            "Physics",
            "Scholastic Aptitude Test",
          ];
        })();

        // Map existing scores by subject name (stringify to support text if DB allows)
        const scoreBySubject = new Map<string, number | string>();
        for (const s of subjects || []) {
          scoreBySubject.set(String(s.subject), s.score as any);
        }

        const subjectsDisplay = subjectNames.map((name) => {
          const val = scoreBySubject.get(name);
          if (val === undefined || val === null || String(val).trim?.() === "") {
            return { subject: name, score: "Subject Not Yet Taken" };
          }
          return { subject: name, score: val as any };
        });

        // Transform the data to match the component's expected format
        const transformedData: StudentData = {
          name: student.full_name,
          school: student.school,
          admissionNo: student.admission_no,
          stream: student.stream,
          sex: student.sex,
          age: student.age?.toString() || "",
          totalScore: student.total_score,
          subjects: subjectsDisplay,
        };

        setStudentData(transformedData);
      } catch (err: any) {
        console.error('Error fetching student data:', err);
        
        // Handle specific error codes
        if (err.code === 'PGRST116' || 
            err.message?.includes('NOT_FOUND') || 
            err.message?.includes('not found') ||
            err.status === 404) {
          // Student not found - show friendly message
          setStudentData(null);
          setError(null);
        } else {
          // Other errors - show error message
          setError(err.message || 'Failed to fetch student data');
          toast({
            title: "Error",
            description: "Failed to load student results. Please try again.",
            variant: "destructive",
          });
        }
      } finally {
        setLoading(false);
      }
    };

    fetchStudentData();
  }, [admissionNo, toast]);

  const handleCheckAgain = () => {
    navigate("/");
  };

  const handlePrint = () => {
    window.print();
  };

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <Loader2 className="w-8 h-8 animate-spin mx-auto mb-4" />
            <p className="text-muted-foreground">Loading results...</p>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  if (error || !studentData) {
    return (
      <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
        <Header />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="text-center">
            <h1 className="text-3xl font-bold mb-4">Result Not Found</h1>
            <p className="text-muted-foreground mb-6">
              No results found for the provided admission number.
            </p>
            <Button onClick={handleCheckAgain}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Try Again
            </Button>
          </div>
        </main>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
      <Header />
      
      <main className="flex-1 px-4 py-12">
        <div className="container mx-auto max-w-7xl">
          <div className="grid lg:grid-cols-[400px_1fr] gap-8 mb-8">
            {/* Student Card */}
            <div>
              <StudentCard {...studentData} />
            </div>
            
            {/* Subjects Score */}
            <div className="bg-card rounded-2xl shadow-xl p-8 border border-border">
              <h2 className="text-3xl font-bold mb-8 text-accent">ESSLCE Result</h2>
              <div className="space-y-4">
                {studentData.subjects.map((subject, index) => (
                  <SubjectScore key={index} {...subject} />
                ))}
              </div>
            </div>
          </div>
          
          {/* Action Buttons */}
          <div className="flex flex-wrap gap-4 justify-center">
            <Button 
              onClick={handleCheckAgain}
              className="shadow-md"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Check Again
            </Button>
            
            <Button 
              onClick={() => navigate("/possible-errors")}
              className="shadow-md"
            >
              Submission Window Open
            </Button>
            
            <Button 
              className="shadow-md"
            >
              <FileText className="w-4 h-4 mr-2" />
              My Complaints
            </Button>
            
            <Button 
              onClick={handlePrint}
              className="bg-primary hover:bg-primary/90 shadow-md"
            >
              <Printer className="w-4 h-4 mr-2" />
              Print Certificate
            </Button>
          </div>
        </div>
      </main>
      
      <Footer />
    </div>
  );
};

export default Result;
