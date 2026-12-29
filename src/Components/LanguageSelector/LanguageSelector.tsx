import React from "react";
import globe from "../../assets/iconoir_language.png";
import "./LanguageSelector.css";


function LanguageSelector() {
  return (
    <div className="languageSelector">
      <img src={globe} alt="" />
      <select>
        <option value="english">English</option>
      </select>
    </div>
  );
}

export default LanguageSelector;
