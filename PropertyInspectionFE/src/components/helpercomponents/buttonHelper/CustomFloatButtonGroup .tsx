import React, { useState } from 'react';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import './CustomFloatButtonGroup.css';
interface CustomFloatButtonGroupProps {
  onAdd: () => void;
  onSave: () => void;
  disabledAdd?: boolean;
  disabledSave?: boolean;
}

const CustomFloatButtonGroup: React.FC<CustomFloatButtonGroupProps> = ({ onAdd, onSave, disabledAdd, disabledSave }) => {
  const [isOpen, setIsOpen] = useState(false);

  const toggleOpen = (e:React.ChangeEvent<HTMLInputElement>) => {
    setIsOpen(e.target.checked);
  };

  return (
    <div className="floating_button">
      <input
        id="button"
        type="checkbox"
        className="main_button"
        checked={isOpen}
        onChange={toggleOpen}
      />
      <label htmlFor="button"></label>

      <div
        className="roundButton buttonAdd"
        onClick={() => {
          if (!disabledAdd) onAdd();
        }}
      >
        <FontAwesomeIcon icon="plus" className="icon" />
      </div>

      <div
        className="roundButton buttonSave"
        onClick={() => {
          if (!disabledSave) onSave();
        }}
      >
        <FontAwesomeIcon icon="save" className="icon" />
      </div>
    </div>
  );
};

export default CustomFloatButtonGroup;
