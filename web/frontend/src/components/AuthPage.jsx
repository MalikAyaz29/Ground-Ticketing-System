import { useState } from 'react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage() {
  const { login, register } = useAuth();
  const [mode, setMode] = useState('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (mode === 'login') {
        await login(email, password);
      } else {
        await register(fullName, email, password);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemo = (demoEmail, demoPassword) => {
    setMode('login');
    setEmail(demoEmail);
    setPassword(demoPassword);
    setError('');
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6 col-lg-5">
          <div className="card shadow-sm border-0">
            <div className="card-header bg-white border-bottom-0 pt-4 px-4">
              <ul className="nav nav-pills nav-fill">
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${mode === 'login' ? 'active' : ''}`}
                    onClick={() => {
                      setMode('login');
                      setError('');
                    }}
                  >
                    Sign In
                  </button>
                </li>
                <li className="nav-item">
                  <button
                    type="button"
                    className={`nav-link ${mode === 'register' ? 'active' : ''}`}
                    onClick={() => {
                      setMode('register');
                      setError('');
                    }}
                  >
                    Register
                  </button>
                </li>
              </ul>
            </div>

            <div className="card-body p-4">
              <h4 className="card-title mb-3 text-center">
                {mode === 'login' ? 'Account Login' : 'Create Spectator Account'}
              </h4>

              {error && <div className="alert alert-danger py-2">{error}</div>}

              <form onSubmit={handleSubmit}>
                {mode === 'register' && (
                  <div className="mb-3">
                    <label className="form-label">Full Name</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Ali Khan"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      required
                    />
                  </div>
                )}

                <div className="mb-3">
                  <label className="form-label">Email Address</label>
                  <input
                    type="email"
                    className="form-control"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    placeholder="Minimum 6 characters"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100"
                  disabled={submitting}
                >
                  {submitting
                    ? 'Please wait...'
                    : mode === 'login'
                      ? 'Login'
                      : 'Register'}
                </button>
              </form>

              <hr className="my-4" />

              <div className="small text-muted">
                <div className="fw-semibold mb-2">Quick Fill Demo Accounts:</div>
                <div className="d-flex gap-2">
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm flex-fill"
                    onClick={() =>
                      fillDemo('admin@groundticketing.com', 'Admin@123')
                    }
                  >
                    Admin Demo
                  </button>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm flex-fill"
                    onClick={() => fillDemo('ali@groundticketing.com', 'User@123')}
                  >
                    Spectator Demo
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
