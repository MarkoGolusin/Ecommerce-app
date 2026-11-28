
import {
  describe,
  it,
  expect,
  vi,
  beforeEach,
} from 'vitest';

import {
  render,
  screen,
  waitFor,
} from '@testing-library/react';

import userEvent from '@testing-library/user-event';
import { MemoryRouter, Routes, Route } from 'react-router-dom';

import LoginPage from './LoginPage';
import { useAuth } from '../context/AuthContext';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockLogin = vi.fn();

function renderLoginPage(initialEntry = '/login') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/" element={<h1>Home Page</h1>} />
        <Route path="/account" element={<h1>Account Page</h1>} />
        <Route path="/register" element={<h1>Register Page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('LoginPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockLogin.mockResolvedValue(undefined);

    vi.mocked(useAuth).mockReturnValue({
      login: mockLogin,
    } as unknown as ReturnType<typeof useAuth>);
  });

  it('should display the login page heading', () => {
    renderLoginPage();

    expect(
      screen.getByRole('heading', { name: 'Welcome Back' }),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Sign in to your ShopTest account'),
    ).toBeInTheDocument();
  });

  it('should display email and password fields', () => {
    renderLoginPage();

    expect(screen.getByPlaceholderText('you@example.com'))
      .toBeInTheDocument();

    expect(screen.getByPlaceholderText('Enter your password'))
      .toBeInTheDocument();
  });

  it('should allow the user to enter email and password', async () => {
    const user = userEvent.setup();

    renderLoginPage();

    const emailInput = screen.getByPlaceholderText('you@example.com');
    const passwordInput = screen.getByPlaceholderText('Enter your password');

    await user.type(emailInput, 'test@example.com');
    await user.type(passwordInput, 'password123');

    expect(emailInput).toHaveValue('test@example.com');
    expect(passwordInput).toHaveValue('password123');
  });

  it('should call login with the entered credentials', async () => {
    const user = userEvent.setup();

    renderLoginPage();

    await user.type(
      screen.getByPlaceholderText('you@example.com'),
      'test@example.com',
    );

    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'password123',
    );

    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    await waitFor(() => {
      expect(mockLogin).toHaveBeenCalledWith(
        'test@example.com',
        'password123',
      );
    });
  });

  it('should redirect to the home page after successful login', async () => {
    const user = userEvent.setup();

    renderLoginPage();

    await user.type(
      screen.getByPlaceholderText('you@example.com'),
      'test@example.com',
    );

    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'password123',
    );

    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(
      await screen.findByRole('heading', { name: 'Home Page' }),
    ).toBeInTheDocument();
  });

  it('should redirect to the originally requested page after login', async () => {
    const user = userEvent.setup();

    render(
      <MemoryRouter
        initialEntries={[
          {
            pathname: '/login',
            state: { from: { pathname: '/account' } },
          },
        ]}
      >
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/account" element={<h1>Account Page</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    await user.type(
      screen.getByPlaceholderText('you@example.com'),
      'test@example.com',
    );

    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'password123',
    );

    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(
      await screen.findByRole('heading', { name: 'Account Page' }),
    ).toBeInTheDocument();
  });

  it('should display an error when login fails', async () => {
    const user = userEvent.setup();

    mockLogin.mockRejectedValue(
      new Error('Invalid email or password'),
    );

    renderLoginPage();

    await user.type(
      screen.getByPlaceholderText('you@example.com'),
      'wrong@example.com',
    );

    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'wrongpassword',
    );

    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(
      await screen.findByText('Invalid email or password'),
    ).toBeInTheDocument();
  });

  it('should display a loading state while login is processing', async () => {
    const user = userEvent.setup();

    let resolveLogin!: () => void;

    mockLogin.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveLogin = resolve;
        }),
    );

    renderLoginPage();

    await user.type(
      screen.getByPlaceholderText('you@example.com'),
      'test@example.com',
    );

    await user.type(
      screen.getByPlaceholderText('Enter your password'),
      'password123',
    );

    await user.click(screen.getByRole('button', { name: 'Sign In' }));

    expect(
      screen.getByRole('button', { name: 'Signing in...' }),
    ).toBeDisabled();

    resolveLogin();

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Signing in...' }),
      ).not.toBeInTheDocument();
    });
  });

  it('should contain a link to the registration page', async () => {
    const user = userEvent.setup();

    renderLoginPage();

    await user.click(
      screen.getByRole('link', { name: 'Create Account' }),
    );

    expect(
      screen.getByRole('heading', { name: 'Register Page' }),
    ).toBeInTheDocument();
  });
});
