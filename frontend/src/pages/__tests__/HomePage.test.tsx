import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import { GoogleReCaptchaProvider } from 'react-google-recaptcha-v3';
import HomePage from '../HomePage';
import * as api from '../../services/api';

// Mock the API
jest.mock('../../services/api');

// Mock reCAPTCHA hook
jest.mock('react-google-recaptcha-v3', () => ({
  ...jest.requireActual('react-google-recaptcha-v3'),
  useGoogleReCaptcha: () => ({
    executeRecaptcha: jest.fn().mockResolvedValue('mock-recaptcha-token'),
  }),
}));

const renderHomePage = () => {
  return render(
    <GoogleReCaptchaProvider reCaptchaKey="test-key">
      <BrowserRouter>
        <HomePage />
      </BrowserRouter>
    </GoogleReCaptchaProvider>
  );
};

describe('HomePage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it('should render the form', () => {
    renderHomePage();

    expect(screen.getByText('Gestor de Solicitudes')).toBeInTheDocument();
    expect(screen.getByLabelText(/Nombre Completo/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Correo Electrónico/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Tipo de Solicitud/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Monto Solicitado/i)).toBeInTheDocument();
    expect(screen.getByText(/Enviar Solicitud/i)).toBeInTheDocument();
  });

  it('should submit form successfully', async () => {
    (api.createRequest as jest.Mock).mockResolvedValueOnce({
      id: '123',
      nombre: 'Juan Pérez',
      email: 'juan@example.com',
      monto: 5000,
      tipo: 'Préstamo Personal',
      comentarios: 'Test',
      fechaCreacion: '2024-01-01T00:00:00Z',
    });

    renderHomePage();

    // Fill form
    fireEvent.change(screen.getByLabelText(/Nombre Completo/i), {
      target: { value: 'Juan Pérez' },
    });
    fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), {
      target: { value: 'juan@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Tipo de Solicitud/i), {
      target: { value: 'Préstamo Personal' },
    });
    fireEvent.change(screen.getByLabelText(/Monto Solicitado/i), {
      target: { value: '5000' },
    });

    // Submit
    fireEvent.click(screen.getByText(/Enviar Solicitud/i));

    // Wait for success message
    await waitFor(() => {
      expect(screen.getByText(/Solicitud enviada exitosamente/i)).toBeInTheDocument();
    });

    expect(api.createRequest).toHaveBeenCalledWith(
      expect.objectContaining({
        nombre: 'Juan Pérez',
        email: 'juan@example.com',
        monto: 5000,
        tipo: 'Préstamo Personal',
      }),
      'mock-recaptcha-token'
    );
  });

  it('should show error message on API failure', async () => {
    (api.createRequest as jest.Mock).mockRejectedValueOnce(
      new Error('reCAPTCHA verification failed')
    );

    renderHomePage();

    // Fill and submit form
    fireEvent.change(screen.getByLabelText(/Nombre Completo/i), {
      target: { value: 'Juan Pérez' },
    });
    fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), {
      target: { value: 'juan@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Tipo de Solicitud/i), {
      target: { value: 'Préstamo Personal' },
    });
    fireEvent.change(screen.getByLabelText(/Monto Solicitado/i), {
      target: { value: '5000' },
    });

    fireEvent.click(screen.getByText(/Enviar Solicitud/i));

    // Wait for error message
    await waitFor(() => {
      expect(screen.getByText(/reCAPTCHA verification failed/i)).toBeInTheDocument();
    });
  });

  it('should disable button while submitting', async () => {
    (api.createRequest as jest.Mock).mockImplementation(
      () => new Promise(resolve => setTimeout(resolve, 100))
    );

    renderHomePage();

    // Fill form
    fireEvent.change(screen.getByLabelText(/Nombre Completo/i), {
      target: { value: 'Juan Pérez' },
    });
    fireEvent.change(screen.getByLabelText(/Correo Electrónico/i), {
      target: { value: 'juan@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Tipo de Solicitud/i), {
      target: { value: 'Préstamo Personal' },
    });
    fireEvent.change(screen.getByLabelText(/Monto Solicitado/i), {
      target: { value: '5000' },
    });

    const submitButton = screen.getByText(/Enviar Solicitud/i);
    fireEvent.click(submitButton);

    // Check button is disabled
    expect(submitButton).toBeDisabled();
  });

  it('should display reCAPTCHA notice', () => {
    renderHomePage();

    expect(screen.getByText(/This site is protected by reCAPTCHA/i)).toBeInTheDocument();
    expect(screen.getByText(/Privacy Policy/i)).toBeInTheDocument();
    expect(screen.getByText(/Terms of Service/i)).toBeInTheDocument();
  });

  it('should have admin link', () => {
    renderHomePage();

    const adminLink = screen.getByText(/Acceso Administrador/i);
    expect(adminLink).toBeInTheDocument();
    expect(adminLink.closest('a')).toHaveAttribute('href', '/admin/login');
  });
});

