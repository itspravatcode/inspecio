import { FC } from 'react';
import { SunOutlined, MoonOutlined } from '@ant-design/icons';
import './AnimatedIcons.css';

export const AnimatedSun: FC = () => (
  <div className="animated-sun">
    <SunOutlined style={{ color: '#fff' }} />
  </div>
);

export const AnimatedMoon: FC = () => (
  <div className="animated-moon">
    <MoonOutlined style={{ color: '#000' }} />
  </div>
);
