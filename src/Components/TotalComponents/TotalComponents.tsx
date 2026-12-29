import React from "react";
import "./TotalComponents.css";
import yellowBuilderContainer from "../../assets/TotalComponentAssets/totalInstitutions.svg"

function TotalComponents() {
  return (
    <div className="totalContainer">
      <div className="totalTitle">
        <h3>Total Institutions</h3>
        <div className="imgContainer">
          <img src={yellowBuilderContainer} alt="" />
        </div>
      </div>
      <div className="totalData">
        <div className="totalNumber">245</div>
        <div className="totalActivity">
          <span className="active">Active: 159</span>
          <span className="pending">Pending: 37</span>
        </div>
      </div>
    </div>
  );
}

export default TotalComponents;
