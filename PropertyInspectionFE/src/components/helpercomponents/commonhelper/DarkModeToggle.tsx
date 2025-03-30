import React from 'react';
import { Switch } from 'antd';
import { useDarkModeStore } from '../../../store/darkModeStore';
import { AnimatedMoon, AnimatedSun } from './AnimatedIcons';






const DarkModeToggle: React.FC = () => {
  const isDarkMode = useDarkModeStore((state) => state.isDarkMode);
  const toggleDarkMode = useDarkModeStore((state) => state.toggleDarkMode);




  

  return (
    <div style={{ textAlign: 'center', padding: '10px 0' }}>
      <Switch
        checked={isDarkMode}
        onChange={toggleDarkMode}
        checkedChildren={<AnimatedSun/>}
        unCheckedChildren={<AnimatedMoon/>}
      />
    </div>
  );
};

export default DarkModeToggle;
