import { createContext, useCallback, useContext, useRef, useState } from 'react';
import { CheckCircle } from 'lucide-react';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [message, setMessage] = useState('');
  const [visible, setVisible] = useState(false);
  const timerRef = useRef(null);

  const showToast = useCallback((msg) => {
    setMessage(msg);
    setVisible(true);
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setVisible(false), 2600);
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <div
        className={`fixed bottom-5 left-1/2 -translate-x-1/2 bg-ink text-white px-5 py-3 rounded-full text-sm font-semibold shadow-xl items-center gap-2 z-[90] ${
          visible ? 'flex' : 'hidden'
        }`}
      >
        <CheckCircle className="w-5 h-5 text-green-400" />
        <span>{message}</span>
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within ToastProvider');
  return ctx;
}
