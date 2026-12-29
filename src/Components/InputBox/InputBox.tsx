import React, { useState } from 'react';
import './InputBox.scss';
import ClosedEyeBtn from '../ClosedEyeBtn/ClosedEyeBtn';

function InputBox(props) {
  const [typeText, setTypeText] = useState(false);

  return (
    <div className="textBox">
      <label htmlFor={props.type}>{props.label}</label>
      <div className="inputBox">
        <img src={props.image} alt="" className="firstImg" />
        <input
          type={
            props.type === 'password'
              ? typeText
                ? 'text'
                : 'password'
              : props.type
          }
          id={props.type}
          placeholder={`Enter your ${props.label}`}
          value={props.value}
          onChange={(e) => props.setValue(e.target.value)}
        />
        {props.Error && <p className="showError">{props.Error}</p>}
        {props.type == 'password' && (
          <ClosedEyeBtn setTypeText={setTypeText} typeText={typeText} />
        )}
      </div>
    </div>
  );
}

export default InputBox;
