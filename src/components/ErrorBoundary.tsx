import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Une erreur inattendue est survenue.',
    };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#F5EFE6] text-[#1F1E1C] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-[#FAF8F4] border border-[#E6DDD0] rounded-xl p-8 text-center">
            <h2 className="font-editorial text-2xl font-semibold mb-3">
              Un incident technique est survenu
            </h2>
            <p className="text-sm text-[#5F5B54] mb-6 leading-relaxed">
              Veuillez recharger la page pour retrouver votre panier et vos articles Maison Teranga.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 bg-[#1E4635] text-[#FAF8F4] text-sm font-medium rounded-lg hover:bg-[#163528] transition-colors whitespace-nowrap"
            >
              Recharger la boutique
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
