import { useEffect, useRef, useState } from 'react';
import { ShieldCheck, Upload, CheckCircle, Clock, Loader2, FileCheck } from 'lucide-react';
import { toast } from 'sonner';
import { cn } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { useLandlordProfile } from '../../hooks/queries/useLandlordProfile';
import { buildVerificationSteps } from '../../lib/mappers/landlord.mapper';
import { useUploadVerificationDocuments } from '../../hooks/mutations/useLandlordMutations';
import { useThrottledSubmit } from '../../hooks/useThrottledSubmit';
import ErrorTraits from '../../lib/traits/error.traits.js';

export function VerificationStatus() {
  const { user } = useAuth();
  const { data: profile, isLoading } = useLandlordProfile();

  const verified = profile?.verified ?? user?.verified ?? false;
  const rejected = profile?.cnicStatus === 'REJECTED' || profile?.verificationStatus === 'REJECTED';
  const steps = buildVerificationSteps(profile);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-[var(--muted-foreground)]">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Verification Status</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">Get verified to earn the trusted landlord badge on all listings.</p>
      </div>

      <div className={cn(
        'flex flex-col sm:flex-row sm:items-center gap-4 p-5 rounded-xl border',
        verified ? 'bg-emerald-500/8 border-emerald-500/25' : rejected ? 'bg-red-500/8 border-red-500/25' : 'bg-amber-500/8 border-amber-500/25'
      )}>
        <div className={cn(
          'w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0',
          verified ? 'bg-emerald-500/15' : rejected ? 'bg-red-500/15' : 'bg-amber-500/15'
        )}>
          {verified ? (
            <CheckCircle className="w-6 h-6 text-emerald-600" />
          ) : (
            <Clock className={cn('w-6 h-6', rejected ? 'text-red-600' : 'text-amber-600')} />
          )}
        </div>
        <div>
          <p className="text-base font-bold text-[var(--foreground)]">
            {verified ? 'Verified Landlord' : rejected ? 'Resubmit required' : 'Verification in progress'}
          </p>
          <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
            {verified
              ? 'Your CNIC has been approved. The verified badge shows on all your listings.'
              : rejected
                ? profile?.rejectionReason
                  ? `Admin requested resubmit: ${profile.rejectionReason}`
                  : 'Please resubmit your CNIC and property documents from Complete Profile.'
                : profile?.hasCnicUploaded
                  ? 'Your documents are under admin review. This usually takes 1–2 business days.'
                  : 'Complete your profile with CNIC and property documents.'}
          </p>
        </div>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl overflow-hidden">
        <div className="h-[3px] bg-navy-500" />
        <div className="p-5 space-y-4">
          <h3 className="text-sm font-bold text-[var(--foreground)]">Verification timeline</h3>
          {steps.map((s, i) => (
            <div key={i} className="flex items-start gap-3">
              <div className={cn(
                'w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-black',
                s.done ? 'bg-emerald-500 text-white' : 'bg-[var(--muted)] text-[var(--muted-foreground)]'
              )}>
                {s.done ? '✓' : i + 1}
              </div>
              <div>
                <p className="text-sm font-semibold text-[var(--foreground)]">{s.label}</p>
                <p className="text-xs text-[var(--muted-foreground)]">{s.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const CNIC_REGEX = /^\d{5}-?\d{7}-?\d$/;

const DOC_FIELDS = [
  { key: 'cnicFront', label: 'CNIC — Front', required: true },
  { key: 'cnicBack', label: 'CNIC — Back', required: true },
  { key: 'ownershipProof', label: 'Property ownership proof', required: true },
];

export function VerificationDocuments() {
  const { data: profile, isLoading } = useLandlordProfile();
  const { refreshUser } = useAuth();
  const uploadMutation = useUploadVerificationDocuments({ onDocumentsUploaded: refreshUser });

  const [cnicNumber, setCnicNumber] = useState('');
  const [files, setFiles] = useState({ cnicFront: null, cnicBack: null, ownershipProof: null });
  const [fieldErrors, setFieldErrors] = useState({});
  const inputRefs = {
    cnicFront: useRef(null),
    cnicBack: useRef(null),
    ownershipProof: useRef(null),
  };

  useEffect(() => {
    if (profile?.cnicNumber) {
      setCnicNumber(profile.cnicNumber);
    }
  }, [profile?.cnicNumber]);

  const handleFileSelect = (key, file) => {
    if (!file) return;
    const maxMb = 5;
    let error = null;
    if (file.size > maxMb * 1024 * 1024) {
      error = `File must be under ${maxMb}MB`;
    } else if (!['image/jpeg', 'image/png', 'image/webp'].includes(file.type)) {
      error = 'Use JPG, PNG, or WebP';
    }
    setFieldErrors((prev) => ({ ...prev, [key]: error }));
    if (error) return;
    setFiles((prev) => ({ ...prev, [key]: file }));
  };

  const handleSubmit = useThrottledSubmit(async () => {
    const nextErrors = {};
    const normalizedCnic = cnicNumber.replace(/\s/g, '');
    if (!normalizedCnic) nextErrors.cnicNumber = 'CNIC number is required';
    else if (!CNIC_REGEX.test(normalizedCnic)) nextErrors.cnicNumber = 'Enter a valid 13-digit CNIC (12345-1234567-1)';
    if (!files.cnicFront) nextErrors.cnicFront = 'CNIC front is required';
    if (!files.cnicBack) nextErrors.cnicBack = 'CNIC back is required';
    if (!files.ownershipProof) nextErrors.ownershipProof = 'Property ownership proof is required';
    if (Object.keys(nextErrors).length) {
      setFieldErrors(nextErrors);
      return;
    }
    setFieldErrors({});

    try {
      const result = await uploadMutation.mutateAsync({
        cnicNumber: normalizedCnic,
        cnicFront: files.cnicFront,
        cnicBack: files.cnicBack,
        ownershipProof: files.ownershipProof,
      });
      toast.success(result.message ?? 'Profile submitted for admin review');
      setFiles({ cnicFront: null, cnicBack: null, ownershipProof: null });
      await refreshUser();
    } catch (error) {
      toast.error(ErrorTraits.normalize(error).message);
    }
  }, 500);

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-16 text-[var(--muted-foreground)]">
        <Loader2 className="w-6 h-6 animate-spin" />
      </div>
    );
  }

  return (
    <div className="animate-fade-in space-y-5">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-[var(--foreground)]">Complete Profile</h1>
        <p className="text-sm text-[var(--muted-foreground)] mt-0.5">
          Add your CNIC number and verification documents. Admin will review them before you can list properties.
        </p>
      </div>

      <div className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5 space-y-1.5">
        <label htmlFor="cnicNumber" className="text-sm font-bold text-[var(--foreground)]">CNIC number</label>
        <input
          id="cnicNumber"
          type="text"
          placeholder="12345-1234567-1"
          value={cnicNumber}
          onChange={(e) => setCnicNumber(e.target.value)}
          className={cn(
            'w-full h-10 px-3 rounded-xl border text-sm bg-[var(--input-background)] focus:outline-none focus:ring-2 focus:ring-theme-500/30',
            fieldErrors.cnicNumber ? 'border-destructive/60' : 'border-[var(--border)]',
          )}
        />
        {fieldErrors.cnicNumber && <p className="text-xs text-destructive">{fieldErrors.cnicNumber}</p>}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {DOC_FIELDS.map(({ key, label, required }) => {
          const existingUrl = profile?.documents?.[key];
          const selectedFile = files[key];

          return (
            <div key={key} className="bg-[var(--card)] border border-[var(--border)] rounded-xl p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm font-bold text-[var(--foreground)]">{label}</p>
                {required && <span className="text-[10px] font-bold text-theme-500 uppercase">Required</span>}
              </div>

              <input
                ref={inputRefs[key]}
                type="file"
                accept="image/jpeg,image/png,image/webp"
                className="hidden"
                onChange={(e) => handleFileSelect(key, e.target.files?.[0] ?? null)}
              />

              {fieldErrors[key] && (
                <p className="text-xs text-destructive mb-2 flex items-center gap-1" role="alert">
                  <span className="w-3.5 h-3.5 rounded-full bg-destructive/15 inline-flex items-center justify-center text-[9px] font-black">!</span>
                  {fieldErrors[key]}
                </p>
              )}
              <button
                type="button"
                onClick={() => inputRefs[key].current?.click()}
                className={cn(
                  'w-full border-2 border-dashed rounded-xl p-6 text-center hover:border-theme-500/40 transition-colors',
                  fieldErrors[key] ? 'border-destructive' : 'border-[var(--border)]',
                )}
              >
                {selectedFile ? (
                  <>
                    <FileCheck className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-[var(--foreground)] truncate">{selectedFile.name}</p>
                    <p className="text-[10px] text-[var(--muted-foreground)] mt-1">Click to replace</p>
                  </>
                ) : existingUrl ? (
                  <>
                    <FileCheck className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-[var(--foreground)]">Document on file</p>
                    <p className="text-[10px] text-[var(--muted-foreground)] mt-1">Click to upload new</p>
                  </>
                ) : (
                  <>
                    <Upload className="w-8 h-8 text-[var(--muted-foreground)] mx-auto mb-2 opacity-50" />
                    <p className="text-xs font-semibold text-[var(--foreground)]">Click to upload</p>
                    <p className="text-[10px] text-[var(--muted-foreground)] mt-1">JPG, PNG — max 5MB</p>
                  </>
                )}
              </button>
            </div>
          );
        })}
      </div>

      <div className="flex items-start gap-3 p-4 rounded-xl bg-[var(--muted)]/40 border border-[var(--border)]">
        <ShieldCheck className="w-5 h-5 text-navy-500 flex-shrink-0 mt-0.5" />
        <p className="text-xs text-[var(--muted-foreground)] leading-relaxed">
          Documents are stored securely and reviewed only by CiaoNest admin. They are never shared publicly on your profile or listings.
        </p>
      </div>

      <button
        type="button"
        onClick={handleSubmit}
        disabled={uploadMutation.isPending}
        className="inline-flex items-center gap-2 px-5 py-2.5 bg-theme-500 text-white text-sm font-bold rounded-xl hover:bg-theme-600 transition-colors disabled:opacity-60"
      >
        {uploadMutation.isPending && <Loader2 className="w-4 h-4 animate-spin" />}
        Submit for review
      </button>
    </div>
  );
}
