import { Route, Routes } from 'react-router';
import { ThemeProvider } from './components';
import { CartPage, NotFoundPage, ProductsPage, RootLayout } from './pages';

const App = () => {
  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={<RootLayout />}>
          <Route index element={<ProductsPage />} />
          <Route path="cart" element={<CartPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ThemeProvider>
  );
};

export default App;
