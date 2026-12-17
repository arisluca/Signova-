import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Camera,
  CameraOff,
  CheckCircle2,
  FlipHorizontal2,
  Info,
  RotateCcw,
  Sparkles,
  Video,
} from 'lucide-react';
import { HandshapeSvg, SignVisualDiagram } from '@/src/components/asl/SignVisualDiagram';
import { LumiMascot } from '@/src/components/mascot/LumiMascot';
import { ASL_SIGN_LIST, ASL_SIGNS } from '@/src/data/aslSigns';
import type {
  LearnerProgress,
  SelfCheckSession,
  SignRecognizerAdapter,
  VerifiedSign,
} from '@/src/types/signova';
import { getDueSignIds, getLocalDateKey } from '@/src/utils/gamificationEngine';

interface PracticeStudioProps {
  progress: LearnerProgress;
  onLogSelfCheck: (session: SelfCheckSession) => void;
  onRecordSrsAnswer: (signId: string, isCorrect: boolean) => void;
}

/**
 * Future computer-vision integration boundary.
 * Explicitly reports `isModelAvailable: false` until a validated ASL model is integrated.
 */
const demoSignRecognizerAdapter: SignRecognizerAdapter = {
  isModelAvailable: false,
  modeLabel: 'Guided Self-Check Mode — Automated ASL Recognition Not Yet Available.',
  async evaluateFrame(_targetSign: VerifiedSign) {
    return {
      available: false,
      confidence: null,
      feedbackMessage:
        'Automated AI sign recognition is not active in this release. Use the 5-parameter visual checklist to evaluate your own signing.',
    };
  },
};

const SELF_CHECK_CRITERIA = [
  { id: 'handshape', label: 'Handshape', detail: 'Fingers and thumb match the target configuration.' },
  { id: 'orientation', label: 'Palm Orientation', detail: 'Palm faces inward, outward, up, down, or sideways accurately.' },
  { id: 'location', label: 'Location', detail: 'Signed at the right anchor (chin, forehead, chest, or neutral space).' },
  { id: 'movement', label: 'Movement', detail: 'Path, tap count, and wrist motion match the guide.' },
  { id: 'nmm', label: 'Facial Expression (NMM)', detail: 'Eyebrows, smile, or head nod match the ASL grammar cue.' },
];

export const PracticeStudio: React.FC<PracticeStudioProps> = ({
  progress,
  onLogSelfCheck,
  onRecordSrsAnswer,
}) => {
  const [mode, setMode] = useState<'camera' | 'srs' | 'fingerspell'>('camera');

  // Camera Mirror state
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraLoading, setCameraLoading] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [mirrored, setMirrored] = useState(true);

  const [selectedSignId, setSelectedSignId] = useState<string>('greet-thank-you');
  const [checkedCriteria, setCheckedCriteria] = useState<string[]>([]);
  const [selfCheckNotes, setSelfCheckNotes] = useState('');
  const [sessionSavedBanner, setSessionSavedBanner] = useState(false);

  // SRS Drill state
  const dueSignIds = useMemo(() => getDueSignIds(progress.signMastery), [progress.signMastery]);
  const srsPool = useMemo(() => {
    if (dueSignIds.length > 0) return dueSignIds.filter((id) => Boolean(ASL_SIGNS[id]));
    const practised = Object.keys(progress.signMastery).filter((id) => Boolean(ASL_SIGNS[id]));
    if (practised.length > 0) return practised.slice(0, 8);
    return ['alpha-a', 'alpha-b', 'greet-hello', 'greet-thank-you', 'num-3', 'emo-happy'];
  }, [dueSignIds, progress.signMastery]);

  const [srsIdx, setSrsIdx] = useState(0);
  const [srsRevealed, setSrsRevealed] = useState(false);
  const [srsCount, setSrsCount] = useState(0);

  // Fingerspelling Visualizer state
  const [customWord, setCustomWord] = useState('HELLO');

  const selectedSign = ASL_SIGNS[selectedSignId] ?? ASL_SIGN_LIST[0];

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  useEffect(() => {
    return () => {
      if (streamRef.current) {
        streamRef.current.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  const startCamera = async () => {
    setCameraError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setCameraError(
        'Camera access is unavailable in this browser or context. You can still review signs and complete the self-check rubric below.'
      );
      return;
    }

    setCameraLoading(true);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: { ideal: 960 }, height: { ideal: 720 } },
        audio: false,
      });
      streamRef.current = stream;
      setCameraActive(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          void videoRef.current.play().catch(() => {});
        }
      }, 30);
    } catch (err) {
      const msg = err instanceof Error ? err.message : '';
      if (msg.toLowerCase().includes('permission') || msg.toLowerCase().includes('denied')) {
        setCameraError(
          'Camera permission was declined. Enable camera access in your browser settings to use the live mirror.'
        );
      } else {
        setCameraError(
          'No active camera device was detected. The reference guide and self-check rubric remain fully usable.'
        );
      }
    } finally {
      setCameraLoading(false);
    }
  };

  const toggleCriterion = (id: string) => {
    setSessionSavedBanner(false);
    setCheckedCriteria((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSaveSelfCheck = () => {
    onLogSelfCheck({
      id: `sc-${Date.now()}`,
      signId: selectedSign.id,
      date: getLocalDateKey(),
      checkedCriteria,
      notes: selfCheckNotes.trim().slice(0, 200),
    });
    setCheckedCriteria([]);
    setSelfCheckNotes('');
    setSessionSavedBanner(true);
  };

  const currentSrsSign = ASL_SIGNS[srsPool[srsIdx % srsPool.length]] ?? ASL_SIGN_LIST[0];

  const handleSrsGrade = (isCorrect: boolean) => {
    onRecordSrsAnswer(currentSrsSign.id, isCorrect);
    setSrsRevealed(false);
    setSrsCount((c) => c + 1);
    setSrsIdx((i) => (i + 1) % srsPool.length);
  };

  const cleanLetters = customWord
    .toUpperCase()
    .replace(/[^A-Z]/g, '')
    .slice(0, 12)
    .split('');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold">Practice Studio</h1>
          <p className="text-sm text-[var(--signova-muted)] mt-1">
            Mirror self-assessment, spaced-repetition memory drills, and fingerspelling practice.
          </p>
        </div>

        <div className="inline-flex p-1 rounded-xl bg-[var(--signova-surface)] border border-[var(--signova-border)] self-start">
          <button
            type="button"
            onClick={() => setMode('camera')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'camera'
                ? 'bg-[var(--signova-card)] text-[var(--signova-text)] shadow-sm'
                : 'text-[var(--signova-muted)] hover:text-[var(--signova-text)]'
            }`}
          >
            Camera Mirror
          </button>
          <button
            type="button"
            onClick={() => setMode('srs')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'srs'
                ? 'bg-[var(--signova-card)] text-[var(--signova-text)] shadow-sm'
                : 'text-[var(--signova-muted)] hover:text-[var(--signova-text)]'
            }`}
          >
            Memory Review ({dueSignIds.length > 0 ? `${dueSignIds.length} due` : 'Ready'})
          </button>
          <button
            type="button"
            onClick={() => setMode('fingerspell')}
            className={`min-h-[40px] px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap ${
              mode === 'fingerspell'
                ? 'bg-[var(--signova-card)] text-[var(--signova-text)] shadow-sm'
                : 'text-[var(--signova-muted)] hover:text-[var(--signova-text)]'
            }`}
          >
            Fingerspell Sandbox
          </button>
        </div>
      </div>

      {/* CAMERA MIRROR MODE */}
      {mode === 'camera' && (
        <div className="space-y-5">
          {/* Honest Demonstration Boundary Notice */}
          <div className="rounded-2xl border border-[var(--signova-ochre)]/50 bg-[var(--signova-ochre)]/10 p-4 flex items-start gap-3">
            <Info className="w-5 h-5 text-[var(--signova-ochre)] shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold">
                {demoSignRecognizerAdapter.modeLabel}
              </p>
              <p className="text-xs text-[var(--signova-muted)] mt-1">
                Video stays strictly on your device in your browser. Use the side-by-side ASL diagram and 5-parameter checklist below to self-evaluate your signing form.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Live Camera Feed */}
            <div className="lg:col-span-7 bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Video className="w-4 h-4 text-[var(--signova-primary)]" />
                  <h2 className="font-display font-bold text-base">Live Signing Mirror</h2>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMirrored((m) => !m)}
                    className="min-h-[40px] px-3 py-1.5 rounded-xl border border-[var(--signova-border)] bg-[var(--signova-surface)] text-xs font-semibold inline-flex items-center gap-1.5"
                  >
                    <FlipHorizontal2 className="w-4 h-4" />
                    <span>{mirrored ? 'Mirrored' : 'Unmirrored'}</span>
                  </button>

                  {cameraActive ? (
                    <button
                      type="button"
                      onClick={stopCamera}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--signova-coral)] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <CameraOff className="w-4 h-4" />
                      <span>Turn Off</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={cameraLoading}
                      onClick={startCamera}
                      className="min-h-[40px] px-3.5 py-1.5 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white text-xs font-semibold inline-flex items-center gap-1.5"
                    >
                      <Camera className="w-4 h-4" />
                      <span>{cameraLoading ? 'Requesting...' : 'Turn On Camera'}</span>
                    </button>
                  )}
                </div>
              </div>

              <div className="relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[var(--signova-surface)] border border-[var(--signova-border)] flex items-center justify-center">
                {cameraActive ? (
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className={`w-full h-full object-cover ${mirrored ? '-scale-x-100' : ''}`}
                  />
                ) : (
                  <div className="p-6 text-center max-w-sm space-y-3">
                    <LumiMascot mood="encouraging" size="md" />
                    <p className="font-display font-bold text-base">
                      {cameraError ? 'Camera Unavailable' : 'Ready for Mirror Practice'}
                    </p>
                    <p className="text-xs text-[var(--signova-muted)] leading-relaxed">
                      {cameraError ??
                        'Click “Turn On Camera” to see yourself alongside the target ASL handshape and facial expression cues.'}
                    </p>
                  </div>
                )}

                {/* Picture-in-Picture Target Handshape Overlay */}
                <div className="absolute bottom-3 right-3 rounded-2xl bg-[var(--signova-card)]/95 border border-[var(--signova-border)] p-2.5 shadow-sm flex flex-col items-center">
                  <HandshapeSvg
                    handshapeId={selectedSign.handshapeId}
                    handCount={selectedSign.handCount}
                    movementPattern={selectedSign.movementPattern}
                    palmOrientation={selectedSign.palmOrientation}
                    size={64}
                  />
                  <span className="font-mono-num text-[10px] font-bold">{selectedSign.gloss}</span>
                </div>
              </div>
            </div>

            {/* Target Sign + 5-Parameter Self-Check Rubric */}
            <div className="lg:col-span-5 space-y-5">
              <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-5 space-y-4">
                <div>
                  <label htmlFor="practice-sign-select" className="block text-xs font-semibold text-[var(--signova-muted)] mb-1.5">
                    Target Sign to Practise
                  </label>
                  <select
                    id="practice-sign-select"
                    value={selectedSign.id}
                    onChange={(e) => {
                      setSelectedSignId(e.target.value);
                      setCheckedCriteria([]);
                      setSessionSavedBanner(false);
                    }}
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--signova-bg)] border border-[var(--signova-border)] text-sm font-medium focus:border-[var(--signova-primary)] focus:outline-none"
                  >
                    {ASL_SIGN_LIST.map((sign) => (
                      <option key={sign.id} value={sign.id}>
                        {sign.english} ({sign.gloss}) — Unit {sign.unitNumber}
                      </option>
                    ))}
                  </select>
                </div>

                <SignVisualDiagram sign={selectedSign} compact />
              </div>

              <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-bold text-base">5-Parameter Self-Check</h3>
                  <span className="font-mono-num text-xs text-[var(--signova-muted)]">
                    {checkedCriteria.length}/5 checked
                  </span>
                </div>

                <div className="space-y-2">
                  {SELF_CHECK_CRITERIA.map((item) => {
                    const checked = checkedCriteria.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleCriterion(item.id)}
                        className={`w-full min-h-[48px] p-3 rounded-xl border text-left flex items-start gap-3 transition-colors ${
                          checked
                            ? 'border-[var(--signova-primary)] bg-[var(--signova-primary)]/10'
                            : 'border-[var(--signova-border)] bg-[var(--signova-bg)] hover:border-[var(--signova-primary)]/60'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-5 h-5 mt-0.5 shrink-0 ${
                            checked ? 'text-[var(--signova-primary)]' : 'text-[var(--signova-muted)]'
                          }`}
                        />
                        <div>
                          <p className="text-sm font-semibold">{item.label}</p>
                          <p className="text-xs text-[var(--signova-muted)]">{item.detail}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div>
                  <label htmlFor="self-check-notes" className="block text-xs font-medium text-[var(--signova-muted)] mb-1">
                    Personal reflection note (optional)
                  </label>
                  <input
                    id="self-check-notes"
                    type="text"
                    maxLength={200}
                    value={selfCheckNotes}
                    onChange={(e) => setSelfCheckNotes(e.target.value)}
                    placeholder="e.g. Keep elbow relaxed on THANK-YOU"
                    className="w-full min-h-[44px] px-3 rounded-xl bg-[var(--signova-bg)] border border-[var(--signova-border)] text-sm focus:border-[var(--signova-primary)] focus:outline-none"
                  />
                </div>

                <button
                  type="button"
                  disabled={checkedCriteria.length === 0}
                  onClick={handleSaveSelfCheck}
                  className="w-full min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] disabled:opacity-45 text-white font-semibold text-sm transition-colors"
                >
                  Log Guided Self-Check (+2 min daily goal)
                </button>

                {sessionSavedBanner && (
                  <p className="text-xs font-semibold text-[var(--signova-primary)] text-center" role="status">
                    Self-check logged! +2 minutes added to your daily practice goal.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* SPACED REPETITION MEMORY REVIEW MODE */}
      {mode === 'srs' && (
        <div className="max-w-2xl mx-auto bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-[var(--signova-primary)]">
                Spaced Repetition Recall
              </p>
              <h2 className="font-display text-xl font-bold mt-0.5">
                {dueSignIds.length > 0
                  ? `${dueSignIds.length} sign${dueSignIds.length === 1 ? '' : 's'} due for review`
                  : 'Reinforce your ASL vocabulary'}
              </h2>
            </div>
            <span className="font-mono-num text-xs text-[var(--signova-muted)]">
              Reviewed today: {srsCount}
            </span>
          </div>

          <div className="p-6 rounded-3xl bg-[var(--signova-surface)] border border-[var(--signova-border)] flex flex-col items-center text-center">
            <HandshapeSvg
              handshapeId={currentSrsSign.handshapeId}
              handCount={currentSrsSign.handCount}
              movementPattern={currentSrsSign.movementPattern}
              palmOrientation={currentSrsSign.palmOrientation}
              size={156}
            />
            <p className="text-xs text-[var(--signova-muted)] mt-2">
              Location: {currentSrsSign.location} · Movement: {currentSrsSign.movement}
            </p>
          </div>

          {!srsRevealed ? (
            <button
              type="button"
              onClick={() => setSrsRevealed(true)}
              className="w-full min-h-[50px] rounded-2xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-base transition-colors"
            >
              Reveal Sign & Check Recall
            </button>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[var(--signova-bg)] border border-[var(--signova-border)]">
                <p className="font-mono-num text-xs font-semibold text-[var(--signova-primary)]">
                  GLOSS: {currentSrsSign.gloss}
                </p>
                <p className="font-display text-2xl font-bold mt-0.5">{currentSrsSign.english}</p>
                <p className="text-sm text-[var(--signova-muted)] mt-1.5">
                  {currentSrsSign.explanation}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => handleSrsGrade(false)}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl border border-[var(--signova-coral)] text-[var(--signova-coral)] font-semibold text-sm inline-flex items-center justify-center gap-2 hover:bg-[var(--signova-coral)]/10"
                >
                  <RotateCcw className="w-4 h-4" />
                  <span>Review Soon (1d)</span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSrsGrade(true)}
                  className="min-h-[48px] px-4 py-2.5 rounded-xl bg-[var(--signova-primary)] hover:bg-[var(--signova-primary-hover)] text-white font-semibold text-sm inline-flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Recalled Clearly</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* FINGERSPELLING SANDBOX */}
      {mode === 'fingerspell' && (
        <div className="bg-[var(--signova-card)] border border-[var(--signova-border)] rounded-3xl p-6 sm:p-8 space-y-6">
          <div className="max-w-lg">
            <h2 className="font-display text-xl font-bold">Fingerspelling Name & Word Builder</h2>
            <p className="text-sm text-[var(--signova-muted)] mt-1">
              Type your name or any word (A–Z) to see the authentic ASL manual alphabet sequence.
            </p>
            <input
              type="text"
              value={customWord}
              maxLength={12}
              onChange={(e) => setCustomWord(e.target.value)}
              placeholder="Type a name (e.g. MAYA)"
              aria-label="Enter a word to fingerspell in ASL"
              className="mt-4 w-full min-h-[48px] px-4 rounded-xl bg-[var(--signova-bg)] border border-[var(--signova-border)] font-mono-num uppercase tracking-wider text-base focus:border-[var(--signova-primary)] focus:outline-none"
            />
          </div>

          {cleanLetters.length === 0 ? (
            <p className="text-sm text-[var(--signova-muted)]">
              Enter letters A–Z above to generate fingerspelling diagrams.
            </p>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-3">
              {cleanLetters.map((letter, idx) => {
                const sign = ASL_SIGNS[`alpha-${letter.toLowerCase()}`];
                if (!sign) return null;
                return (
                  <div
                    key={`${letter}-${idx}`}
                    className="rounded-2xl border border-[var(--signova-border)] bg-[var(--signova-surface)] p-3 flex flex-col items-center text-center"
                  >
                    <HandshapeSvg
                      handshapeId={sign.handshapeId}
                      movementPattern={sign.movementPattern}
                      palmOrientation={sign.palmOrientation}
                      size={88}
                    />
                    <span className="font-mono-num text-lg font-bold mt-1">{letter}</span>
                    <span className="text-[11px] text-[var(--signova-muted)]">
                      Palm {sign.palmOrientation}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
