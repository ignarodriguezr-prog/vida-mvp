import React, { useState } from 'react';
import { Award, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import { Language } from '../types/vida';

interface GuidePictogramsProps {
  language: Language;
  certified: boolean;
  onCertify: () => void;
}

export const PHASES = [
  {
    id: 'before',
    titleEs: '1. Antes del incendio (Prevención)',
    titleEn: '1. Before a Wildfire (Prevention)',
    items: [
      {
        es: 'Despeja pastizales y ramas a 10 m alrededor de tu vivienda.',
        en: 'Clear dry brush and branches within 10 m around your home.',
        icon: (
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <rect width="36" height="36" rx="8" className="fill-emerald-100 dark:fill-emerald-950" />
            <path d="M9 24 L18 12 L27 24 Z" className="fill-emerald-700 dark:fill-emerald-400" />
            <rect x="16" y="24" width="4" height="5" className="fill-emerald-900 dark:fill-emerald-200" />
          </svg>
        ),
      },
      {
        es: 'Prepara tu mochila de emergencia (agua, mascarilla N95, linterna y documentos).',
        en: 'Pack your emergency kit (water, N95 masks, flashlight, and IDs).',
        icon: (
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <rect width="36" height="36" rx="8" className="fill-emerald-100 dark:fill-emerald-950" />
            <rect x="11" y="12" width="14" height="16" rx="3" className="fill-emerald-700 dark:fill-emerald-400" />
            <path d="M14 12 V9 H22 V12" fill="none" stroke="currentColor" strokeWidth="2" className="text-emerald-800 dark:text-emerald-200" />
          </svg>
        ),
      },
      {
        es: 'Identifica las dos Zonas Seguras de tu comuna en el mapa offline de V.I.D.A.',
        en: 'Identify the two Safe Zones in your commune on the offline V.I.D.A. map.',
        icon: (
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <rect width="36" height="36" rx="8" className="fill-emerald-100 dark:fill-emerald-950" />
            <circle cx="18" cy="16" r="5" className="fill-emerald-700 dark:fill-emerald-400" />
            <path d="M18 28 L13 18 H23 Z" className="fill-emerald-700 dark:fill-emerald-400" />
          </svg>
        ),
      },
    ],
  },
  {
    id: 'during',
    titleEs: '2. Durante la alerta (Evacuación)',
    titleEn: '2. During Alert (Evacuation)',
    items: [
      {
        es: 'Corta suministro de gas y electricidad antes de salir de la vivienda.',
        en: 'Shut off gas and electricity mains before leaving your home.',
        icon: (
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <rect width="36" height="36" rx="8" className="fill-amber-100 dark:fill-amber-950" />
            <path d="M19 8 L12 19 H18 L16 28 L25 16 H19 Z" className="fill-amber-600 dark:fill-amber-400" />
          </svg>
        ),
      },
      {
        es: 'Sigue la ruta verde guiada en V.I.D.A. y nunca cruces hacia quebradas con humo.',
        en: 'Follow the green guided route in V.I.D.A. and never enter smoke-filled ravines.',
        icon: (
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <rect width="36" height="36" rx="8" className="fill-amber-100 dark:fill-amber-950" />
            <path d="M10 25 Q18 18 26 11" fill="none" stroke="currentColor" strokeWidth="3" className="text-amber-700 dark:text-amber-400" />
            <polygon points="27,10 20,11 25,16" className="fill-amber-700 dark:fill-amber-400" />
          </svg>
        ),
      },
    ],
  },
  {
    id: 'trapped',
    titleEs: '3. Si el fuego te alcanza (Supervivencia)',
    titleEn: '3. If Fire Reaches You (Survival)',
    items: [
      {
        es: 'Cubre nariz y boca con paño húmedo y busca terreno despejado sin vegetación.',
        en: 'Cover nose and mouth with a damp cloth and seek bare ground away from brush.',
        icon: (
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <rect width="36" height="36" rx="8" className="fill-red-100 dark:fill-red-950" />
            <path d="M18 9 C22 15, 25 18, 25 22 A7 7 0 0 1 11 22 C11 18, 14 15, 18 9 Z" className="fill-red-600 dark:fill-red-400" />
          </svg>
        ),
      },
      {
        es: 'Emite "Necesito ayuda" en la Red Vecinal Bluetooth Mesh para geolocalización cercana.',
        en: 'Broadcast "I need help" on Bluetooth Mesh so nearby neighbors and responders locate you.',
        icon: (
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <rect width="36" height="36" rx="8" className="fill-red-100 dark:fill-red-950" />
            <circle cx="18" cy="18" r="3" className="fill-red-600 dark:fill-red-400" />
            <circle cx="18" cy="18" r="8" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-red-500" />
            <circle cx="18" cy="18" r="12" fill="none" stroke="currentColor" strokeWidth="1.2" strokeDasharray="3 2" className="text-red-400" />
          </svg>
        ),
      },
    ],
  },
  {
    id: 'after',
    titleEs: '4. Después de evacuar (Retorno seguro)',
    titleEn: '4. After Evacuation (Safe Return)',
    items: [
      {
        es: 'Marca "Estoy a salvo" para liberar recursos de rescate hacia otras familias.',
        en: 'Tap "I am safe" so rescue teams focus on households still in danger.',
        icon: (
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <rect width="36" height="36" rx="8" className="fill-sky-100 dark:fill-sky-950" />
            <path d="M11 18 L16 23 L26 13" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" className="text-sky-700 dark:text-sky-400" />
          </svg>
        ),
      },
      {
        es: 'No retornes a tu vivienda hasta que SENAPRED y Bomberos confirmen foco controlado.',
        en: 'Do not return home until SENAPRED and Firefighters confirm the area is safe.',
        icon: (
          <svg viewBox="0 0 36 36" className="w-8 h-8 shrink-0">
            <rect width="36" height="36" rx="8" className="fill-sky-100 dark:fill-sky-950" />
            <path d="M10 19 L18 11 L26 19 V27 H10 Z" fill="none" stroke="currentColor" strokeWidth="2" className="text-sky-700 dark:text-sky-400" />
          </svg>
        ),
      },
    ],
  },
];

const QUIZ = [
  {
    qEs: '¿Qué indica la condición crítica 30-30-30?',
    qEn: 'What does the critical 30-30-30 condition indicate?',
    optionsEs: ['Temp ≥ 30°C, Humedad ≤ 30% y Viento ≥ 30 km/h', '30 minutos para evacuar a 30 km'],
    optionsEn: ['Temp ≥ 30°C, Humidity ≤ 30%, Wind ≥ 30 km/h', '30 minutes to evacuate 30 km'],
    correct: 0,
  },
  {
    qEs: 'Si se cae internet móvil durante un incendio, ¿cómo alerta y comunica V.I.D.A.?',
    qEn: 'If cellular internet drops during a wildfire, how does V.I.D.A. alert and communicate?',
    optionsEs: ['Solo por correo electrónico', 'Cell Broadcast (SAE), FM/RDS, mapas offline y Bluetooth Mesh'],
    optionsEn: ['Only via email', 'Cell Broadcast (SAE), FM/RDS, offline maps, and Bluetooth Mesh'],
    correct: 1,
  },
  {
    qEs: '¿Cuál es el número directo de Bomberos de Chile?',
    qEn: 'What is the direct emergency number for Firefighters in Chile?',
    optionsEs: ['132', '911'],
    optionsEn: ['132', '911'],
    correct: 0,
  },
];

export const GuidePictograms: React.FC<GuidePictogramsProps> = ({
  language,
  certified,
  onCertify,
}) => {
  const [openPhase, setOpenPhase] = useState<string>('before');
  const [showQuiz, setShowQuiz] = useState(false);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [quizError, setQuizError] = useState(false);

  const handleSubmitQuiz = () => {
    const allCorrect = QUIZ.every((item, idx) => answers[idx] === item.correct);
    if (allCorrect) {
      setQuizError(false);
      onCertify();
      setShowQuiz(false);
    } else {
      setQuizError(true);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        {PHASES.map((phase) => {
          const isOpen = openPhase === phase.id;
          return (
            <div
              key={phase.id}
              className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden"
            >
              <button
                type="button"
                onClick={() => setOpenPhase(isOpen ? '' : phase.id)}
                className="w-full flex items-center justify-between px-3.5 py-3 text-left text-sm font-semibold text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors min-h-[44px]"
              >
                <span>{language === 'es' ? phase.titleEs : phase.titleEn}</span>
                {isOpen ? <ChevronUp className="w-4 h-4 shrink-0" /> : <ChevronDown className="w-4 h-4 shrink-0" />}
              </button>
              {isOpen && (
                <div className="px-3.5 pb-3.5 pt-1 space-y-2.5 border-t border-slate-100 dark:border-slate-800">
                  {phase.items.map((item, idx) => (
                    <div key={idx} className="flex items-start gap-3">
                      {item.icon}
                      <p className="text-xs leading-relaxed text-slate-700 dark:text-slate-300 pt-0.5">
                        {language === 'es' ? item.es : item.en}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Micro-course Certification Card */}
      <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-700 dark:text-emerald-400 shrink-0" />
            <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              {language === 'es' ? 'Micro-curso de certificación ciudadana' : 'Citizen Readiness Micro-Course'}
            </h4>
          </div>
          {certified && (
            <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
              {language === 'es' ? 'Certificado' : 'Certified'}
            </span>
          )}
        </div>

        {!showQuiz ? (
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs text-slate-600 dark:text-slate-400">
              {certified
                ? language === 'es'
                  ? 'Has completado la capacitación preventiva obligatoria V.I.D.A.'
                  : 'You have completed mandatory V.I.D.A. preparedness training.'
                : language === 'es'
                ? 'Responde 3 preguntas rápidas para certificar tu preparación ante emergencias.'
                : 'Answer 3 quick questions to certify your emergency preparedness.'}
            </p>
            <button
              type="button"
              onClick={() => setShowQuiz(true)}
              className="shrink-0 px-3 py-2 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors min-h-[40px]"
            >
              {certified
                ? language === 'es'
                  ? 'Repasar'
                  : 'Review'
                : language === 'es'
                ? 'Rendir evaluación'
                : 'Start quiz'}
            </button>
          </div>
        ) : (
          <div className="space-y-3 pt-1">
            {QUIZ.map((q, qIdx) => (
              <div key={qIdx} className="space-y-1.5">
                <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                  {qIdx + 1}. {language === 'es' ? q.qEs : q.qEn}
                </p>
                <div className="space-y-1">
                  {(language === 'es' ? q.optionsEs : q.optionsEn).map((opt, oIdx) => (
                    <label
                      key={oIdx}
                      className={`flex items-center gap-2 p-2 rounded-lg border text-xs cursor-pointer transition-colors ${
                        answers[qIdx] === oIdx
                          ? 'border-emerald-600 bg-emerald-50 dark:bg-emerald-950/50 text-slate-900 dark:text-slate-100'
                          : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name={`quiz-${qIdx}`}
                        checked={answers[qIdx] === oIdx}
                        onChange={() => setAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))}
                        className="text-emerald-700"
                      />
                      <span>{opt}</span>
                    </label>
                  ))}
                </div>
              </div>
            ))}
            {quizError && (
              <p className="text-xs font-medium text-red-600 dark:text-red-400">
                {language === 'es'
                  ? 'Revisa tus respuestas e intenta nuevamente.'
                  : 'Please review your answers and try again.'}
              </p>
            )}
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={handleSubmitQuiz}
                className="flex-1 py-2.5 px-3 rounded-lg bg-emerald-800 hover:bg-emerald-700 text-white text-xs font-semibold transition-colors min-h-[44px]"
              >
                {language === 'es' ? 'Validar respuestas' : 'Submit answers'}
              </button>
              <button
                type="button"
                onClick={() => setShowQuiz(false)}
                className="py-2.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-medium text-slate-700 dark:text-slate-300 min-h-[44px]"
              >
                {language === 'es' ? 'Cancelar' : 'Cancel'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
