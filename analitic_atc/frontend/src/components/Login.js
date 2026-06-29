import React, { useState } from 'react';
import axios from 'axios';
import logo from '../assets/it-service-logo.png';
import './Login.css';

const Login = ({ onLogin }) => {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (!username || !password) {
        setError('Введите имя пользователя и пароль');
        return;
      }

      const response = await axios.post(`${API_URL}/api/auth/login`, {
        username: username,
        password: password,
      });

      const { user, organization } = response.data;

      let userData;
      if (user.organizations) {
        userData = {
          ...user,
          organizations: user.organizations.sort((a, b) => a.id - b.id),
        };
      } else {
        userData = {
          id: user.id,
          username: user.username,
          name: user.name,
          organizations: [organization],
        };
      }

      onLogin(userData);
    } catch (err) {
      console.error('Login error:', err);
      if (err.response && err.response.status === 401) {
        setError('Неверный логин или пароль');
      } else {
        setError('Ошибка подключения к серверу');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      {/* Брендовая панель */}
      <aside className="login-showcase">
        <svg className="login-circuit" viewBox="0 0 460 720" fill="none" strokeWidth="1.4" aria-hidden="true">
          <path d="M-10 120 H80 V60 H170" />
          <path d="M-10 210 H50 V260 H130 V200 H250" />
          <path d="M460 90 H360 V160 H470" />
          <path d="M460 300 H400 V240 H300" />
          <path d="M-10 600 H120 V540 H210" />
          <path d="M460 560 H350 V620 H250" />
          <path d="M40 400 V520 H140 V460 H260 V560" />
          <path d="M420 420 V300 H320 V360 H230" />
          <circle cx="170" cy="60" r="5" stroke="none" />
          <circle cx="250" cy="200" r="5" stroke="none" />
          <circle cx="130" cy="540" r="5" stroke="none" />
          <circle cx="260" cy="560" r="5" stroke="none" />
          <circle cx="300" cy="240" r="5" stroke="none" />
          <circle cx="230" cy="360" r="5" stroke="none" />
        </svg>
        <div className="login-glow" />

        <div className="login-logo-card">
          <img src={logo} alt="iT-Service" />
        </div>

        <div className="login-pitch">
          <h2>
            Аналитика звонков
            <br />
            для вашего <span className="accent">бизнеса</span>
          </h2>
          <p>
            Надёжный партнёр в IT: контроль звонков, статистика по точкам и записи
            разговоров — на одном защищённом экране.
          </p>

          <div className="login-stats">
            <div className="login-stat">
              <div className="login-stat-value">89%</div>
              <div className="login-stat-label">доля принятых</div>
            </div>
            <div className="login-stat">
              <div className="login-stat-value login-stat-live">
                <span className="login-live-dot" />
                24/7
              </div>
              <div className="login-stat-label">мониторинг линий</div>
            </div>
          </div>
        </div>

        <div className="login-copyright">
          © {new Date().getFullYear()} АТС Аналитика · iT-Service
        </div>
      </aside>

      {/* Форма */}
      <main className="login-form-side">
        <svg className="login-circuit-faint" viewBox="0 0 600 720" fill="none" stroke="#1f2024" strokeWidth="1.4" aria-hidden="true">
          <path d="M610 110 H520 V60 H430" />
          <path d="M610 250 H540 V310 H450 V250 H360" />
          <path d="M610 620 H500 V560 H420" />
          <path d="M560 410 V520 H470 V470 H360" />
          <circle cx="430" cy="60" r="5" fill="#1f2024" stroke="none" />
          <circle cx="360" cy="250" r="5" fill="#1f2024" stroke="none" />
          <circle cx="420" cy="560" r="5" fill="#1f2024" stroke="none" />
          <circle cx="360" cy="470" r="5" fill="#1f2024" stroke="none" />
        </svg>

        <form className="login-form" onSubmit={handleSubmit}>
          <h1 className="login-title">Вход в систему</h1>
          <p className="login-subtitle">Войдите, чтобы открыть панель аналитики</p>

          {error && <div className="login-error">{error}</div>}

          <div className="login-field">
            <label htmlFor="username">Имя пользователя</label>
            <div className="login-input-wrap">
              <svg className="login-input-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <input
                id="username"
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="Введите имя пользователя"
                disabled={loading}
                autoComplete="username"
              />
            </div>
          </div>

          <div className="login-field">
            <label htmlFor="password">Пароль</label>
            <div className="login-input-wrap">
              <svg className="login-input-icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect x="3" y="11" width="18" height="11" rx="2" />
                <path d="M7 11V7a5 5 0 0 1 10 0v4" />
              </svg>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Введите пароль"
                disabled={loading}
                autoComplete="current-password"
              />
              <button
                type="button"
                className="login-eye"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                tabIndex={-1}
              >
                {showPassword ? (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M9.88 9.88a3 3 0 1 0 4.24 4.24" />
                    <path d="M10.73 5.08A10.43 10.43 0 0 1 12 5c7 0 10 7 10 7a13.16 13.16 0 0 1-1.67 2.68" />
                    <path d="M6.61 6.61A13.526 13.526 0 0 0 2 12s3 7 10 7a9.74 9.74 0 0 0 5.39-1.61" />
                    <line x1="2" x2="22" y1="2" y2="22" />
                  </svg>
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </div>

          <div className="login-options">
            <label className="login-remember">
              <input type="checkbox" defaultChecked />
              <span className="login-check" aria-hidden="true">
                <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.2" strokeLinecap="round" strokeLinejoin="round">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </span>
              Запомнить меня
            </label>
            <span className="login-forgot">Забыли пароль?</span>
          </div>

          <button type="submit" className="login-submit" disabled={loading}>
            {loading ? 'Вход…' : 'Войти'}
            {!loading && (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            )}
          </button>

          <div className="login-secure">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <rect x="3" y="11" width="18" height="11" rx="2" />
              <path d="M7 11V7a5 5 0 0 1 10 0v4" />
            </svg>
            Защищённое соединение
          </div>
        </form>
      </main>
    </div>
  );
};

export default Login;
