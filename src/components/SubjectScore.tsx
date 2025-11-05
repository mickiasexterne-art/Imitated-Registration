interface SubjectScoreProps {
  subject: string;
  score: number | string;
}

const SubjectScore = ({ subject, score }: SubjectScoreProps) => {
  const isNumeric = typeof score === 'number' || !isNaN(Number(score));
  const displayValue = isNumeric ? (typeof score === 'number' ? score : Number(score)) : String(score);
  
  return (
    <div className="flex justify-between items-center p-4 bg-card hover:bg-muted/50 rounded-lg transition-colors border border-border">
      <span className="font-medium text-foreground">{subject}</span>
      <span className={`${isNumeric ? 'text-2xl font-bold text-accent bg-accent/10' : 'text-lg font-semibold text-muted-foreground bg-muted'} px-4 py-1 rounded-md`}>
        {displayValue}
      </span>
    </div>
  );
};

export default SubjectScore;
