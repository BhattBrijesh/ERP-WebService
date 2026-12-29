import React from "react";
import "./OpsRowComponent.css";
import watch from "../../assets/OpsRowComponent/watch.svg"
import checkBox from "../../assets/OpsRowComponent/rightBtn.svg"

function OpsRowComponent() {
  return (
    <div className="opsRowContainer">
      <div className="opsRowImgContainer">
        <img src={watch} alt="" />
      </div>
      <div className="opsRowContent">
        <h3>Pending Approvals</h3>
        <h2 className="opsRowCount">32</h2>
      </div>
      <div className="opsRowArrow">
        <img src={checkBox} alt="" />
      </div>
    </div>
  );
}

export default OpsRowComponent;
