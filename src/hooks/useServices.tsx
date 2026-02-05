 import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
 import { supabase } from '@/integrations/supabase/client';
 import { toast } from 'sonner';
 
 export interface Service {
   id: number;
   name: string;
   description: string | null;
   price: number;
   duration_min: number;
   popular: boolean;
   active: boolean;
 }
 
 export function useServices() {
   return useQuery({
     queryKey: ['services'],
     queryFn: async () => {
       const { data, error } = await supabase
         .from('services')
         .select('*')
         .eq('active', true)
         .order('id');
       
       if (error) throw error;
       return data as Service[];
     },
   });
 }
 
 export function useAllServices() {
   return useQuery({
     queryKey: ['services-all'],
     queryFn: async () => {
       const { data, error } = await supabase
         .from('services')
         .select('*')
         .order('id');
       
       if (error) throw error;
       return data as Service[];
     },
   });
 }
 
 export function useCreateService() {
   const queryClient = useQueryClient();
   
   return useMutation({
     mutationFn: async (service: Omit<Service, 'id'>) => {
       const { data, error } = await supabase
         .from('services')
         .insert(service)
         .select()
         .single();
       
       if (error) throw error;
       return data;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ['services'] });
       queryClient.invalidateQueries({ queryKey: ['services-all'] });
       toast.success('Serviço criado com sucesso!');
     },
     onError: () => {
       toast.error('Erro ao criar serviço');
     },
   });
 }
 
 export function useUpdateService() {
   const queryClient = useQueryClient();
   
   return useMutation({
     mutationFn: async ({ id, ...service }: Partial<Service> & { id: number }) => {
       const { data, error } = await supabase
         .from('services')
         .update(service)
         .eq('id', id)
         .select()
         .single();
       
       if (error) throw error;
       return data;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ['services'] });
       queryClient.invalidateQueries({ queryKey: ['services-all'] });
       toast.success('Serviço atualizado!');
     },
     onError: () => {
       toast.error('Erro ao atualizar serviço');
     },
   });
 }
 
 export function useDeleteService() {
   const queryClient = useQueryClient();
   
   return useMutation({
     mutationFn: async (id: number) => {
       const { error } = await supabase
         .from('services')
         .delete()
         .eq('id', id);
       
       if (error) throw error;
     },
     onSuccess: () => {
       queryClient.invalidateQueries({ queryKey: ['services'] });
       queryClient.invalidateQueries({ queryKey: ['services-all'] });
       toast.success('Serviço removido!');
     },
     onError: () => {
       toast.error('Erro ao remover serviço');
     },
   });
 }