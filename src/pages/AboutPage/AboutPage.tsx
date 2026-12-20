import { about } from '../../data';
import styles from './AboutPage.module.css';

const { title, name, handle, role, summary, skills, languages, links } = about;

const AboutPage = () => {
  return (
    <section className={styles.aboutPage}>
      <h2 className={styles.aboutTitle}>{title}</h2>
      <div className={styles.aboutCard}>
        <p className={styles.aboutName}>{name}</p>
        <p className={styles.aboutHandle}>{handle}</p>
        <p>{role}</p>
        <p>{summary}</p>
        <ul className={styles.aboutSkills}>
          {skills.map((skill) => (
            <li key={skill}>{skill}</li>
          ))}
        </ul>
        <p>{languages}</p>
        <p className={styles.aboutLinks}>
          {links.map((link) => (
            <a
              key={link.href}
              className={styles.aboutLink}
              href={link.href}
              target="_blank"
              rel="noopener noreferrer"
            >
              {link.label}
            </a>
          ))}
        </p>
      </div>
    </section>
  );
};

export default AboutPage;
