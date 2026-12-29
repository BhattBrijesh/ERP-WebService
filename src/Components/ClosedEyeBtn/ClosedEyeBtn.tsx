import React from "react";
import closedEye from "../../assets/passwordShowIcon.svg";
import openEye from "../../assets/passwordHideIcon.svg";
import "./ClosedEyeBtn.css";

function ClosedEyeBtn({ setTypeText, typeText }) {
  function changeType() {
    setTypeText(!typeText);
  }

  return (
    <img
      src={!typeText ? openEye : closedEye}
      className="eye"
      onClick={changeType}
      alt={typeText ? "Hide password" : "Show password"}
    />
  );
}

export default ClosedEyeBtn;