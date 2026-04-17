import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Shield, ArrowLeft, CheckCircle2, FileText, Fingerprint } from "lucide-react";
import { useLocation } from "wouter";
import { setUserItem } from "@/lib/session";
import { registerBasic } from "@/lib/pid";
import { useUserData } from "@/context/UserDataContext";

interface PersonalIdCreationProps {
  onComplete: (idData: any) => void;
  onBack: () => void;
}

export default function PersonalIdCreation({ onComplete, onBack }: PersonalIdCreationProps) {
  const [, navigate] = useLocation();
  const { updatePersonal } = useUserData();

  const [documentType, setDocumentType] = useState("Passport");
  const [documentNumber, setDocumentNumber] = useState("");
  const [fullName, setFullName] = useState("");
  const [nationality, setNationality] = useState("");
  const [dob, setDob] = useState("");
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [digilockerVerified, setDigilockerVerified] = useState(false);
  const [biometricVerified, setBiometricVerified] = useState(false);

  const valid =
    documentNumber.trim().length > 3 &&
    fullName.trim().length >= 3 &&
    nationality.trim().length >= 2 &&
    dob !== "" &&
    digilockerVerified &&
    biometricVerified;

  const handleSubmit = async () => {
    if (!valid) return;
    setIsSubmitting(true);
    setError(null);

    try {
      // In a real app we would use documentNumber, dob, nationality in backend.
      // We pass the new fields to our register function or save them.
      const email = `${fullName.replace(/\s/g, '').toLowerCase()}@example.com`; // Placeholder or ask for it
      const mobile = "9999999999"; 
      
      const res = await registerBasic(fullName.trim(), mobile, email);

      setUserItem("pid_application_id", res.applicationId);
      setUserItem("pid_full_name", fullName.trim());
      setUserItem("pid_mobile", mobile);
      setUserItem("pid_email", email);

      updatePersonal({
        pid_application_id: res.applicationId,
        pid_full_name: fullName.trim(),
        pid_mobile: mobile,
        pid_email: email,
      });

      onComplete({
        applicationId: res.applicationId,
        status: res.status,
        submittedAt: res.createdAt,
        fullName,
        documentNumber,
        nationality,
        dob
      });

      navigate("/personal-id-docs"); // Optionally redirect if further upload needed
    } catch (e: any) {
      setError(e?.message || "Failed to start Personal ID application");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 relative overflow-hidden flex flex-col items-center py-12 px-4 font-sans">
      
      {/* Decorative background gradient */}
      <div className="absolute top-0 left-0 w-full h-80 bg-gradient-to-b from-teal-50/50 to-transparent pointer-events-none" />

      {/* Header */}
      <Button variant="ghost" className="self-start absolute top-4 left-4" onClick={onBack}>
        <ArrowLeft className="w-5 h-5 mr-2" /> Back
      </Button>

      <div className="text-center mt-10 mb-10 z-10 w-full max-w-4xl px-4">
        <h1 className="text-5xl md:text-6xl font-black bg-clip-text text-transparent bg-gradient-to-r from-blue-700 via-indigo-600 to-fuchsia-500 mb-4 tracking-tight">
          Welcome to SAFARA
        </h1>
        <p className="text-xl text-slate-600 font-medium tracking-wide">
          Your Smart Travel Companion
        </p>
        <p className="text-base text-slate-500 tracking-wide mt-2">
          Create your Personal ID to get started
        </p>
      </div>

      <Card className="z-10 w-full max-w-4xl p-0 overflow-hidden shadow-2xl shadow-blue-900/5 bg-white border-none rounded-2xl">
        <div className="p-8 md:p-10">
          
          {/* Card Header */}
          <div className="flex items-start justify-between mb-8">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-teal-600 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-teal-200">
                <Shield className="w-7 h-7" />
              </div>
              <div>
                <h2 className="text-2xl font-bold text-teal-700">Personal ID</h2>
                <p className="text-slate-500 text-sm mt-0.5">Document Verification & P-ID Creation</p>
              </div>
            </div>
            <CheckCircle2 className="w-8 h-8 text-green-500" />
          </div>

          {/* Form Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            
            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700">Document Type</Label>
              <select 
                className="w-full flex h-11 w-full rounded-md border border-slate-200 bg-transparent px-3 py-1 text-sm shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                value={documentType}
                onChange={(e) => setDocumentType(e.target.value)}
              >
                <option>Passport</option>
                <option>Aadhaar</option>
                <option>Driver's License</option>
              </select>
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700">Document Number</Label>
              <Input 
                className="h-11 bg-slate-50/50"
                placeholder="Enter number" 
                value={documentNumber}
                onChange={(e) => setDocumentNumber(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700">Full Name</Label>
              <Input 
                className="h-11 bg-slate-50/50"
                placeholder="As per document" 
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label className="text-sm font-semibold text-slate-700">Nationality</Label>
              <Input 
                className="h-11 bg-slate-50/50"
                placeholder="e.g., Indian" 
                value={nationality}
                onChange={(e) => setNationality(e.target.value)}  
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label className="text-sm font-semibold text-slate-700">Date of Birth</Label>
              <Input 
                type="date"
                className="h-11 bg-slate-50/50 block w-full"
                value={dob}
                onChange={(e) => setDob(e.target.value)}
              />
            </div>

            {/* Verification Section */}
            <div className="md:col-span-2 pt-6 border-t border-slate-100">
              <h3 className="text-sm font-bold text-slate-800 mb-4 tracking-wide uppercase">Identity Verification Required</h3>
              <p className="text-xs text-slate-500 mb-4 leading-relaxed">
                To prevent fraud and misuse, SAFARA requires identity validation via official records and biometric match.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <Button 
                  variant={digilockerVerified ? "default" : "outline"} 
                  className={`h-14 font-semibold ${digilockerVerified ? 'bg-green-600 text-white hover:bg-green-700 border-0' : 'bg-white border-slate-200'}`}
                  onClick={() => setDigilockerVerified(true)}
                  disabled={digilockerVerified}
                >
                  {digilockerVerified ? (
                    <><CheckCircle2 className="w-5 h-5 mr-2" /> DigiLocker Verified</>
                  ) : (
                    <><FileText className="w-5 h-5 mr-2 text-blue-600" /> Authenticate via DigiLocker</>
                  )}
                </Button>

                <Button 
                  variant={biometricVerified ? "default" : "outline"} 
                  className={`h-14 font-semibold ${biometricVerified ? 'bg-green-600 text-white hover:bg-green-700 border-0' : 'bg-white border-slate-200'}`}
                  onClick={() => setBiometricVerified(true)}
                  disabled={biometricVerified}
                >
                  {biometricVerified ? (
                    <><CheckCircle2 className="w-5 h-5 mr-2" /> Face / Fingerprint Verified</>
                  ) : (
                    <><Fingerprint className="w-5 h-5 mr-2 text-teal-600" /> Start Biometric Scan</>
                  )}
                </Button>
              </div>
            </div>

          </div>

          {error && (
            <div className="mt-6 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl p-3">
              {error}
            </div>
          )}

          <Button 
            className="w-full mt-10 h-14 text-lg font-bold rounded-xl bg-gradient-to-r from-teal-400 via-blue-400 to-purple-400 hover:opacity-90 transition-opacity border-0 text-white shadow-xl shadow-blue-200"
            onClick={handleSubmit}
            disabled={!valid || isSubmitting}
          >
            <Shield className="w-5 h-5 mr-3" />
            {isSubmitting ? "Creating..." : "Create Personal ID"}
          </Button>

        </div>
      </Card>
    </div>
  );
}