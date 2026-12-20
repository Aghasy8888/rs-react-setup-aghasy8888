import styles from './PageStep.module.css';

interface PageStepProps {
  label: 'Previous' | 'Next';
  mark: '<' | '>';
  disabled: boolean;
  onStep: () => void;
}

const PageStep = ({ label, mark, disabled, onStep }: PageStepProps) => {
  return (
    <button
      type="button"
      className={styles.pageStep}
      aria-label={label}
      disabled={disabled}
      onClick={onStep}
    >
      <span className={styles.shortLabel} aria-hidden="true">
        {mark}
      </span>
      <span className={styles.longLabel}>{label}</span>
    </button>
  );
};

export default PageStep;
