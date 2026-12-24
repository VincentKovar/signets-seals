import React, { useEffect } from 'react';
import { Database, ShieldCheck, KeyRound, X, CheckCircle2 } from 'lucide-react';

interface FirestoreSetupModalProps {
  open: boolean;
  onClose: () => void;
}

const SAMPLE_CONFIG_JSON = `{
  "projectId": "<your-firebase-project-id>",
  "appId": "<your-firebase-web-app-id>",
  "apiKey": "<your-firebase-web-api-key>",
  "authDomain": "<your-project-id>.firebaseapp.com",
  "firestoreDatabaseId": "(default)",
  "storageBucket": "<your-project-id>.firebasestorage.app",
  "messagingSenderId": "<your-messaging-sender-id>"
}`;

export const FirestoreSetupModal: React.FC<FirestoreSetupModalProps> = ({ open, onClose }) => {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-stone-950/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Connect Firebase and Cloud Firestore"
      onClick={onClose}
    >
      <div
        className="max-w-xl w-full max-h-[88vh] overflow-y-auto bg-[#FFFDF8] border border-amber-900/20 rounded-2xl shadow-2xl p-6 space-y-5 text-stone-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold tracking-wide text-emerald-800 flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 shrink-0" />
              Demo Preview Mode · No Keys Included
            </div>
            <h2 className="font-display text-2xl font-bold text-stone-900 leading-tight">
              How to Connect Your Own Firestore Database
            </h2>
            <p className="text-xs sm:text-sm text-stone-600 leading-relaxed">
              This public demo strips all real API keys and project IDs. You can explore Solo Card Arena, Seal Chambers, Vault Atlas, and the House Discovery Quiz right now—or follow these 4 steps to turn on cloud sign-in and saving.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup instructions"
            className="w-9 h-9 rounded-lg border border-stone-200 hover:bg-stone-100 text-stone-600 hover:text-stone-900 flex items-center justify-center shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <ol className="space-y-3 text-xs sm:text-sm text-stone-700">
          <li className="flex items-start gap-3 bg-white border border-stone-200 rounded-xl p-3.5">
            <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              1
            </span>
            <div className="space-y-0.5">
              <div className="font-semibold text-stone-900">Create a Firebase project &amp; Web App</div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Open the Firebase Console, create a project, and add a <strong>Web App</strong> under <em>Project Settings → General → Your apps</em> to generate your own browser config values.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3 bg-white border border-stone-200 rounded-xl p-3.5">
            <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              2
            </span>
            <div className="space-y-0.5">
              <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                Enable Google Sign-In
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                In <em>Authentication → Sign-in method</em>, turn on <strong>Google</strong> and add your demo or production domain under <em>Authorized domains</em>.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3 bg-white border border-stone-200 rounded-xl p-3.5">
            <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              3
            </span>
            <div className="space-y-0.5">
              <div className="font-semibold text-stone-900 flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-700" />
                Create Cloud Firestore &amp; deploy rules
              </div>
              <p className="text-xs text-stone-600 leading-relaxed">
                Create a <strong>Cloud Firestore</strong> database and publish the included <code className="font-mono-nums bg-stone-100 px-1 py-0.5 rounded">firestore.rules</code> file (matching the data model in <code className="font-mono-nums bg-stone-100 px-1 py-0.5 rounded">firebase-blueprint.json</code>). Keep any private server secrets inside your host’s environment secrets—never in browser code.
              </p>
            </div>
          </li>

          <li className="flex items-start gap-3 bg-white border border-stone-200 rounded-xl p-3.5">
            <span className="w-6 h-6 rounded-full bg-emerald-100 text-emerald-900 font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
              4
            </span>
            <div className="space-y-2 flex-1 min-w-0">
              <div className="font-semibold text-stone-900">
                Paste your config into <code className="font-mono-nums text-xs bg-stone-100 px-1.5 py-0.5 rounded">firebase-applet-config.json</code>
              </div>
              <pre className="text-[11px] font-mono-nums bg-stone-900 text-amber-100 rounded-lg p-3 overflow-x-auto leading-relaxed">
{SAMPLE_CONFIG_JSON}
              </pre>
            </div>
          </li>
        </ol>

        <div className="rounded-xl bg-emerald-50/75 border border-emerald-200 px-4 py-3 text-xs text-emerald-950 flex items-start gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
          <span>
            <strong>No setup needed to try the demo:</strong> Guest preview saves your House quiz match and unlocked clues locally in your browser so you can test the whole experience safely.
          </span>
        </div>

        <div className="flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 py-2 bg-[#D1357A] hover:bg-[#B82867] text-white text-xs font-semibold rounded-xl cursor-pointer"
          >
            Got It — Keep Exploring
          </button>
        </div>
      </div>
    </div>
  );
};
