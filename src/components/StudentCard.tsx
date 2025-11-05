import { User } from "lucide-react";

interface StudentCardProps {
  name: string;
  school: string;
  admissionNo: string;
  stream: string;
  sex: string;
  age?: string;
  totalScore: number;
  photo?: string;
}

const StudentCard = ({ 
  name, 
  school, 
  admissionNo, 
  stream, 
  sex, 
  age, 
  totalScore,
  photo 
}: StudentCardProps) => {
  return (
    <div className="bg-student-card text-student-card-foreground rounded-2xl p-8 shadow-2xl">
      <div className="flex flex-col items-center mb-6">
        <div className="w-32 h-32 rounded-full bg-gradient-to-br from-blue-200 to-purple-200 flex items-center justify-center mb-4 ring-4 ring-blue-300/50">
          {photo ? (
            <img src={photo} alt={name} className="w-full h-full rounded-full object-cover" />
          ) : (
            <User className="w-16 h-16 text-primary" />
          )}
        </div>
        
        <h2 className="text-2xl font-bold text-center mb-1">{name}</h2>
        <p className="text-sm text-student-card-foreground/80 text-center">{school}</p>
      </div>
      
      <div className="space-y-3 mb-6">
        <div className="flex justify-between items-center">
          <span className="text-sm text-student-card-foreground/70">Admission No:</span>
          <span className="font-semibold">{admissionNo}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-student-card-foreground/70">Stream:</span>
          <span className="font-semibold">{stream}</span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-sm text-student-card-foreground/70">Sex:</span>
          <span className="font-semibold">{sex}</span>
        </div>
        {age && (
          <div className="flex justify-between items-center">
            <span className="text-sm text-student-card-foreground/70">Age:</span>
            <span className="font-semibold">{age}</span>
          </div>
        )}
      </div>
      
      <div className="bg-score-highlight text-score-highlight-foreground rounded-xl p-6 text-center shadow-lg">
        <p className="text-sm font-semibold mb-2 uppercase tracking-wide">Total Score</p>
        <p className="text-5xl font-bold">{totalScore.toFixed(2)}</p>
      </div>
    </div>
  );
};

export default StudentCard;
