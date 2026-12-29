import React from "react";
import "./Summary.css";
import donutContainer from "../../assets/Donut-Container.png";

function Summary() {
  return (
    <div className="summaryContainer">
      <h2>Institution Summary</h2>
      <div className="summaryContent">
        <img src={donutContainer} alt="" />

        <div className="summaryContentContainer">
          <div className="summaryData">
            <div className="summaryDataName">
              <span className="color"></span>
              <p>Active Institutions</p>
            </div>
            <p className="summaryDataCount">159</p>
          </div>

          <div className="summaryData">
            <div className="summaryDataName">
              <span className="color"></span>
              <p>Pending Institutions</p>
            </div>
            <p className="summaryDataCount">37</p>
          </div>

          <div className="summaryData">
            <div className="summaryDataName">
              <span className="color"></span>
              <p>Inactive Institutions</p>
            </div>
            <p className="summaryDataCount">29</p>
          </div>

          <div className="summaryData">
            <div className="summaryDataName">
              <span className="color"></span>
              <p>Suspended Institutions</p>
            </div>
            <p className="summaryDataCount">20</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Summary;
