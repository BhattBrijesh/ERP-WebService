import "./Button.css";
import { useNavigate } from "react-router-dom";

interface ButtonProps {
  text: string;
  type?: "button" | "submit" | "reset";
  redirect?: string;
}

function Button({ text, type = "button", redirect }: ButtonProps) {
  const navigate = useNavigate();

  const handleClick = () => {
    if (redirect) {
      navigate(redirect);
    }
  };

  return (
    <button type={type} className="loginBtn" onClick={handleClick}>
      {text}
    </button>
  );
}

export default Button;
