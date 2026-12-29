import './PasswordUpdation.css';
import { StyledButton } from '../../../Components/ui/StyledButton';
import circleCheck from '../../../assets/check-icon.svg';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../../../routes/paths';

function PasswordUpdation() {
  const navigate = useNavigate();

  return (
    <div className="rightContainer">
      <div className="rightMainContainer">
        <div className="updatedContent">
          <div className="updateImageContainer">
            <img src={circleCheck} alt="" />
          </div>
          <h1>Password Updated !</h1>
          <p>
            Your password has been reset successfully. You can now login using
            your password.
          </p>
          <StyledButton
            title="Go to Login"
            onClick={() => navigate(ROUTES.LOGIN)}
          />
        </div>
      </div>
    </div>
  );
}

export default PasswordUpdation;
