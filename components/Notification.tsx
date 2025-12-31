import React from 'react';
import { X, CheckCircle, AlertCircle, Info, AlertTriangle } from 'lucide-react';
import { Notification as NotificationType } from '../types';

interface Props {
  notifications: NotificationType[];
  removeNotification: (id: string) => void;
}

const Notification: React.FC<Props> = ({ notifications, removeNotification }) => {
  return (
    <div className="fixed top-6 left-1/2 transform -translate-x-1/2 z-[60] flex flex-col gap-3 w-full max-w-md pointer-events-none px-4">
      {notifications.map((notif) => (
        <div
          key={notif.id}
          className={`pointer-events-auto flex items-center p-4 rounded-2xl shadow-2xl backdrop-blur-md border animate-message ${
            notif.type === 'success' ? 'bg-emerald-900/80 border-emerald-500/50 text-emerald-100' :
            notif.type === 'error' ? 'bg-rose-900/90 border-rose-500/50 text-rose-100' :
            notif.type === 'warning' ? 'bg-amber-900/80 border-amber-500/50 text-amber-100' :
            'bg-indigo-900/80 border-indigo-500/50 text-indigo-100'
          }`}
        >
          <div className="flex-shrink-0 ml-3 p-2 bg-white/10 rounded-full">
            {notif.type === 'success' && <CheckCircle size={20} />}
            {notif.type === 'error' && <AlertCircle size={20} />}
            {notif.type === 'warning' && <AlertTriangle size={20} />}
            {notif.type === 'info' && <Info size={20} />}
          </div>
          <div className="flex-1 text-sm font-medium leading-tight">{notif.message}</div>
          <button
            onClick={() => removeNotification(notif.id)}
            className="mr-3 p-1 hover:bg-white/20 rounded-full transition-colors"
          >
            <X size={16} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default Notification;