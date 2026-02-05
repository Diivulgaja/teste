 import { Check, X } from 'lucide-react';
 import { useAllAppointments, useUpdateAppointmentStatus } from '@/hooks/useAppointments';
 
 export function AdminAgenda() {
   const { data: appointments, isLoading } = useAllAppointments();
   const updateStatus = useUpdateAppointmentStatus();
 
   const statusColors: Record<string, string> = {
     'confirmado': 'bg-blue-500/10 text-blue-500 border-blue-500/20',
     'pendente': 'bg-primary/10 text-primary border-primary/20',
     'concluido': 'bg-success/10 text-success border-success/20',
     'cancelado': 'bg-destructive/10 text-destructive border-destructive/20',
   };
 
   if (isLoading) {
     return (
       <div className="admin-glass-panel rounded-2xl overflow-hidden border border-border">
         <div className="p-8">
           <div className="loader mx-auto" />
         </div>
       </div>
     );
   }
 
   return (
     <div className="space-y-6 animate-fade-in-up">
       <div className="admin-glass-panel rounded-2xl overflow-hidden border border-border">
         <div className="overflow-x-auto">
           <table className="w-full text-left border-collapse">
             <thead>
               <tr className="bg-secondary/50 border-b border-border text-xs text-muted-foreground uppercase tracking-wider">
                 <th className="p-5 font-bold">Cliente</th>
                 <th className="p-5 font-bold">Serviço</th>
                 <th className="p-5 font-bold">Data</th>
                 <th className="p-5 font-bold">Horário</th>
                 <th className="p-5 font-bold">Status</th>
                 <th className="p-5 font-bold text-right">Ações</th>
               </tr>
             </thead>
             <tbody className="text-sm divide-y divide-border">
               {appointments?.map(a => {
                 const date = new Date(a.date_time);
                 return (
                   <tr key={a.id} className="hover:bg-secondary/30 transition-colors group">
                     <td className="p-5">
                       <div className="font-bold text-foreground">{a.client_name}</div>
                       <div className="text-xs text-muted-foreground">{a.client_phone}</div>
                     </td>
                     <td className="p-5 text-muted-foreground">{a.services?.name || '-'}</td>
                     <td className="p-5 text-muted-foreground text-sm">
                       {date.toLocaleDateString('pt-BR')}
                     </td>
                     <td className="p-5 text-foreground font-bold">
                       {date.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}
                     </td>
                     <td className="p-5">
                       <span className={`px-3 py-1 rounded-full text-xs font-bold border uppercase tracking-wider ${statusColors[a.status] || ''}`}>
                         {a.status}
                       </span>
                     </td>
                     <td className="p-5 text-right">
                       <div className="flex gap-2 justify-end opacity-50 group-hover:opacity-100 transition-opacity">
                         {a.status !== 'concluido' && (
                           <button
                             onClick={() => updateStatus.mutate({ id: a.id, status: 'concluido' })}
                             className="p-2 hover:bg-success/20 text-success rounded-lg transition-colors"
                             title="Concluir"
                           >
                             <Check className="w-4 h-4" />
                           </button>
                         )}
                         {a.status !== 'cancelado' && (
                           <button
                             onClick={() => updateStatus.mutate({ id: a.id, status: 'cancelado' })}
                             className="p-2 hover:bg-destructive/20 text-destructive rounded-lg transition-colors"
                             title="Cancelar"
                           >
                             <X className="w-4 h-4" />
                           </button>
                         )}
                       </div>
                     </td>
                   </tr>
                 );
               })}
             </tbody>
           </table>
           {!appointments?.length && (
             <div className="text-center py-10 text-muted-foreground">
               Nenhum agendamento encontrado.
             </div>
           )}
         </div>
       </div>
     </div>
   );
 }