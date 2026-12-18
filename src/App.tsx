import { Route, Routes } from 'react-router';
import { AboutPage } from './pages/index.ts';
import { CatalogPage } from './pages/index.ts';
import { CharacterDetail } from './pages/index.ts';
import { NotFoundPage } from './pages/index.ts';
import { RootLayout } from './pages/index.ts';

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
