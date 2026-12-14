import { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Container, Row, Col, Form, Button, Card } from 'react-bootstrap';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faEye, faEyeSlash } from '@fortawesome/free-solid-svg-icons';
import { loginUser, requestPasswordReset } from '@src/utils/auth.utils';
import UniversalInput from '@src/components/global/Inputs/UniversalInput';
import { dangerAlert, successAlert } from '@src/components/global/Alert/_helpers/alert.events';
import { $alert, $form } from '@src/signals';
import { PW_FIELD_CONTROL_CLASS } from '@src/consts/uiSurfaces';

const Login = () => {
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const redirect = searchParams.get('redirect') || '/borrowers';

  useEffect(() => {
    $form.update({ email: '', password: '' });
    $alert.update({ notificationArray: [] });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const { email, password } = $form.value;
    const result = await loginUser(email, password, rememberMe);

    if (result.success) {
      $form.update({ email: '', password: '' });
      navigate(redirect, { replace: true });
    } else {
      dangerAlert(result.error || 'Login failed. Please try again.');
      setLoading(false);
    }
  };

  const handleForgotPassword = async (e) => {
    e.preventDefault();
    if (resetLoading) return;
    setResetLoading(true);
    const result = await requestPasswordReset($form.value.email);
    setResetLoading(false);
    if (result.success) {
      successAlert('Check your email for a password reset link.');
    } else {
      dangerAlert(result.error);
    }
  };

  return (
    <div className="auth-page">
      <Container>
        <Row className="justify-content-center">
          <Col xs={12} sm={10} md={8} lg={5} xl={4}>
            <Card className="auth-card border-0">
              <Card.Body className="p-32">
                <div className="auth-card__logo-wrap">
                  <img
                    src="/logo_dark.svg"
                    alt="Portfolio Watch"
                    className="auth-card__logo"
                  />
                </div>
                <div className="text-center mb-24">
                  <h3 className="fw-bold text-dark mb-8">Sign in</h3>
                  <p className="text-muted mb-0">Portfolio monitoring for commercial lenders</p>
                </div>

                <Form onSubmit={handleSubmit} className="auth-form">
                  <Form.Group className="auth-field-group" controlId="email">
                    <Form.Label className="text-dark">Email address</Form.Label>
                    <UniversalInput
                      type="email"
                      name="email"
                      signal={$form}
                      placeholder="name@yourbank.com"
                      required
                      disabled={loading}
                      controlClassName={PW_FIELD_CONTROL_CLASS}
                    />
                  </Form.Group>

                  <Form.Group className="auth-field-group" controlId="password">
                    <div className="d-flex align-items-center justify-content-between gap-8 mb-8">
                      <Form.Label className="text-dark mb-0">Password</Form.Label>
                      <Button
                        variant="link"
                        className="auth-forgot-link p-0"
                        disabled={loading || resetLoading}
                        onClick={handleForgotPassword}
                      >
                        {resetLoading ? 'Sending…' : 'Forgot password?'}
                      </Button>
                    </div>
                    <div className="auth-password-wrap">
                      <UniversalInput
                        type={showPassword ? 'text' : 'password'}
                        name="password"
                        signal={$form}
                        placeholder=""
                        required
                        disabled={loading}
                        controlClassName={PW_FIELD_CONTROL_CLASS}
                      />
                      <button
                        type="button"
                        className="auth-password-toggle"
                        onClick={() => setShowPassword((v) => !v)}
                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                        disabled={loading}
                      >
                        <FontAwesomeIcon icon={showPassword ? faEyeSlash : faEye} />
                      </button>
                    </div>
                  </Form.Group>

                  <Form.Check
                    type="checkbox"
                    id="login-remember-me"
                    className="auth-remember-check mb-16"
                    label="Keep me signed in"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    disabled={loading}
                  />

                  <Button
                    variant="primary"
                    type="submit"
                    className="w-100 auth-submit-btn"
                    disabled={loading}
                  >
                    {loading ? 'Signing in…' : 'Sign in'}
                  </Button>
                </Form>

                <footer className="auth-footer text-center mt-24">
                  <div className="d-flex flex-wrap justify-content-center gap-12 mb-8">
                    <a
                      href="https://portfoliowatch.co/privacy"
                      className="auth-footer__link"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Privacy
                    </a>
                    <a
                      href="https://portfoliowatch.co/terms"
                      className="auth-footer__link"
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Terms
                    </a>
                    <a
                      href="mailto:support@portfoliowatch.co"
                      className="auth-footer__link"
                    >
                      Support
                    </a>
                  </div>
                  <div className="text-muted small">© Portfolio Watch</div>
                </footer>
              </Card.Body>
            </Card>
          </Col>
        </Row>
      </Container>
    </div>
  );
};

export default Login;