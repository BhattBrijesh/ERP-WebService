import { Outlet } from 'react-router-dom';
import './AuthLayout.css';
import LeftLoginLayout from '../../Components/LeftLoginLayout/LeftLoginLayout';
import AuthPageFooter from '../../Components/AuthPageFooter/AuthPageFooter';
import AuthPageLogo from '../../Components/AuthPageLogo/AuthPageLogo';
import LanguageSelector from '../../Components/LanguageSelector/LanguageSelector';

function AuthLayout() {
  return (
    <div className="auth-layout">
      <LeftLoginLayout />
      <main className="authContent">
        <LanguageSelector />
        <div className="authContent-scroll">
          <AuthPageLogo />
          <Outlet />
        </div>
        <AuthPageFooter />
      </main>
    </div>
  );
}

export default AuthLayout;
