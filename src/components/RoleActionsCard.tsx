import React from 'react';
import { CheckCircle2, Lock } from 'lucide-react';
import { actionsFor, restrictedActionsFor, ROLE_LABEL } from '../domain/roles';
import { CitizenRole, Language } from '../types/vida';

interface RoleActionsCardProps {
  role: CitizenRole;
  language: Language;
}

/** Muestra qué puede y qué no puede hacer el perfil con sesión iniciada. */
export const RoleActionsCard: React.FC<RoleActionsCardProps> = ({ role, language }) => {
  const es = language === 'es';
  const allowed = actionsFor(role);
  const restricted = restrictedActionsFor(role);

  return (
    <section
      aria-label={es ? 'Acciones de mi perfil' : 'My profile actions'}
      data-testid="role-actions"
      className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-3.5 space-y-2.5"
    >
      <h3 className="text-xs font-bold text-slate-900 dark:text-slate-100">
        {es ? `Qué puedo hacer como ${ROLE_LABEL[role].es}` : `What I can do as a ${ROLE_LABEL[role].en}`}
      </h3>
      <ul className="space-y-1.5">
        {allowed.map((a) => (
          <li key={a.id} className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-300">
            <CheckCircle2 className="w-3.5 h-3.5 mt-0.5 shrink-0 text-emerald-600" aria-hidden />
            <span className="flex-1">{es ? a.es : a.en}</span>
            <span
              className={`shrink-0 px-1.5 py-0.5 rounded text-[10px] font-mono font-semibold ${
                a.sprint === 1
                  ? 'bg-emerald-50 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300'
                  : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
              }`}
            >
              {a.hu}
            </span>
          </li>
        ))}
      </ul>
      {restricted.length > 0 && (
        <ul className="space-y-1.5 pt-2 border-t border-slate-100 dark:border-slate-800">
          {restricted.map((a) => (
            <li key={a.id} className="flex items-start gap-2 text-xs text-slate-500 dark:text-slate-400">
              <Lock className="w-3.5 h-3.5 mt-0.5 shrink-0" aria-hidden />
              <span className="flex-1">
                <span className="line-through">{es ? a.es : a.en}</span>
                <span className="block text-[11px]">{es ? a.restrictionEs : a.restrictionEn}</span>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
};
