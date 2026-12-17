import React from 'react';
import { ClipboardCheck, RotateCcw } from 'lucide-react';
import { DemoProgress, isVerified, SPRINT1_CHECKS, summarize } from '../domain/acceptance';
import { CitizenRole, Language } from '../types/vida';

interface AcceptanceChecklistProps {
  progress: DemoProgress;
  language: Language;
  onReset: () => void;
}

const ROLE_SHORT: Record<CitizenRole, { label: string; on: string }> = {
  resident: { label: 'R', on: 'bg-[#0F69B4] text-white border-[#0F69B4]' },
  visitor: { label: 'V', on: 'bg-violet-600 text-white border-violet-600' },
};

/**
 * Panel de la demostración: se marca solo a medida que se usan las funciones
 * con cada perfil (R = residente, V = visitante).
 */
export const AcceptanceChecklist: React.FC<AcceptanceChecklistProps> = ({ progress, language, onReset }) => {
  const es = language === 'es';
  const { done, total } = summarize(progress);

  return (
    <section
      data-testid="acceptance-checklist"
      aria-label={es ? 'Verificación de criterios de aceptación' : 'Acceptance criteria check'}
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-3"
    >
      <div className="flex items-start justify-between gap-2">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
            <ClipboardCheck className="w-4 h-4 text-emerald-700 dark:text-emerald-400" />
            {es ? 'Criterios de aceptación · Sprint 1' : 'Acceptance criteria · Sprint 1'}
          </h2>
          <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
            {es
              ? 'Se marcan solos al usar la app. R = Residente · V = Visitante.'
              : 'They tick themselves as you use the app. R = Resident · V = Visitor.'}
          </p>
        </div>
        <div className="text-right shrink-0">
          <div className="text-base font-bold font-mono tabular-nums text-slate-900 dark:text-white" data-testid="acceptance-score">
            {done}/{total}
          </div>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
          >
            <RotateCcw className="w-3 h-3" />
            {es ? 'Reiniciar' : 'Reset'}
          </button>
        </div>
      </div>

      <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
        <div className="h-full bg-emerald-600 transition-all" style={{ width: `${(done / total) * 100}%` }} />
      </div>

      <div className="space-y-2.5">
        {SPRINT1_CHECKS.map((story) => (
          <div key={story.hu} className="space-y-1">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              <span className="font-mono text-emerald-700 dark:text-emerald-400">{story.hu}</span>{' '}
              {es ? story.titleEs : story.titleEn}
            </div>
            <ul className="space-y-0.5">
              {story.criteria.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-2 text-[11px] text-slate-600 dark:text-slate-400">
                  <span>{es ? c.es : c.en}</span>
                  <span className="flex gap-1 shrink-0">
                    {(['resident', 'visitor'] as const).map((role) => {
                      const applies = c.roles.includes(role);
                      const ok = isVerified(progress, role, c);
                      return (
                        <span
                          key={role}
                          title={role}
                          aria-label={`${role} ${!applies ? 'n/a' : ok ? 'ok' : 'pendiente'}`}
                          className={`w-5 h-5 rounded border text-[10px] font-bold flex items-center justify-center ${
                            !applies
                              ? 'border-transparent text-slate-300 dark:text-slate-600'
                              : ok
                              ? ROLE_SHORT[role].on
                              : 'border-slate-300 dark:border-slate-700 text-slate-400'
                          }`}
                        >
                          {applies ? ROLE_SHORT[role].label : '–'}
                        </span>
                      );
                    })}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
};
