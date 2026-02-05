 import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
 import { supabase } from '@/integrations/supabase/client';
 import { toast } from 'sonner';
 import { useAuth } from './useAuth';
 
 export interface Appointment {
   id: number;
   user_id: string;
   service_id: number | null;
   barber_name: string | null;
   date_time: string;
   client_name: string;
   client_phone: string;
   notes: string | null;
   status: 'confirmado' | 'pendente' | 'concluido' | 'cancelado';
   created_at: string;
   services?: {
     name: string;
     price: number;
     duration_min: number;
   };
 }
 
 export function useUserAppointments() {
   const { user } = useAuth();
   
   return useQuery({
     queryKey: ['appointments', user?.id],
     queryFn: async () => {
       if (!user) return [];
       
       const { data, error } = await supabase
         .from('appointments')
         .select(`
           *,
           services (name, price, duration_min)
         `)
         .eq('user_id', user.id)
         .order('date_time', { ascending: false });
       
       if (error) throw error;
       return data as Appointment[];
     },
     enabled: !!user,
   });
 }
 
 export function useAllAppointments() {
   const { user } = useAuth();
   
   return useQuery({
     queryKey: ['appointments-all'],
     queryFn: async () => {
       const { data, error } = await supabase
         .from('appointments')
         .select(`
           *,
           services (name, price, duration_min)
         `)
         .order('date_time', { ascending: true });
       
       if (error) throw error;
       return data as Appointment[];
     },
     enabled: !!user?.isAdmin,
   });
 }
 
 export function useCreateAppointment() {
   const queryClient = useQueryClient();
   const { user } = useAuth();
   
   return useMutation({
     mutationFn: async (appointment: {
       service_id: number;
       barber_name: string;
       date_time: string;
       client_name: string;
       client_phone: string;
       notes?: string;
     }) => {
       if (!user) throw new Error('Usuário não autenticado');
       
       const { data, error } = await supabase
         .from('appointments')
         .insert({
           ...appointment,
           user_id: user.id,
           status: 'confirmado',
         })
         .select()
         .single();
       
       if (error) throw error;
       return data;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ['appointments'] });
       queryClient.invalidateQueries({ queryKey: ['appointments-all'] });
       toast.success('Agendamento confirmado!');
     },
     onError: () => {
       toast.error('Erro ao agendar. Verifique se o horário já foi ocupado.');
     },
   });
 }
 
 export function useUpdateAppointmentStatus() {
   const queryClient = useQueryClient();
   
   return useMutation({
     mutationFn: async ({ id, status }: { id: number; status: string }) => {
       const { error } = await supabase
         .from('appointments')
         .update({ status })
         .eq('id', id);
       
       if (error) throw error;
     },
     onSuccess: (_, { status }) => {
       queryClient.invalidateQueries({ queryKey: ['appointments'] });
       queryClient.invalidateQueries({ queryKey: ['appointments-all'] });
       toast.success(`Agendamento ${status}!`);
     },
     onError: () => {
       toast.error('Erro ao atualizar status');
     },
   });
 }
 
 // Buscar horários ocupados para uma data
 export async function fetchUnavailableSlots(dateStr: string, barberId?: number): Promise<string[]> {
   const { data, error } = await supabase
     .from('appointments')
     .select('date_time, barber_name')
     .gte('date_time', `${dateStr}T00:00:00`)
     .lt('date_time', `${dateStr}T23:59:59`);
 
   if (error) {
     console.warn("fetchUnavailableSlots error", error);
     return [];
   }
 
   return (data || [])
     .map(r => {
       const time = new Date(r.date_time).toLocaleTimeString('pt-BR', { 
         hour: '2-digit', 
         minute: '2-digit',
         hour12: false 
       });
       return time;
     })
     .filter(Boolean);
 }