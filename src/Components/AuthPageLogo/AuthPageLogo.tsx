import Logo from "../../assets/Talvo-Logo.svg";
import "./AuthPageLogo.scss";

function AuthPageLogo() {
  return (
    <div className="authLogoWrapper">
      <img src={Logo} alt="ERP-WebService" />
    </div>
  );
}

export default AuthPageLogo;
