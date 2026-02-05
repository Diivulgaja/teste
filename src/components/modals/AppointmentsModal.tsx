 import { X, CalendarCheck, MessageCircle } from 'lucide-react';
 import { useUserAppointments } from '@/hooks/useAppointments';
 import { BUSINESS_CONFIG } from '@/lib/config';
 
 interface AppointmentsModalProps {
   isOpen: boolean;
   onClose: () => void;
 }
 
 export function AppointmentsModal({ isOpen, onClose }: AppointmentsModalProps) {
   const { data: appointments, isLoading } = useUserAppointments();
 
   if (!isOpen) return null;
 
   const statusColors: Record<string, string> = {
     'confirmado': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
     'pendente': 'bg-primary/10 text-primary border-primary/20',
     'concluido': 'bg-success/10 text-success border-success/20',
     'cancelado': 'bg-destructive/10 text-destructive border-destructive/20',
   };
 
   return (
     <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
       <div className="absolute inset-0 bg-background/80 backdrop-blur-md" onClick={onClose} />
       
       <div className="glass-panel w-full max-w-2xl rounded-2xl shadow-2xl relative z-10 flex flex-col max-h-[80vh] overflow-hidden animate-scale-up border border-border bg-card">
         {/* Header */}
         <div className="p-6 border-b border-border flex justify-between items-center bg-secondary/50">
           <h3 className="text-xl font-bold text-foreground flex items-center gap-2">
             <CalendarCheck className="text-primary w-5 h-5" /> Meus Agendamentos
           </h3>
           <button onClick={onClose} className="p-2 hover:bg-secondary rounded-full text-muted-foreground hover:text-foreground transition-colors">
             <X className="w-5 h-5" />
           </button>
         </div>
 
         {/* Content */}
         <div className="flex-1 overflow-y-auto p-6 space-y-4">
           {isLoading ? (
             <div className="flex justify-center p-10">
               <div className="loader" />
             </div>
           ) : !appointments?.length ? (
             <div className="text-center py-10 text-muted-foreground">
               Sem agendamentos.
             </div>
           ) : (
             appointments.map(a => {
               const date = new Date(a.date_time);
               const dateStr = date.toLocaleDateString('pt-BR');
               const timeStr = date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
               const waTxt = `Olá! Gostaria de cancelar o agendamento de ${a.services?.name || 'serviço'} no dia ${dateStr} às ${timeStr}.`;
               const waUrl = `https://wa.me/${BUSINESS_CONFIG.whatsappE164}?text=${encodeURIComponent(waTxt)}`;
 
               return (
                 <div key={a.id} className="glass-card p-4 rounded-xl">
                   <div className="flex items-start justify-between gap-3">
                     <div>
                       <div className="font-bold text-foreground">{a.services?.name || 'Serviço'}</div>
                       <div className="text-xs text-muted-foreground">{dateStr} às {timeStr}</div>
                       <div className="text-xs text-muted-foreground">{a.barber_name}</div>
                       <span className={`inline-block mt-2 px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${statusColors[a.status] || ''}`}>
                         {a.status}
                       </span>
                     </div>
                     {a.status !== 'cancelado' && a.status !== 'concluido' && (
                       <a
                         href={waUrl}
                         target="_blank"
                         rel="noopener noreferrer"
                         className="text-xs font-bold px-3 py-2 rounded-lg bg-secondary border border-border hover:border-primary/60 text-primary flex items-center gap-1"
                       >
                         <MessageCircle className="w-3 h-3" /> Cancelar
                       </a>
                     )}
                   </div>
                 </div>
               );
             })
           )}
         </div>
       </div>
     </div>
   );
 }