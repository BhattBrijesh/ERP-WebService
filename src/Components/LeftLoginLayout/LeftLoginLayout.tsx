import React from "react";
import "./LeftLoginLayout.css";
import chatImage from "../../assets/Group 196.svg";
import secureWindow from "../../assets/iconoir_secure-window.png";
import graphUpOutline from "../../assets/solar_graph-up-outline.png";
import userLine from "../../assets/clarity_users-line.png";

function LeftLoginLayout() {
  return (
    <>
      <div className="leftLoginContainer">
        <div className="headingContainer">
          <h1>Manage</h1>
          <div className="dot"></div>
          <h1>Monitor</h1>
          <div className="dot"></div>
          <h1> Control</h1>
        </div>
        <div className="paraContainer">
          <p>
            Welcome to the ERP-WebService Administration Portal. Securely manage
            institutions, users, transactions, reports, and platform operations
            with ease.
          </p>
        </div>
        <div className="imageContainer">
          <img src={chatImage} alt="Chat" />
        </div>
        <div className="leftLoginIconSection">
          <div className="iconsection">
            {/* <Image /> */}
            <img src={secureWindow} />
            <h2>Secure Access</h2>
          </div>

          <div className="iconsection">
            {/* <Image /> */}
            <img src={graphUpOutline} />
            <h2>Real Time Insights</h2>
          </div>

          <div className="iconsection">
            {/* <Image /> */}
            <img src={userLine} />
            <h2>Complete Control</h2>
          </div>
        </div>
      </div>
    </>
  );
}

export default LeftLoginLayout;
