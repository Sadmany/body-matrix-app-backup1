import { useState, useCallback } from 'react';
import { ChevronLeft, ChevronRight, Calculator, SkipForward } from 'lucide-react';
import type { HealthInputs } from '@/lib/calculations';

interface HealthFormProps {
  onCalculate: (inputs: HealthInputs) => void;
  onBack: () => void;
}

type UnitSystem = 'metric' | 'imperial';

export default function HealthForm({ onCalculate, onBack }: HealthFormProps) {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState<'left' | 'right'>('left');

  const [gender, setGender] = useState<'male' | 'female'>('male');
  const [age, setAge] = useState('');
  const [heightUnit, setHeightUnit] = useState<UnitSystem>('metric');
  const [heightCm, setHeightCm] = useState('');
  const [heightFt, setHeightFt] = useState('');
  const [heightIn, setHeightIn] = useState('');
  const [weightUnit, setWeightUnit] = useState<UnitSystem>('metric');
  const [weightKg, setWeightKg] = useState('');
  const [weightLbs, setWeightLbs] = useState('');
  const [activityLevel, setActivityLevel] = useState<HealthInputs['activityLevel']>('moderate');
  const [goal, setGoal] = useState<HealthInputs['goal']>('maintain');
  const [waistUnit, setWaistUnit] = useState<UnitSystem>('metric');
  const [waistCm, setWaistCm] = useState('');
  const [waistIn, setWaistIn] = useState('');
  const [error, setError] = useState('');

  const totalSteps = 7;

  const validate = useCallback((): boolean => {
    setError('');
    if (step === 1) {
      const a = Number(age);
      if (!age || a < 5 || a > 120) { setError('Age must be between 5 and 120.'); return false; }
    }
    if (step === 2) {
      if (heightUnit === 'metric') {
        const h = Number(heightCm);
        if (!heightCm || h < 50 || h > 280) { setError('Height must be between 50 and 280 cm.'); return false; }
      } else {
        const ft = Number(heightFt); const inch = Number(heightIn || 0);
        const totalCm = (ft * 30.48) + (inch * 2.54);
        if (!heightFt || totalCm < 50 || totalCm > 280) { setError('Enter a valid height.'); return false; }
      }
    }
    if (step === 3) {
      if (weightUnit === 'metric') {
        const w = Number(weightKg);
        if (!weightKg || w < 10 || w > 500) { setError('Weight must be between 10 and 500 kg.'); return false; }
      } else {
        const w = Number(weightLbs) * 0.453592;
        if (!weightLbs || w < 10 || w > 500) { setError('Enter a valid weight.'); return false; }
      }
    }
    return true;
  }, [step, age, heightUnit, heightCm, heightFt, heightIn, weightUnit, weightKg, weightLbs]);

  const next = () => {
    if (!validate()) return;
    setDirection('left');
    setStep(s => Math.min(s + 1, totalSteps - 1));
  };

  const back = () => {
    setError('');
    setDirection('right');
    if (step === 0) { onBack(); return; }
    setStep(s => s - 1);
  };

  const handleCalculate = () => {
    if (!validate()) return;
    const finalHeightCm = heightUnit === 'metric' ? Number(heightCm) : (Number(heightFt) * 30.48 + Number(heightIn || 0) * 2.54);
    const finalWeightKg = weightUnit === 'metric' ? Number(weightKg) : Number(weightLbs) * 0.453592;
    let finalWaist: number | undefined;
    if (waistCm || waistIn) {
      finalWaist = waistUnit === 'metric' ? Number(waistCm) : Number(waistIn) * 2.54;
      if (!finalWaist || finalWaist <= 0) finalWaist = undefined;
    }
    onCalculate({
      gender, age: Number(age), heightCm: finalHeightCm, weightKg: finalWeightKg,
      activityLevel, goal, waistCm: finalWaist,
    });
  };

  const activities = [
    { value: 'sedentary', label: 'Sedentary', desc: 'Little or no exercise' },
    { value: 'light', label: 'Light', desc: '1–3 days/week' },
    { value: 'moderate', label: 'Moderate', desc: '3–5 days/week' },
    { value: 'active', label: 'Active', desc: '6–7 days/week' },
    { value: 'very_active', label: 'Very Active', desc: 'Physical job or 2x/day' },
  ] as const;

  const goals = [
    { value: 'lose', label: 'Lose Fat', emoji: '🔥' },
    { value: 'maintain', label: 'Maintain', emoji: '⚖️' },
    { value: 'gain', label: 'Gain Muscle', emoji: '💪' },
  ] as const;

  const UnitToggle = ({ value, onChange }: { value: UnitSystem; onChange: (v: UnitSystem) => void }) => (
    <div className="flex gap-1 bg-secondary rounded-lg p-1 w-fit mx-auto mb-4">
      {(['metric', 'imperial'] as const).map(u => (
        <button key={u} onClick={() => onChange(u)}
          className={`px-4 py-1.5 rounded-md text-sm font-medium transition-all duration-150 ${value === u ? 'bg-primary text-primary-foreground' : 'text-muted-foreground hover:text-foreground'}`}>
          {u === 'metric' ? 'Metric' : 'Imperial'}
        </button>
      ))}
    </div>
  );

  const animClass = direction === 'left' ? 'animate-slide-left' : 'animate-slide-right';

  const steps = [
    // Step 0: Gender
    <div key="gender" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">What's your gender?</h2>
      <div className="flex gap-4 justify-center">
        {(['male', 'female'] as const).map(g => (
          <button key={g} onClick={() => setGender(g)}
            className={`px-8 py-4 rounded-xl font-semibold text-lg transition-all duration-150 active:scale-95 min-h-[44px] ${gender === g ? 'bg-primary text-primary-foreground btn-glow' : 'glass-card text-foreground hover:border-primary/40'}`}>
            {g === 'male' ? '♂ Male' : '♀ Female'}
          </button>
        ))}
      </div>
    </div>,

    // Step 1: Age
    <div key="age" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">How old are you?</h2>
      <input type="number" value={age} onChange={e => setAge(e.target.value)} placeholder="25"
        className="w-32 mx-auto block text-center text-3xl font-mono font-bold bg-secondary border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" />
      <p className="text-sm text-muted-foreground">Years</p>
    </div>,

    // Step 2: Height
    <div key="height" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">What's your height?</h2>
      <UnitToggle value={heightUnit} onChange={setHeightUnit} />
      {heightUnit === 'metric' ? (
        <div className="flex items-end justify-center gap-2">
          <input type="number" value={heightCm} onChange={e => setHeightCm(e.target.value)} placeholder="170"
            className="w-28 text-center text-3xl font-mono font-bold bg-secondary border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" />
          <span className="text-muted-foreground pb-3">cm</span>
        </div>
      ) : (
        <div className="flex items-end justify-center gap-3">
          <div className="flex items-end gap-1">
            <input type="number" value={heightFt} onChange={e => setHeightFt(e.target.value)} placeholder="5"
              className="w-20 text-center text-3xl font-mono font-bold bg-secondary border border-border rounded-xl py-3 px-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" />
            <span className="text-muted-foreground pb-3">ft</span>
          </div>
          <div className="flex items-end gap-1">
            <input type="number" value={heightIn} onChange={e => setHeightIn(e.target.value)} placeholder="8"
              className="w-20 text-center text-3xl font-mono font-bold bg-secondary border border-border rounded-xl py-3 px-2 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" />
            <span className="text-muted-foreground pb-3">in</span>
          </div>
        </div>
      )}
    </div>,

    // Step 3: Weight
    <div key="weight" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">What's your weight?</h2>
      <UnitToggle value={weightUnit} onChange={setWeightUnit} />
      <div className="flex items-end justify-center gap-2">
        <input type="number"
          value={weightUnit === 'metric' ? weightKg : weightLbs}
          onChange={e => weightUnit === 'metric' ? setWeightKg(e.target.value) : setWeightLbs(e.target.value)}
          placeholder={weightUnit === 'metric' ? '70' : '154'}
          className="w-28 text-center text-3xl font-mono font-bold bg-secondary border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" />
        <span className="text-muted-foreground pb-3">{weightUnit === 'metric' ? 'kg' : 'lbs'}</span>
      </div>
    </div>,

    // Step 4: Activity
    <div key="activity" className={`space-y-4 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">Activity Level?</h2>
      <div className="space-y-2 max-w-sm mx-auto">
        {activities.map(a => (
          <button key={a.value} onClick={() => setActivityLevel(a.value)}
            className={`w-full text-left px-4 py-3 rounded-xl transition-all duration-150 active:scale-95 min-h-[44px] ${activityLevel === a.value ? 'bg-primary text-primary-foreground btn-glow' : 'glass-card text-foreground hover:border-primary/40'}`}>
            <span className="font-semibold">{a.label}</span>
            <span className="text-sm opacity-75 ml-2">— {a.desc}</span>
          </button>
        ))}
      </div>
    </div>,

    // Step 5: Goal
    <div key="goal" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">What's your goal?</h2>
      <div className="flex flex-wrap gap-3 justify-center">
        {goals.map(g => (
          <button key={g.value} onClick={() => setGoal(g.value)}
            className={`px-6 py-4 rounded-xl font-semibold text-lg transition-all duration-150 active:scale-95 min-h-[44px] ${goal === g.value ? 'bg-primary text-primary-foreground btn-glow' : 'glass-card text-foreground hover:border-primary/40'}`}>
            <span className="mr-2">{g.emoji}</span>{g.label}
          </button>
        ))}
      </div>
    </div>,

    // Step 6: Waist
    <div key="waist" className={`space-y-6 text-center ${animClass}`}>
      <h2 className="font-heading text-xl sm:text-2xl font-bold text-foreground">Waist Size <span className="text-muted-foreground text-base">(optional)</span></h2>
      <UnitToggle value={waistUnit} onChange={setWaistUnit} />
      <div className="flex items-end justify-center gap-2">
        <input type="number"
          value={waistUnit === 'metric' ? waistCm : waistIn}
          onChange={e => waistUnit === 'metric' ? setWaistCm(e.target.value) : setWaistIn(e.target.value)}
          placeholder={waistUnit === 'metric' ? '80' : '32'}
          className="w-28 text-center text-3xl font-mono font-bold bg-secondary border border-border rounded-xl py-3 px-4 text-foreground focus:outline-none focus:ring-2 focus:ring-primary transition-all" />
        <span className="text-muted-foreground pb-3">{waistUnit === 'metric' ? 'cm' : 'in'}</span>
      </div>
    </div>,
  ];

  const isLastStep = step === totalSteps - 1;

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-8">
      {/* Progress bar */}
      <div className="w-full max-w-md mb-8">
        <div className="flex justify-between text-xs text-muted-foreground mb-2">
          <span>Step {step + 1} of {totalSteps}</span>
          <span>{Math.round(((step + 1) / totalSteps) * 100)}%</span>
        </div>
        <div className="h-1.5 bg-secondary rounded-full overflow-hidden">
          <div className="h-full bg-primary rounded-full transition-all duration-500 ease-out"
            style={{ width: `${((step + 1) / totalSteps) * 100}%` }} />
        </div>
      </div>

      {/* Step content */}
      <div className="w-full max-w-md min-h-[280px] flex flex-col justify-center">
        {steps[step]}
        {error && <p className="text-destructive text-sm text-center mt-3">{error}</p>}
      </div>

      {/* Navigation */}
      <div className="flex gap-3 mt-8 w-full max-w-md">
        <button onClick={back}
          className="flex items-center gap-1 px-5 py-3 rounded-xl border border-border text-foreground font-medium transition-all duration-150 hover:border-primary/40 active:scale-95 min-h-[44px]">
          <ChevronLeft className="w-4 h-4" /> Back
        </button>
        <div className="flex-1" />
        {isLastStep && (
          <button onClick={() => { setWaistCm(''); setWaistIn(''); handleCalculate(); }}
            className="flex items-center gap-1 px-5 py-3 rounded-xl border border-border text-muted-foreground font-medium transition-all duration-150 hover:border-primary/40 active:scale-95 min-h-[44px]">
            <SkipForward className="w-4 h-4" /> Skip
          </button>
        )}
        <button onClick={isLastStep ? handleCalculate : next}
          className="flex items-center gap-1 px-6 py-3 rounded-xl bg-primary text-primary-foreground font-semibold transition-all duration-150 btn-glow hover:brightness-110 active:scale-95 min-h-[44px]">
          {isLastStep ? <><Calculator className="w-4 h-4" /> Calculate</> : <>Next <ChevronRight className="w-4 h-4" /></>}
        </button>
      </div>
    </div>
  );
}
