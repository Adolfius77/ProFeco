import { OfertasEnVivoProvider } from '@/ofertas/context/OfertasEnVivoContext';
import { AppRoutes } from '@/routes/AppRoutes';
import { AuthProvider } from '@/usuarios/context/AuthContext';

export function App({ wsUrl }: { wsUrl?: string }) {
  return (
    <AuthProvider>
      <OfertasEnVivoProvider url={wsUrl}>
        <AppRoutes />
      </OfertasEnVivoProvider>
    </AuthProvider>
  );
}
