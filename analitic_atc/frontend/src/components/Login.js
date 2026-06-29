import React, { useState } from 'react';
import axios from 'axios';
import './Login.css';
import { useTheme } from '../contexts/ThemeContext';

const Login = ({ onLogin }) => {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme !== 'light';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);

  const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:8000';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!username || !password) {
      setError('Введите имя пользователя и пароль');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, { username, password });
      const { user, organization } = response.data;
      let userData;
      if (user.organizations) {
        userData = { ...user, organizations: user.organizations.sort((a, b) => a.id - b.id) };
      } else {
        userData = { id: user.id, username: user.username, name: user.name, organizations: [organization] };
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
      <div className="login-shell">
        {/* Brand / showcase */}
        <div className="login-brand">
          <div className="login-brand__glow login-brand__glow--top" />
          <div className="login-brand__glow login-brand__glow--bottom" />

          <div className="login-brand__logo">
            <div className="login-brand__logo-badge">АТС</div>
            <span className="login-brand__logo-text">Аналитика звонков</span>
          </div>

          <div className="login-brand__pitch">
            <h2>Все звонки бизнеса<br />под контролем</h2>
            <p>Принятые и пропущенные, активные линии в реальном времени, статистика по точкам
              и записи разговоров — на одном экране.</p>
            <div className="login-brand__stats">
              <div className="login-brand__stat">
                <div className="login-brand__stat-value">89%</div>
                <div className="login-brand__stat-label">доля принятых</div>
              </div>
              <div className="login-brand__stat">
                <div className="login-brand__stat-value">
                  <span className="login-brand__dot" /> live
                </div>
                <div className="login-brand__stat-label">обновление 30 сек</div>
              </div>
            </div>
          </div>

          <div className="login-brand__footer">© 2026 АТС Аналитика · iT-Service</div>
        </div>

        {/* Form */}
        <div className="login-form-side">
          <button type="button" className="login-theme-toggle" onClick={toggleTheme} title="Сменить тему">
            {isDark ? (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" /></svg>
            ) : (
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="4.2" /><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" /></svg>
            )}
          </button>

          <form className="login-form" onSubmit={handleSubmit}>
            <h1>С возвращением</h1>
            <p className="login-form__sub">Войдите, чтобы открыть панель аналитики</p>

            {error && <div className="login-error">{error}</div>}

            <label className="login-field-label">Имя пользователя</label>
            <div className="login-field">
              <svg className="login-field__icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" /><circle cx="12" cy="7" r="4" /></svg>
              <input
                type="text"
                placeholder="Введите имя пользователя"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                disabled={loading}
                autoFocus
              />
            </div>

            <label className="login-field-label">Пароль</label>
            <div className="login-field">
              <svg className="login-field__icon" width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              <input
                type={showPassword ? 'text' : 'password'}
                placeholder="Введите пароль"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                disabled={loading}
              />
              <button type="button" className="login-field__eye" onClick={() => setShowPassword((s) => !s)} title={showPassword ? 'Скрыть' : 'Показать'} tabIndex={-1}>
                {showPassword ? (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-10-7-10-7a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19" /><line x1="1" y1="1" x2="23" y2="23" /></svg>
                ) : (
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M2 12s3-7 10-7 10 7 10 7-3 7-10 7-10-7-10-7Z" /><circle cx="12" cy="12" r="3" /></svg>
                )}
              </button>
            </div>

            <div className="login-row">
              <label className="login-remember">
                <input type="checkbox" checked={remember} onChange={(e) => setRemember(e.target.checked)} />
                <span className="login-remember__box" />
                Запомнить меня
              </label>
              <span className="login-forgot">Забыли пароль?</span>
            </div>

            <button type="submit" className="login-submit" disabled={loading}>
              {loading ? 'Вход…' : 'Войти'}
              {!loading && (
                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round"><line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" /></svg>
              )}
            </button>

            <div className="login-secure">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="11" width="18" height="11" rx="2" /><path d="M7 11V7a5 5 0 0 1 10 0v4" /></svg>
              Защищённое соединение · данные не передаются третьим лицам
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Login;
