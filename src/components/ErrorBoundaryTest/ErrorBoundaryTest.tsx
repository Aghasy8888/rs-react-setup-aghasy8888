import { useState } from 'react';
import styles from './ErrorBoundaryTest.module.css';

const ErrorBoundaryTest = () => {
  const [shouldThrow, setShouldThrow] = useState(false);
  if (shouldThrow) {
    throw new Error('Test error');
  }

  const handleClick = () => {
    setShouldThrow(true);
  };

  return (
    <button type="button" className={styles.errorBoundaryTest} onClick={handleClick}>
      Test error
    </button>
  );
};

export default ErrorBoundaryTest;
