import type { ComponentProps } from 'react';
import { joinClasses } from '../../helpers';
import styles from './Button.module.css';

const Button = ({ type = 'button', className, ...rest }: ComponentProps<'button'>) => {
  return <button {...rest} type={type} className={joinClasses(styles.button, className)} />;
};

export default Button;
