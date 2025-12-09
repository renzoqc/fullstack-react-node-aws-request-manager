import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { listRequests, Request } from '../services/api';
import { useAuth } from '../contexts/AuthContext';
import LanguageSwitcher from '../components/LanguageSwitcher';
import ThemeToggle from '../components/ThemeToggle';

const AdminDashboardPage: React.FC = () => {
  const { t } = useTranslation();
  const [requests, setRequests] = useState<Request[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedRequest, setSelectedRequest] = useState<Request | null>(null);
  const { user, logout, idToken } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      setIsLoading(true);
      if (idToken) {
        const data = await listRequests(idToken);
        setRequests(data);
      }
    } catch (error) {
      console.error('Error fetching requests:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      navigate('/admin/login');
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  const totalRequests = requests.length;
  const thisWeekRequests = requests.filter(req => {
    const requestDate = new Date(req.fechaCreacion);
    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    return requestDate >= weekAgo;
  }).length;
  const avgAmount = requests.length > 0
    ? requests.reduce((sum, req) => sum + req.monto, 0) / requests.length
    : 0;

  return (
    <div className="min-h-screen bg-light-bg dark:bg-dark-bg transition-colors duration-300">
      <header className="bg-light-container dark:bg-dark-container backdrop-blur-md 
                       border-b border-light-border dark:border-dark-border sticky top-0 z-10 
                       transition-colors duration-300">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl md:text-3xl font-bold text-light-text dark:text-dark-text 
                           transition-colors duration-300">
                {t('dashboard.title')}
              </h1>
              <p className="text-light-text/70 dark:text-dark-text/70 text-sm mt-1 
                          transition-colors duration-300">
                {t('dashboard.subtitle')}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <LanguageSwitcher />
              <ThemeToggle />
              <div className="hidden md:flex items-center gap-3 px-4 py-2 
                            bg-light-bg dark:bg-dark-bg border border-light-border 
                            dark:border-dark-border rounded-lg transition-colors duration-300">
                <svg className="w-5 h-5 text-light-text dark:text-dark-text transition-colors duration-300" 
                     fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span className="text-light-text dark:text-dark-text font-medium 
                               transition-colors duration-300">{user?.email}</span>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-light-container 
                         dark:bg-dark-container hover:bg-light-border dark:hover:bg-dark-border 
                         border border-light-border dark:border-dark-border rounded-lg 
                         transition-colors duration-300 text-light-text dark:text-dark-text 
                         font-medium shadow-sm hover:shadow-md"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                </svg>
                <span className="hidden sm:inline">{t('nav.logout')}</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-light-container dark:bg-dark-container border border-light-border 
                        dark:border-dark-border rounded-xl shadow-md p-6 
                        transition-colors duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-light-text/70 dark:text-dark-text/70 
                            transition-colors duration-300">{t('dashboard.stats.total')}</p>
                <p className="text-3xl font-bold text-light-text dark:text-dark-text mt-2 
                            transition-colors duration-300">{totalRequests}</p>
              </div>
              <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center 
                            transition-colors duration-300">
                <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-light-container dark:bg-dark-container border border-light-border 
                        dark:border-dark-border rounded-xl shadow-md p-6 
                        transition-colors duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-light-text/70 dark:text-dark-text/70 
                            transition-colors duration-300">{t('dashboard.stats.thisWeek')}</p>
                <p className="text-3xl font-bold text-light-text dark:text-dark-text mt-2 
                            transition-colors duration-300">{thisWeekRequests}</p>
              </div>
              <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center 
                            transition-colors duration-300">
                <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
            </div>
          </div>

          <div className="bg-light-container dark:bg-dark-container border border-light-border 
                        dark:border-dark-border rounded-xl shadow-md p-6 
                        transition-colors duration-300">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-light-text/70 dark:text-dark-text/70 
                            transition-colors duration-300">{t('dashboard.stats.avgAmount')}</p>
                <p className="text-3xl font-bold text-light-text dark:text-dark-text mt-2 
                            transition-colors duration-300">
                  ${avgAmount.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                </p>
              </div>
              <div className="w-12 h-12 bg-accent/20 rounded-lg flex items-center justify-center 
                            transition-colors duration-300">
                <svg className="w-6 h-6 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-light-container dark:bg-dark-container border border-light-border 
                      dark:border-dark-border rounded-xl shadow-md overflow-hidden 
                      transition-colors duration-300">
          <div className="px-6 py-4 border-b border-light-border dark:border-dark-border 
                        transition-colors duration-300">
            <h2 className="text-xl font-semibold text-light-text dark:text-dark-text 
                         transition-colors duration-300">{t('dashboard.title')}</h2>
          </div>

          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="flex flex-col items-center gap-4">
                <svg className="animate-spin h-12 w-12 text-accent" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
                <p className="text-light-text/70 dark:text-dark-text/70 transition-colors duration-300">
                  {t('dashboard.table.loading')}
                </p>
              </div>
            </div>
          ) : requests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <svg className="w-16 h-16 text-light-text/40 dark:text-dark-text/40 mb-4 
                            transition-colors duration-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-light-text/70 dark:text-dark-text/70 text-lg transition-colors duration-300">
                {t('dashboard.table.noRequests')}
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-light-border dark:divide-dark-border 
                              transition-colors duration-300">
                <thead className="bg-light-border dark:bg-dark-border transition-colors duration-300">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-light-text 
                                 dark:text-dark-text uppercase tracking-wider transition-colors duration-300">
                      {t('dashboard.table.name')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-light-text 
                                 dark:text-dark-text uppercase tracking-wider transition-colors duration-300">
                      {t('dashboard.table.email')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-light-text 
                                 dark:text-dark-text uppercase tracking-wider transition-colors duration-300">
                      {t('dashboard.table.amount')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-light-text 
                                 dark:text-dark-text uppercase tracking-wider transition-colors duration-300">
                      {t('dashboard.table.type')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-light-text 
                                 dark:text-dark-text uppercase tracking-wider transition-colors duration-300">
                      {t('dashboard.table.date')}
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-light-text 
                                 dark:text-dark-text uppercase tracking-wider transition-colors duration-300">
                      {t('dashboard.table.actions')}
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-light-container dark:bg-dark-container divide-y 
                                 divide-light-border dark:divide-dark-border 
                                 transition-colors duration-300">
                  {requests.map((request) => (
                    <tr key={request.id} className="hover:bg-light-border dark:hover:bg-dark-border 
                                                   transition-colors duration-300">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-light-text dark:text-dark-text 
                                      transition-colors duration-300">{request.nombre}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-light-text/70 dark:text-dark-text/70 
                                      transition-colors duration-300">{request.email}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-light-text dark:text-dark-text 
                                      transition-colors duration-300">
                          ${request.monto.toLocaleString()}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <span className="px-3 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                                       bg-accent/20 text-accent transition-colors duration-300">
                          {request.tipo}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-light-text/70 
                                   dark:text-dark-text/70 transition-colors duration-300">
                        {new Date(request.fechaCreacion).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <button
                          onClick={() => setSelectedRequest(request)}
                          className="text-accent hover:text-accent-hover font-medium flex items-center gap-1 
                                   transition-colors duration-300"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                          </svg>
                          {t('dashboard.table.view')}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {selectedRequest && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-light-container dark:bg-dark-container border border-light-border 
                        dark:border-dark-border rounded-xl shadow-2xl max-w-2xl w-full 
                        max-h-[90vh] overflow-y-auto transition-colors duration-300">
            <div className="bg-accent px-6 py-4 flex items-center justify-between">
              <h3 className="text-xl font-bold text-white">{t('dashboard.details.title')}</h3>
              <button
                onClick={() => setSelectedRequest(null)}
                className="text-white hover:text-white/80 transition-colors duration-300"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-light-text/70 dark:text-dark-text/70 mb-1 
                                  transition-colors duration-300">
                    {t('dashboard.table.name')}
                  </label>
                  <p className="text-lg font-semibold text-light-text dark:text-dark-text 
                              transition-colors duration-300">{selectedRequest.nombre}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-light-text/70 dark:text-dark-text/70 mb-1 
                                  transition-colors duration-300">
                    {t('dashboard.table.email')}
                  </label>
                  <p className="text-lg font-semibold text-light-text dark:text-dark-text 
                              transition-colors duration-300">{selectedRequest.email}</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-light-text/70 dark:text-dark-text/70 mb-1 
                                  transition-colors duration-300">
                    {t('dashboard.table.amount')}
                  </label>
                  <p className="text-lg font-semibold text-light-text dark:text-dark-text 
                              transition-colors duration-300">
                    ${selectedRequest.monto.toLocaleString()}
                  </p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-light-text/70 dark:text-dark-text/70 mb-1 
                                  transition-colors duration-300">
                    {t('dashboard.table.type')}
                  </label>
                  <span className="inline-flex px-3 py-1 text-sm font-semibold rounded-full 
                                 bg-accent/20 text-accent transition-colors duration-300">
                    {selectedRequest.tipo}
                  </span>
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-medium text-light-text/70 dark:text-dark-text/70 mb-1 
                                  transition-colors duration-300">
                    {t('dashboard.table.date')}
                  </label>
                  <p className="text-lg font-semibold text-light-text dark:text-dark-text 
                              transition-colors duration-300">
                    {new Date(selectedRequest.fechaCreacion).toLocaleString()}
                  </p>
                </div>
                {selectedRequest.comentarios && (
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-light-text/70 dark:text-dark-text/70 mb-1 
                                    transition-colors duration-300">
                      {t('dashboard.table.comments')}
                    </label>
                    <p className="text-light-text dark:text-dark-text bg-light-border 
                                dark:bg-dark-border p-4 rounded-lg transition-colors duration-300">
                      {selectedRequest.comentarios}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-light-border dark:bg-dark-border px-6 py-4 flex justify-end 
                          transition-colors duration-300">
              <button
                onClick={() => setSelectedRequest(null)}
                className="px-6 py-2 bg-accent hover:bg-accent-hover text-white font-medium 
                         rounded-lg transition-all duration-300"
              >
                {t('dashboard.details.close')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminDashboardPage;
