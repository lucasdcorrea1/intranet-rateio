import { RouterProvider } from 'react-router-dom';

// project import
// import router from 'routes';
import ThemeCustomization from 'themes';
import router from 'routes/index'
import ScrollTop from 'components/ScrollTop';
import { AuthProvider } from 'contexts/auth-reducer/auth';

// ==============================|| APP - THEME, ROUTER, LOCAL ||============================== //

export default function App() {
  return (
    <ThemeCustomization>
      <AuthProvider>
        <ScrollTop>
          <RouterProvider router={router} />
        </ScrollTop>
      </AuthProvider>
    </ThemeCustomization>
  );
}
