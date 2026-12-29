import React from "react";
import TransactionData from "../TransactionData/TransactionData";

function TransactionVolume() {
  return (
    <div className="transactionVolumeContainer">
      <h3 className="transactionTitle">Transaction Volume</h3>
      <TransactionData />
    </div>
  );
}

export default TransactionVolume;
