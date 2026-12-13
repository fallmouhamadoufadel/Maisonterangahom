import React, { useEffect, useId, useRef, useState } from 'react';
import { ConfirmationResult, RecaptchaVerifier } from 'firebase/auth';
import { Mail, Phone, ShieldCheck } from 'lucide-react';
import {
  confirmPhoneOtp,
  createPhoneRecaptcha,
  formatFirebaseAuthError,
  loginWithEmail,
  registerWithEmail,
  resetPasswordEmail,
  sendPhoneOtp,
  signInWithGoogle,
} from '../firebase';
import { SCHEMA_CONSTRAINTS } from '../types';

type AuthTab = 'phone' | 'email';

interface AuthPanelProps {
  compact?: boolean;
  onAuthenticated?: () => void;
}

export const AuthPanel: React.FC<AuthPanelProps> = ({
  compact = false,
  onAuthenticated,
}) => {
  const [tab, setTab] = useState<AuthTab>('phone');

  // Phone Auth state
  const [phoneInput, setPhoneInput] = useState('+221 ');
  const [otpInput, setOtpInput] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<ConfirmationResult | null>(null);
  const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
  const recaptchaContainerId = useId().replace(/:/g, '_');

  // Email/Password state
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [fullName, setFullName] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');

  // Shared UI state
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  useEffect(() => {
    return () => {
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
    };
  }, []);

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    if (phoneInput.replace(/\D/g, '').length < 9) {
      setErrorMsg('Saisissez un numéro de téléphone sénégalais valide (ex : +221 77 123 45 67).');
      return;
    }

    setBusy(true);
    try {
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
      const verifier = createPhoneRecaptcha(`recaptcha_${recaptchaContainerId}`);
      recaptchaRef.current = verifier;
      const result = await sendPhoneOtp(phoneInput, verifier);
      setConfirmationResult(result);
      setInfoMsg('Un code de vérification à 6 chiffres vient d’être envoyé par SMS.');
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
      if (recaptchaRef.current) {
        recaptchaRef.current.clear();
        recaptchaRef.current = null;
      }
    } finally {
      setBusy(false);
    }
  };

  const handleConfirmOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!confirmationResult) return;
    setErrorMsg('');
    setInfoMsg('');
    if (otpInput.trim().length < 6) {
      setErrorMsg('Veuillez saisir le code SMS à 6 chiffres.');
      return;
    }
    setBusy(true);
    try {
      await confirmPhoneOtp(confirmationResult, otpInput);
      onAuthenticated?.();
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleEmailAuth = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    if (!SCHEMA_CONSTRAINTS.EMAIL_PATTERN.test(emailInput.trim())) {
      setErrorMsg('Veuillez saisir une adresse e-mail valide.');
      return;
    }
    if (passwordInput.length < 6) {
      setErrorMsg('Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }

    setBusy(true);
    try {
      if (isRegisterMode) {
        if (fullName.trim().length < 2) {
          setErrorMsg('Veuillez saisir votre nom complet.');
          setBusy(false);
          return;
        }
        await registerWithEmail(fullName, emailInput, passwordInput);
        setInfoMsg(
          'Compte créé ! Un lien de vérification a été envoyé à votre adresse e-mail.',
        );
      } else {
        await loginWithEmail(emailInput, passwordInput);
      }
      onAuthenticated?.();
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleResetPassword = async () => {
    setErrorMsg('');
    setInfoMsg('');
    if (!SCHEMA_CONSTRAINTS.EMAIL_PATTERN.test(emailInput.trim())) {
      setErrorMsg('Entrez d’abord votre adresse e-mail pour recevoir le lien de réinitialisation.');
      return;
    }
    setBusy(true);
    try {
      await resetPasswordEmail(emailInput);
      setInfoMsg('Un e-mail de réinitialisation de mot de passe vient de vous être envoyé.');
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const handleGoogle = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      await signInWithGoogle();
      onAuthenticated?.();
    } catch (err) {
      setErrorMsg(formatFirebaseAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div
      className={`bg-[#F5EFE6] border border-[#E6DDD0] rounded-2xl ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-7'
      } space-y-4`}
    >
      <div className={compact ? 'text-left' : 'text-center'}>
        {!compact && (
          <ShieldCheck className="w-9 h-9 text-[#1E4635] mx-auto mb-3" strokeWidth={1.5} />
        )}
        <h3
          className={`font-editorial font-semibold text-[#1F1E1C] ${
            compact ? 'text-xl' : 'text-2xl mb-1'
          }`}
        >
          {compact
            ? 'Connectez-vous pour suivre votre commande'
            : 'Votre compte Maison Teranga'}
        </h3>
        <p className="text-xs sm:text-sm text-[#5F5B54] leading-relaxed">
          Connexion sécurisée par téléphone (SMS), e-mail ou Google pour suivre vos livraisons et enregistrer votre adresse.
        </p>
      </div>

      {/* Sélecteur Téléphone / E-mail */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-[#EAE1D3] rounded-xl">
        <button
          type="button"
          onClick={() => {
            setTab('phone');
            setErrorMsg('');
            setInfoMsg('');
          }}
          className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
            tab === 'phone'
              ? 'bg-[#FAF8F4] text-[#1E4635]'
              : 'text-[#5F5B54] hover:text-[#1F1E1C]'
          }`}
        >
          <Phone className="w-3.5 h-3.5" />
          <span>Téléphone</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setTab('email');
            setErrorMsg('');
            setInfoMsg('');
          }}
          className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors ${
            tab === 'email'
              ? 'bg-[#FAF8F4] text-[#1E4635]'
              : 'text-[#5F5B54] hover:text-[#1F1E1C]'
          }`}
        >
          <Mail className="w-3.5 h-3.5" />
          <span>E-mail</span>
        </button>
      </div>

      {/* Formulaire Téléphone */}
      {tab === 'phone' && (
        <div className="space-y-3">
          {!confirmationResult ? (
            <form onSubmit={handleSendOtp} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#1F1E1C] mb-1">
                  Numéro de téléphone (+221)
                </label>
                <input
                  type="tel"
                  required
                  value={phoneInput}
                  onChange={(e) => setPhoneInput(e.target.value)}
                  placeholder="+221 77 123 45 67"
                  className="w-full min-h-[42px] px-3.5 py-2 bg-[#FAF8F4] border border-[#D8CEC0] rounded-lg text-sm tabular-nums focus:outline-none focus:border-[#1E4635]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#1E4635] hover:bg-[#163528] disabled:opacity-60 text-[#FAF8F4] text-sm font-semibold rounded-lg transition-colors"
              >
                {busy ? 'Envoi du SMS...' : 'Recevoir le code par SMS'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleConfirmOtp} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#1F1E1C] mb-1">
                  Code de vérification reçu par SMS
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  required
                  value={otpInput}
                  onChange={(e) => setOtpInput(e.target.value)}
                  placeholder="123456"
                  className="w-full min-h-[42px] px-3.5 py-2 bg-[#FAF8F4] border border-[#D8CEC0] rounded-lg text-sm tracking-widest tabular-nums focus:outline-none focus:border-[#1E4635]"
                />
              </div>
              <button
                type="submit"
                disabled={busy}
                className="w-full min-h-[44px] px-4 py-2.5 bg-[#1E4635] hover:bg-[#163528] disabled:opacity-60 text-[#FAF8F4] text-sm font-semibold rounded-lg transition-colors"
              >
                {busy ? 'Vérification...' : 'Valider le code SMS'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setConfirmationResult(null);
                  setOtpInput('');
                  setInfoMsg('');
                }}
                className="w-full text-xs text-[#5F5B54] hover:text-[#1F1E1C] underline"
              >
                Modifier le numéro de téléphone
              </button>
            </form>
          )}
          <div id={`recaptcha_${recaptchaContainerId}`} />
        </div>
      )}

      {/* Formulaire E-mail / Mot de passe */}
      {tab === 'email' && (
        <form onSubmit={handleEmailAuth} className="space-y-3">
          {isRegisterMode && (
            <div>
              <label className="block text-xs font-semibold text-[#1F1E1C] mb-1">
                Nom complet
              </label>
              <input
                type="text"
                required
                maxLength={SCHEMA_CONSTRAINTS.DISPLAY_NAME_MAX}
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Ex : Fatou Kiné Diop"
                className="w-full min-h-[42px] px-3.5 py-2 bg-[#FAF8F4] border border-[#D8CEC0] rounded-lg text-sm focus:outline-none focus:border-[#1E4635]"
              />
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#1F1E1C] mb-1">
              Adresse e-mail
            </label>
            <input
              type="email"
              required
              maxLength={SCHEMA_CONSTRAINTS.EMAIL_MAX}
              value={emailInput}
              onChange={(e) => setEmailInput(e.target.value)}
              placeholder="exemple@domaine.sn"
              className="w-full min-h-[42px] px-3.5 py-2 bg-[#FAF8F4] border border-[#D8CEC0] rounded-lg text-sm focus:outline-none focus:border-[#1E4635]"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-xs font-semibold text-[#1F1E1C]">
                Mot de passe
              </label>
              {!isRegisterMode && (
                <button
                  type="button"
                  onClick={() => void handleResetPassword()}
                  className="text-[11px] text-[#1E4635] hover:underline"
                >
                  Mot de passe oublié ?
                </button>
              )}
            </div>
            <input
              type="password"
              required
              minLength={6}
              value={passwordInput}
              onChange={(e) => setPasswordInput(e.target.value)}
              placeholder="Minimum 6 caractères"
              className="w-full min-h-[42px] px-3.5 py-2 bg-[#FAF8F4] border border-[#D8CEC0] rounded-lg text-sm focus:outline-none focus:border-[#1E4635]"
            />
          </div>

          <button
            type="submit"
            disabled={busy}
            className="w-full min-h-[44px] px-4 py-2.5 bg-[#1E4635] hover:bg-[#163528] disabled:opacity-60 text-[#FAF8F4] text-sm font-semibold rounded-lg transition-colors"
          >
            {busy
              ? 'Patientez...'
              : isRegisterMode
                ? 'Créer mon compte'
                : 'Se connecter'}
          </button>

          <button
            type="button"
            onClick={() => {
              setIsRegisterMode((prev) => !prev);
              setErrorMsg('');
              setInfoMsg('');
            }}
            className="w-full text-xs text-[#5F5B54] hover:text-[#1F1E1C] underline"
          >
            {isRegisterMode
              ? 'Déjà inscrit(e) ? Se connecter'
              : 'Nouveau client ? Créer un compte avec e-mail'}
          </button>
        </form>
      )}

      {errorMsg && (
        <p
          role="alert"
          className="text-xs text-[#8B2626] bg-[#FBEAEA] border border-[#EBC7C7] rounded-lg px-3 py-2"
        >
          {errorMsg}
        </p>
      )}

      {infoMsg && (
        <p
          role="status"
          className="text-xs text-[#1E4635] bg-[#E8F1EC] border border-[#C3DBCE] rounded-lg px-3 py-2"
        >
          {infoMsg}
        </p>
      )}

      {/* Séparateur + Google */}
      <div className="pt-2 border-t border-[#E6DDD0]">
        <button
          type="button"
          onClick={() => void handleGoogle()}
          disabled={busy}
          className="w-full min-h-[42px] px-4 py-2 bg-[#FAF8F4] hover:bg-[#EFE8DC] border border-[#D8CEC0] text-[#1F1E1C] text-xs sm:text-sm font-medium rounded-lg transition-colors"
        >
          Continuer avec Google
        </button>
      </div>
    </div>
  );
};
