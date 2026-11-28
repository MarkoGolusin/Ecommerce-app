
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

import RegisterPage from './RegisterPage';
import { useAuth } from '../context/AuthContext';

vi.mock('../context/AuthContext', () => ({
  useAuth: vi.fn(),
}));

const mockRegister = vi.fn();

function renderRegisterPage() {
  return render(
    <MemoryRouter initialEntries={['/register']}>
      <Routes>
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/" element={<h1>Home Page</h1>} />
        <Route path="/login" element={<h1>Login Page</h1>} />
      </Routes>
    </MemoryRouter>,
  );
}

describe('RegisterPage', () => {
  beforeEach(() => {
    vi.clearAllMocks();

    mockRegister.mockResolvedValue(undefined);

    vi.mocked(useAuth).mockReturnValue({
      register: mockRegister,
    } as unknown as ReturnType<typeof useAuth>);
  });

  it('should display the registration page heading', () => {
    renderRegisterPage();

    expect(
      screen.getByRole('heading', { name: 'Create Account' }),
    ).toBeInTheDocument();

    expect(
      screen.getByText('Join the ShopTest community'),
    ).toBeInTheDocument();
  });

  it('should display all registration fields', () => {
    renderRegisterPage();

    expect(screen.getByPlaceholderText('Your name')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('you@example.com')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('At least 8 characters')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Repeat your password')).toBeInTheDocument();
  });

  it('should allow the user to enter registration details', async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    await user.type(screen.getByPlaceholderText('Your name'), 'John Doe');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'john@example.com');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'password123');
    await user.type(screen.getByPlaceholderText('Repeat your password'), 'password123');

    expect(screen.getByPlaceholderText('Your name')).toHaveValue('John Doe');
    expect(screen.getByPlaceholderText('you@example.com')).toHaveValue('john@example.com');
    expect(screen.getByPlaceholderText('At least 8 characters')).toHaveValue('password123');
    expect(screen.getByPlaceholderText('Repeat your password')).toHaveValue('password123');
  });

  it('should register a user with valid details', async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    await user.type(screen.getByPlaceholderText('Your name'), 'John Doe');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'john@example.com');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'password123');
    await user.type(screen.getByPlaceholderText('Repeat your password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    await waitFor(() => {
      expect(mockRegister).toHaveBeenCalledWith(
        'John Doe',
        'john@example.com',
        'password123',
      );
    });
  });

  it('should redirect to the home page after successful registration', async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    await user.type(screen.getByPlaceholderText('Your name'), 'John Doe');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'john@example.com');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'password123');
    await user.type(screen.getByPlaceholderText('Repeat your password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(
      await screen.findByRole('heading', { name: 'Home Page' }),
    ).toBeInTheDocument();
  });

  it('should display an error when passwords do not match', async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    await user.type(screen.getByPlaceholderText('Your name'), 'John Doe');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'john@example.com');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'password123');
    await user.type(screen.getByPlaceholderText('Repeat your password'), 'different123');

    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(screen.getByText('Passwords do not match')).toBeInTheDocument();
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('should reject passwords shorter than 8 characters', async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    await user.type(screen.getByPlaceholderText('Your name'), 'John Doe');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'john@example.com');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'short');
    await user.type(screen.getByPlaceholderText('Repeat your password'), 'short');

    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(
      screen.getByText('Password must contain at least 8 characters'),
    ).toBeInTheDocument();

    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('should display an error when registration fails', async () => {
    const user = userEvent.setup();

    mockRegister.mockRejectedValue(
      new Error('Email is already registered'),
    );

    renderRegisterPage();

    await user.type(screen.getByPlaceholderText('Your name'), 'John Doe');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'john@example.com');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'password123');
    await user.type(screen.getByPlaceholderText('Repeat your password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(
      await screen.findByText('Email is already registered'),
    ).toBeInTheDocument();
  });

  it('should display a loading state while registration is processing', async () => {
    const user = userEvent.setup();

    let resolveRegister!: () => void;

    mockRegister.mockImplementation(
      () =>
        new Promise<void>((resolve) => {
          resolveRegister = resolve;
        }),
    );

    renderRegisterPage();

    await user.type(screen.getByPlaceholderText('Your name'), 'John Doe');
    await user.type(screen.getByPlaceholderText('you@example.com'), 'john@example.com');
    await user.type(screen.getByPlaceholderText('At least 8 characters'), 'password123');
    await user.type(screen.getByPlaceholderText('Repeat your password'), 'password123');

    await user.click(screen.getByRole('button', { name: 'Create Account' }));

    expect(
      screen.getByRole('button', { name: 'Creating Account...' }),
    ).toBeDisabled();

    resolveRegister();

    await waitFor(() => {
      expect(
        screen.queryByRole('button', { name: 'Creating Account...' }),
      ).not.toBeInTheDocument();
    });
  });

  it('should contain a link to the login page', async () => {
    const user = userEvent.setup();

    renderRegisterPage();

    await user.click(screen.getByRole('link', { name: 'Sign In' }));

    expect(
      screen.getByRole('heading', { name: 'Login Page' }),
    ).toBeInTheDocument();
  });
});
