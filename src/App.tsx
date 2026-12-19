import { Route, Routes } from 'react-router';
import { AboutPage, CatalogPage, CharacterDetail, NotFoundPage, RootLayout } from './pages';

export const App = () => {
  return (
    <Routes>
      <Route path="/" element={<RootLayout />}>
        <Route element={<CatalogPage />}>
          <Route index element={<p>No character selected</p>} />
          <Route path=":id" element={<CharacterDetail />} />
        </Route>
        <Route path="about" element={<AboutPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
};
