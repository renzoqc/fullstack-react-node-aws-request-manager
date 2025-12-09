import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useGoogleReCaptcha } from 'react-google-recaptcha-v3';
import { createRequest } from '../services/api';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ThemeToggle from '../components/ThemeToggle';

const HomePage: React.FC = () => {
  const { t } = useTranslation();
  const { executeRecaptcha } = useGoogleReCaptcha();
  
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    monto: 0,
    tipo: '',
    comentarios: '',
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (successMessage || errorMessage) {
      const timer = setTimeout(() => {
        setSuccessMessage('');
        setErrorMessage('');
      }, 5000);
      return () => clearTimeout(timer);
    }
    return undefined;
  }, [successMessage, errorMessage]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'monto' ? parseFloat(value) || 0 : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setSuccessMessage('');
    setErrorMessage('');

    if (!executeRecaptcha) {
      setErrorMessage('reCAPTCHA not loaded. Please try again.');
      setIsSubmitting(false);
      return;
    }

    try {
      const token = await executeRecaptcha('submit_request');
      await createRequest(formData, token);
      
      setSuccessMessage(t('home.success'));
      setFormData({
        nombre: '',
        email: '',
        monto: 0,
        tipo: '',
        comentarios: '',
      });
    } catch (error: any) {
      setErrorMessage(error.message || t('home.error'));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg 
                    py-12 px-4 sm:px-6 lg:px-8 transition-colors duration-300">
      <div className="max-w-7xl mx-auto mb-8">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-3xl md:text-4xl font-bold text-light-text dark:text-dark-text mb-2 
                         transition-colors duration-300">
              {t('app.title')}
            </h1>
            <p className="text-light-text/70 dark:text-dark-text/70 text-sm md:text-base 
                        transition-colors duration-300">
              {t('app.subtitle')}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <LanguageSwitcher />
            <ThemeToggle />
            <Link
              to="/admin/login"
              className="flex items-center gap-2 px-4 py-2 bg-light-container dark:bg-dark-container 
                       hover:bg-light-border dark:hover:bg-dark-border border border-light-border 
                       dark:border-dark-border rounded-lg transition-colors duration-300 
                       text-light-text dark:text-dark-text font-medium shadow-sm hover:shadow-md"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} 
                      d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
              <span className="hidden sm:inline">{t('nav.admin')}</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto">
        <div className="bg-light-container dark:bg-dark-container rounded-2xl shadow-xl 
                        border border-light-border dark:border-dark-border overflow-hidden 
                        transition-colors duration-300">
          <div className="bg-accent px-8 py-6">
            <h2 className="text-2xl font-bold text-white">
              {t('home.title')}
            </h2>
            <p className="text-white/90 mt-1">
              {t('home.subtitle')}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-6">
            {successMessage && (
              <div className="p-4 bg-green-50 dark:bg-green-900/30 border border-green-300 
                            dark:border-green-700 rounded-lg flex items-start gap-3 
                            transition-colors duration-300">
                <svg className="w-5 h-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" 
                     fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
                </svg>
                <p className="text-green-700 dark:text-green-300 text-sm">{successMessage}</p>
              </div>
            )}

            {errorMessage && (
              <div className="p-4 bg-red-50 dark:bg-red-900/30 border border-red-300 
                            dark:border-red-700 rounded-lg flex items-start gap-3 
                            transition-colors duration-300">
                <svg className="w-5 h-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" 
                     fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
                <p className="text-red-700 dark:text-red-300 text-sm">{errorMessage}</p>
              </div>
            )}

            <div>
              <label htmlFor="nombre" className="block text-sm font-medium text-light-text 
                                                 dark:text-dark-text mb-2 transition-colors duration-300">
                {t('home.form.name')}
              </label>
              <input
                type="text"
                id="nombre"
                name="nombre"
                value={formData.nombre}
                onChange={handleChange}
                required
                placeholder={t('home.form.namePlaceholder')}
                className="w-full px-4 py-3 border border-light-border dark:border-dark-border 
                         bg-light-bg dark:bg-dark-container text-light-text dark:text-dark-text
                         rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent 
                         transition-colors duration-300 outline-none
                         placeholder:text-light-text/50 dark:placeholder:text-dark-text/50"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-medium text-light-text 
                                                dark:text-dark-text mb-2 transition-colors duration-300">
                {t('home.form.email')}
              </label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                required
                placeholder={t('home.form.emailPlaceholder')}
                className="w-full px-4 py-3 border border-light-border dark:border-dark-border 
                         bg-light-bg dark:bg-dark-container text-light-text dark:text-dark-text
                         rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent 
                         transition-colors duration-300 outline-none
                         placeholder:text-light-text/50 dark:placeholder:text-dark-text/50"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="monto" className="block text-sm font-medium text-light-text 
                                                   dark:text-dark-text mb-2 transition-colors duration-300">
                  {t('home.form.amount')}
                </label>
                <div className="relative">
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-light-text/70 
                                 dark:text-dark-text/70">$</span>
                  <input
                    type="number"
                    id="monto"
                    name="monto"
                    value={formData.monto || ''}
                    onChange={handleChange}
                    required
                    min="0"
                    step="0.01"
                    className="w-full pl-8 pr-4 py-3 border border-light-border dark:border-dark-border 
                             bg-light-bg dark:bg-dark-container text-light-text dark:text-dark-text
                             rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent 
                             transition-colors duration-300 outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="tipo" className="block text-sm font-medium text-light-text 
                                                  dark:text-dark-text mb-2 transition-colors duration-300">
                  {t('home.form.type')}
                </label>
                <select
                  id="tipo"
                  name="tipo"
                  value={formData.tipo}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-light-border dark:border-dark-border 
                           bg-light-bg dark:bg-dark-container text-light-text dark:text-dark-text
                           rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent 
                           transition-colors duration-300 outline-none"
                >
                  <option value="">{t('home.form.typePlaceholder')}</option>
                  <option value="Préstamo">{t('home.form.typeOptions.loan')}</option>
                  <option value="Inversión">{t('home.form.typeOptions.investment')}</option>
                  <option value="Consultoría">{t('home.form.typeOptions.consultation')}</option>
                  <option value="Otro">{t('home.form.typeOptions.other')}</option>
                </select>
              </div>
            </div>

            <div>
              <label htmlFor="comentarios" className="block text-sm font-medium text-light-text 
                                                       dark:text-dark-text mb-2 transition-colors duration-300">
                {t('home.form.comments')}
              </label>
              <textarea
                id="comentarios"
                name="comentarios"
                value={formData.comentarios}
                onChange={handleChange}
                rows={4}
                placeholder={t('home.form.commentsPlaceholder')}
                className="w-full px-4 py-3 border border-light-border dark:border-dark-border 
                         bg-light-bg dark:bg-dark-container text-light-text dark:text-dark-text
                         rounded-lg focus:ring-2 focus:ring-accent focus:border-transparent 
                         transition-colors duration-300 outline-none resize-none
                         placeholder:text-light-text/50 dark:placeholder:text-dark-text/50"
              />
            </div>

            <p className="text-xs text-light-text/60 dark:text-dark-text/60 text-center transition-colors duration-300">
              {t('home.recaptcha.disclaimer')}{' '}
              <a href="https://policies.google.com/privacy" target="_blank" rel="noopener noreferrer" 
                 className="text-accent hover:text-accent-hover underline transition-colors duration-300">
                {t('home.recaptcha.privacy')}
              </a>{' '}
              {t('home.recaptcha.apply')}{' '}
              <a href="https://policies.google.com/terms" target="_blank" rel="noopener noreferrer" 
                 className="text-accent hover:text-accent-hover underline transition-colors duration-300">
                {t('home.recaptcha.terms')}
              </a>{' '}
              {t('home.recaptcha.apply')}.
            </p>

            <button
              type="submit"
              disabled={isSubmitting}
              className="w-full bg-accent hover:bg-accent-hover 
                       text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 
                       disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg
                       flex items-center justify-center gap-2"
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  {t('home.form.submitting')}
                </>
              ) : (
                <>
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                  </svg>
                  {t('home.form.submit')}
                </>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default HomePage;
