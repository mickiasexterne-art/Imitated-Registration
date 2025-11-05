import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import Papa from "papaparse";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";
import { Separator } from "@/components/ui/separator";
import { supabase } from "@/lib/supabase";

type SubjectRow = { id: number; name: string };

const defaultSubjects = [
  "Chemistry",
  "Biology",
  "Mathematics",
  "Physics",
  "English",
  "Scholastic Aptitude Test",
];

const resolveFallbackSubjects = (): string[] => {
  const raw = import.meta.env.VITE_SUBJECTS as string | undefined;
  if (!raw) return defaultSubjects;
  // Support comma or newline separated lists
  const items = raw
    .split(/[\n,]/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return items.length > 0 ? items : defaultSubjects;
};

const EnterScores = () => {
  // Clerk removed: no user state here
  const navigate = useNavigate();
  const { toast } = useToast();
  const [admissionNo, setAdmissionNo] = useState("");
  const [firstName, setFirstName] = useState("");
  const [fullName, setFullName] = useState("");
  const [school, setSchool] = useState("");
  const [stream, setStream] = useState("Natural Sc.");
  const [sex, setSex] = useState("M");
  const [totalScore, setTotalScore] = useState<string>("");
  const [loading, setLoading] = useState(false);
  const [subjectRows, setSubjectRows] = useState<SubjectRow[]>([]);
  const [scoresById, setScoresById] = useState<Record<number, string>>({});
  const [bulkLoading, setBulkLoading] = useState(false);
  const [errorDialogOpen, setErrorDialogOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<string[]>([]);

  // Admin password lock: default password is provided, but can be overridden
  // via VITE_ADMIN_PASSWORD environment variable.
  const ADMIN_PASSWORD = (import.meta.env.VITE_ADMIN_PASSWORD as string) ?? "Foodisgood@INNIT";
  const [adminPasswordInput, setAdminPasswordInput] = useState("");
  const [adminUnlocked, setAdminUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem("imitated_admin_unlocked") === "1";
    } catch {
      return false;
    }
  });

  // Authentication removed — EnterScores is accessible to all users, but
  // saving/importing is gated behind an admin password.

  useEffect(() => {
    const loadSubjects = async () => {
      // Try to read normalized subject_names table
      const { data, error } = await supabase
        .from("subject_names")
        .select("id, name")
        .order("name");

      if (error) {
        // Fallback to env-configured list (no IDs yet)
        const rows = resolveFallbackSubjects().map((name, idx) => ({ id: idx + 1, name }));
        setSubjectRows(rows);
        return;
      }

      if (!data || data.length === 0) {
        const rows = resolveFallbackSubjects().map((name, idx) => ({ id: idx + 1, name }));
        setSubjectRows(rows);
        return;
      }

      setSubjectRows(data as SubjectRow[]);
    };
    loadSubjects();
  }, []);

  const handleScoreChange = (id: number, value: string) => {
    setScoresById((prev) => ({ ...prev, [id]: value }));
  };

  const filledScores = useMemo(() =>
    Object.entries(scoresById)
      .filter(([, v]) => v !== "")
      .map(([k, v]) => ({ id: Number(k), score: Number(v) })),
  [scoresById]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminUnlocked) {
      toast({ title: "Unauthorized", description: "Enter admin password to save scores", variant: "destructive" });
      return;
    }
    const errs: string[] = [];
    if (!admissionNo) errs.push("Admission Number is required.");
    if (!firstName) errs.push("First Name is required.");
    if (totalScore && Number.isNaN(Number(totalScore))) errs.push("Total Score must be a number.");
    // Validate subject scores
    for (const [idStr, val] of Object.entries(scoresById)) {
      if (val === "" || val == null) continue;
      const num = Number(val);
      const name = subjectRows.find((r) => r.id === Number(idStr))?.name || `Subject ${idStr}`;
      if (Number.isNaN(num)) errs.push(`${name}: score must be numeric.`);
      else if (num < 0 || num > 1000) errs.push(`${name}: score out of range.`);
    }
    if (errs.length > 0) {
      setValidationErrors(errs);
      setErrorDialogOpen(true);
      return;
    }

    try {
      setLoading(true);

      // 1) Upsert student (minimal fields + optional ones)
      const studentPayload = {
        admission_no: admissionNo.trim(),
        first_name: firstName.trim().toUpperCase(),
        full_name: fullName || firstName.trim(),
        school: school || "",
        stream: stream || "",
        sex: sex || "M",
        total_score: totalScore ? Number(totalScore) : 0,
      };

      const { error: upsertStudentErr } = await supabase
        .from("students")
        .upsert(studentPayload, { onConflict: "admission_no" });

      if (upsertStudentErr) throw upsertStudentErr;

      // 2) Upsert scores
      // Prefer normalized table student_scores with subject_id; fallback to legacy subjects table

      // Detect if subject_names + student_scores exist by probing
      const [probeNamesResult, probeScoresResult] = await Promise.all([
        supabase.from("subject_names").select("id, name").limit(1),
        supabase.from("student_scores").select("admission_no").limit(1),
      ]);

      const useNormalized = !probeNamesResult.error && !probeScoresResult.error && 
        !(probeNamesResult.error?.code === "42P01" || probeScoresResult.error?.code === "42P01") &&
        !(probeNamesResult.error?.message?.includes("does not exist") || probeScoresResult.error?.message?.includes("does not exist"));
      const probeNames = probeNamesResult.data;

      if (useNormalized) {
        // Map subject name to id
        const nameToId = new Map<number, string>();
        subjectRows.forEach((r) => nameToId.set(r.id, r.name));

        for (const { id, score } of filledScores) {
          // find actual subject id by name (subject_names may not align with fallback IDs)
          let subjectId = id;
          if (probeNames) {
            // try to fetch actual id by name
            const subjectName = nameToId.get(id) || "";
            const { data: found } = await supabase
              .from("subject_names")
              .select("id")
              .eq("name", subjectName)
              .single();
            if (found?.id) subjectId = found.id as number;
          }

          const { error: upsertScoreErr } = await supabase
            .from("student_scores")
            .upsert(
              { admission_no: admissionNo.trim(), subject_id: subjectId, score },
              { onConflict: "admission_no,subject_id" },
            );
          // If student_scores doesn't exist, fall back to subjects table
          if (upsertScoreErr && (upsertScoreErr.message?.includes("does not exist") || upsertScoreErr.code === "42P01")) {
            const subjectName = nameToId.get(id) || "";
            const { error: fallbackErr } = await supabase
              .from("subjects")
              .upsert(
                { admission_no: admissionNo.trim(), subject: subjectName, score },
                { onConflict: "admission_no,subject" },
              );
            if (fallbackErr) throw fallbackErr;
          } else if (upsertScoreErr) {
            throw upsertScoreErr;
          }
        }
      } else {
        // Legacy: write directly to subjects (admission_no + subject text)
        for (const { id, score } of filledScores) {
          const subjectName = subjectRows.find((r) => r.id === id)?.name || "";
          const { error: upsertLegacyErr } = await supabase
            .from("subjects")
            .upsert(
              { admission_no: admissionNo.trim(), subject: subjectName, score },
              { onConflict: "admission_no,subject" },
            );
          if (upsertLegacyErr) throw upsertLegacyErr;
        }
      }

      toast({ title: "Saved", description: "Student and scores saved successfully" });
      setScoresById({});
    } catch (err: any) {
      console.error(err);
      toast({ title: "Error", description: err.message || "Failed to save", variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const handleCsvUpload = async (file: File) => {
    if (!adminUnlocked) {
      toast({ title: "Unauthorized", description: "Enter admin password to import CSV", variant: "destructive" });
      return;
    }
    setBulkLoading(true);
    try {
      const parsed = await new Promise<any[]>((resolve, reject) => {
        Papa.parse(file, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => resolve(results.data as any[]),
          error: (err) => reject(err),
        });
      });

      // Expecting columns: admission_no, first_name, full_name, school, stream, sex, total_score, and optional per-subject columns
      const rows = parsed.filter((r) => (r.admission_no ?? r["admission_no"]) && (r.first_name ?? r["first_name"]));
      if (rows.length === 0) {
        setValidationErrors(["CSV has no valid records. Ensure headers admission_no, first_name exist and rows contain values."]);
        setErrorDialogOpen(true);
        return;
      }

      const payload = rows.map((r) => ({
        admission_no: String((r.admission_no ?? r["admission_no"]) as string).trim(),
        first_name: String((r.first_name ?? r["first_name"]) as string).trim(),
        full_name: r.full_name ? String(r.full_name).trim() : String((r.first_name ?? r["first_name"]) as string).trim(),
        school: r.school ? String(r.school) : "",
        stream: r.stream ? String(r.stream) : "",
        sex: r.sex ? String(r.sex) : "M",
        total_score: r.total_score ? Number(r.total_score) : 0,
      }));

      const { error } = await supabase.from("students").upsert(payload, { onConflict: "admission_no" });
      if (error) throw error;

      // Build a case-insensitive lookup for subject headers present in CSV
      const normalize = (s: string) => s.toLowerCase().replace(/\s+/g, " ").trim();
      const csvHeaders = Object.keys(parsed[0] || {}).map((h) => ({ raw: h, norm: normalize(h) }));
      const subjectNameToHeader: Record<number, string | null> = {};
      for (const row of subjectRows) {
        const match = csvHeaders.find((h) => normalize(row.name) === h.norm);
        subjectNameToHeader[row.id] = match ? match.raw : null;
      }

      // Probe normalized tables - check both subject_names and student_scores exist
      // Use a more specific check that catches "relation does not exist" errors
      const [probeNames, probeScores] = await Promise.all([
        supabase.from("subject_names").select("id").limit(1),
        supabase.from("student_scores").select("admission_no").limit(1),
      ]);
      const useNormalized = !probeNames.error && !probeScores.error && 
        !(probeNames.error?.code === "42P01" || probeScores.error?.code === "42P01") &&
        !(probeNames.error?.message?.includes("does not exist") || probeScores.error?.message?.includes("does not exist"));

      let insertedScores = 0;
      const csvErrs: string[] = [];
      // For each CSV row, upsert subject scores when the column exists and has a value
      for (const r of rows) {
        const adm = String((r.admission_no ?? r["admission_no"]) as string).trim();
        for (const row of subjectRows) {
          const header = subjectNameToHeader[row.id];
          if (!header) continue; // no matching column
          const val = r[header];
          if (val === undefined || val === null || String(val).trim() === "") continue;
          const valStr = String(val).trim();
          const scoreNum = Number(valStr);
          // Allow textual markers to indicate not taken; store them as text
          const marker = valStr.toLowerCase();
          const allowedMarkers = new Set([
            "subject not yet taken",
            "subject not taken",
            "not taken",
            "not sat",
            "absent",
            "abs",
            "n/a",
            "na",
            "nt",
            "-",
            "—",
          ]);
          
          // Determine what to store: number or skip for text markers
          // Since score column is numeric, we skip text markers (they'll show as "Subject Not Yet Taken" on results page)
          let scoreValue: number | null = null;
          if (!Number.isNaN(scoreNum)) {
            scoreValue = scoreNum;
          } else if (allowedMarkers.has(marker)) {
            // Skip inserting text markers - they'll appear as "Subject Not Yet Taken" on results page
            continue;
          } else {
            csvErrs.push(`${adm} • ${row.name}: score is not a number.`);
            continue;
          }

          if (useNormalized) {
            // Ensure we have actual subject_id from subject_names
            let subjectId = row.id;
            const { data: found } = await supabase
              .from("subject_names")
              .select("id")
              .eq("name", row.name)
              .single();
            if (found?.id) subjectId = found.id as number;

            const { error: sErr } = await supabase
              .from("student_scores")
              .upsert(
                { admission_no: adm, subject_id: subjectId, score: scoreValue },
                { onConflict: "admission_no,subject_id" },
              );
            // If student_scores doesn't exist, fall back to subjects table
            if (sErr && (sErr.message?.includes("does not exist") || sErr.code === "42P01")) {
              const { error: fallbackErr } = await supabase
                .from("subjects")
                .upsert(
                  { admission_no: adm, subject: row.name, score: scoreValue },
                  { onConflict: "admission_no,subject" },
                );
              if (fallbackErr) throw fallbackErr;
            } else if (sErr) {
              throw sErr;
            }
          } else {
            const { error: sErr } = await supabase
              .from("subjects")
              .upsert(
                { admission_no: adm, subject: row.name, score: scoreValue },
                { onConflict: "admission_no,subject" },
              );
            if (sErr) throw sErr;
          }
          insertedScores += 1;
        }
      }
      if (csvErrs.length > 0) {
        setValidationErrors(csvErrs);
        setErrorDialogOpen(true);
      }
      toast({ title: "Imported", description: `${payload.length} students, ${insertedScores} scores imported` });
    } catch (err: any) {
      console.error(err);
      toast({ title: "CSV Error", description: err.message || "Failed to import CSV", variant: "destructive" });
    } finally {
      setBulkLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-gradient-to-br from-background via-background to-muted">
      <Header />
      <main className="flex-1 px-4 py-8">
        <div className="container mx-auto max-w-4xl">
          <Dialog open={errorDialogOpen} onOpenChange={setErrorDialogOpen}>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Validation Errors</DialogTitle>
              </DialogHeader>
              <div className="space-y-2 max-h-[50vh] overflow-auto text-sm">
                {validationErrors.length === 0 ? (
                  <div>No errors.</div>
                ) : (
                  validationErrors.map((e, i) => (
                    <div key={i} className="text-destructive">• {e}</div>
                  ))
                )}
              </div>
              <Separator className="my-2" />
              <DialogFooter>
                <Button type="button" onClick={() => setErrorDialogOpen(false)}>Close</Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <h1 className="text-2xl font-bold mb-6">Enter Student Scores</h1>

          {/* Admin unlock panel - protects saving and CSV import */}
          <div className="mb-4 p-4 bg-card border border-border rounded-lg">
            <div className="flex items-center gap-3">
              <Label htmlFor="adminPassword" className="shrink-0">Admin Password</Label>
              <Input
                id="adminPassword"
                type="password"
                value={adminPasswordInput}
                onChange={(e) => setAdminPasswordInput(e.target.value)}
                placeholder="Enter admin password"
              />
              <Button
                type="button"
                onClick={() => {
                  if (adminPasswordInput === ADMIN_PASSWORD) {
                    try { sessionStorage.setItem("imitated_admin_unlocked", "1"); } catch {}
                    setAdminUnlocked(true);
                    toast({ title: "Unlocked", description: "Admin actions enabled" });
                  } else {
                    toast({ title: "Wrong password", description: "The password did not match", variant: "destructive" });
                  }
                }}
              >
                Unlock
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  try { sessionStorage.removeItem("imitated_admin_unlocked"); } catch {}
                  setAdminUnlocked(false);
                  setAdminPasswordInput("");
                  toast({ title: "Locked", description: "Admin actions disabled" });
                }}
              >
                Lock
              </Button>
            </div>
            {!adminUnlocked && <div className="text-sm text-muted-foreground mt-2">Admin actions (Save / CSV import) are locked until you unlock with the admin password.</div>}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="admissionNo">Admission Number</Label>
                <Input id="admissionNo" value={admissionNo} onChange={(e) => setAdmissionNo(e.target.value)} required />
              </div>
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input id="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} required />
              </div>
              <div>
                <Label htmlFor="fullName">Full Name</Label>
                <Input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="school">School</Label>
                <Input id="school" value={school} onChange={(e) => setSchool(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="stream">Stream</Label>
                <Input id="stream" value={stream} onChange={(e) => setStream(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="sex">Sex</Label>
                <Input id="sex" value={sex} onChange={(e) => setSex(e.target.value)} />
              </div>
              <div>
                <Label htmlFor="totalScore">Total Score</Label>
                <Input id="totalScore" value={totalScore} onChange={(e) => setTotalScore(e.target.value)} />
              </div>
            </div>

            <div className="bg-card rounded-2xl shadow p-4 border border-border">
              <h2 className="text-xl font-semibold mb-4">Subjects</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {subjectRows.map((row) => (
                  <div key={row.id} className="flex items-center gap-3">
                    <Label className="w-48 shrink-0">{row.name}</Label>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Score"
                      value={scoresById[row.id] ?? ""}
                      onChange={(e) => handleScoreChange(row.id, e.target.value)}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3">
              <Button type="submit" disabled={!adminUnlocked || loading} className="bg-primary text-primary-foreground">
                {loading ? "Saving..." : "Save Scores"}
              </Button>
            </div>
            <div className="bg-card rounded-2xl shadow p-4 border border-border">
              <h2 className="text-xl font-semibold mb-2">CSV Registration</h2>
              <p className="text-sm text-muted-foreground mb-3">Upload a .csv with columns: admission_no, first_name, full_name, school, stream, sex, total_score and optional subject columns matching the subject names (e.g., Chemistry,Biology,...). Headers are case-insensitive. For subjects not taken, you may put: Subject Not Yet Taken, Not Taken, Not Sat, Absent, N/A, NA, NT, -, —.</p>
              <input
                type="file"
                accept=".csv,text/csv"
                disabled={!adminUnlocked}
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) handleCsvUpload(f);
                }}
              />
              {!adminUnlocked && <div className="text-sm text-muted-foreground mt-2">CSV import disabled while locked.</div>}
              {bulkLoading && <div className="text-sm mt-2">Importing...</div>}
            </div>
          </form>
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default EnterScores;


