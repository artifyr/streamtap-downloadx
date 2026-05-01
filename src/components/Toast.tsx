interface ToastProps {
  message: string;
  visible: boolean;
}

export default function Toast({ message, visible }: ToastProps) {
  return (
    <div 
      className={`fixed bottom-8 right-8 transform transition-all duration-500 glass px-8 py-4 rounded-2xl shadow-[0_10px_40px_rgba(0,0,0,0.5)] z-50 pointer-events-none border border-white/10 ${
        visible ? 'translate-y-0 opacity-100' : 'translate-y-8 opacity-0'
      }`}
    >
      <span className="text-white/90 font-medium tracking-wide text-sm">{message}</span>
    </div>
  );
}
