'use client';
import { useRef, useState } from 'react';
import { useServerInsertedHTML } from 'next/navigation';
import { Provider } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import { makeStore } from '@/store';
import { ThemeProvider, themeScript, useTheme } from '@/context/ThemeContext/page';
import { ConfirmProvider } from '@/components/ui/Dialog/page';
// Inserted into the server HTML once, so the theme is set before paint without React's <script> warning.
function ThemeScript() {
  const done = useRef(false);
  useServerInsertedHTML(() => {
    if (done.current) return null;
    done.current = true;
    return <script dangerouslySetInnerHTML={{ __html: themeScript }} />;
  });
  return null;
}
function Toasts() {
  const { theme } = useTheme();
  return <ToastContainer position="bottom-center" autoClose={3000} hideProgressBar closeButton={false} theme={theme} />;
}
export default function Providers({ children }) {
  const [store] = useState(makeStore);
  return (
    <Provider store={store}>
      <ThemeScript />
      <ThemeProvider>
        <ConfirmProvider>
          {children}
          <Toasts />
        </ConfirmProvider>
      </ThemeProvider>
    </Provider>
  );
}
