import { Home, MessageSquare, Send, FileText } from "lucide-react";
import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import logo from "@/assets/imitated-logo.png";

const Header = () => {
  const [latestEdit, setLatestEdit] = useState<{ when: string; by?: string } | null>(null);

  useEffect(() => {
    const fetchLatest = async () => {
      // Try to find latest update time from students or subjects
      const [st, sb] = await Promise.all([
        supabase.from("students").select("updated_at, updated_by").order("updated_at", { ascending: false }).limit(1),
        supabase.from("subjects").select("updated_at, updated_by").order("updated_at", { ascending: false }).limit(1),
      ]);

      const candidates: { when: string; by?: string }[] = [];
      if (st.data && st.data[0]?.updated_at) candidates.push({ when: st.data[0].updated_at as unknown as string, by: (st.data[0] as any).updated_by });
      if (sb.data && sb.data[0]?.updated_at) candidates.push({ when: sb.data[0].updated_at as unknown as string, by: (sb.data[0] as any).updated_by });
      if (candidates.length === 0) return;
      candidates.sort((a, b) => new Date(b.when).getTime() - new Date(a.when).getTime());
      setLatestEdit(candidates[0]);
    };
    fetchLatest();
  }, []);

  return (
    <header className="bg-card border-b border-border sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <Link to="/" className="flex items-center gap-3">
            <img src={logo} alt="Imitated Logo" className="w-14 h-14" />
            <div className="text-xl font-bold text-primary">Imitated</div>
          </Link>
          
          <nav className="flex items-center gap-2">
            <Link 
              to="/" 
              className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-secondary transition-colors"
            >
              <Home className="w-4 h-4" />
              <span className="text-sm font-medium">Home</span>
            </Link>
            <Link 
              to="/under-development" 
              className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-secondary transition-colors"
            >
              <MessageSquare className="w-4 h-4" />
              <span className="text-sm font-medium">SMS</span>
            </Link>
            <Link 
              to="/under-development" 
              className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-secondary transition-colors"
            >
              <Send className="w-4 h-4" />
              <span className="text-sm font-medium">Telegram</span>
            </Link>
            <Link 
              to="/possible-errors" 
              className="flex items-center gap-2 px-4 py-2 rounded-md hover:bg-secondary transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span className="text-sm font-medium">Submit Complaints</span>

            </Link>
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
