 import { useState } from 'react';
 import { Plus, Edit2, Trash2, Scissors, X } from 'lucide-react';
 import { useAllServices, useCreateService, useUpdateService, useDeleteService, Service } from '@/hooks/useServices';
 import { Button } from '@/components/ui/button';
 import { Input } from '@/components/ui/input';
 import { Label } from '@/components/ui/label';
 import { Checkbox } from '@/components/ui/checkbox';
 
 export function AdminServices() {
   const { data: services, isLoading } = useAllServices();
   const createService = useCreateService();
   const updateService = useUpdateService();
   const deleteService = useDeleteService();
   
   const [modalOpen, setModalOpen] = useState(false);
   const [editingService, setEditingService] = useState<Service | null>(null);
   
   // Form state
   const [name, setName] = useState('');
   const [price, setPrice] = useState('');
   const [duration, setDuration] = useState('30');
   const [description, setDescription] = useState('');
   const [popular, setPopular] = useState(false);
 
   const openModal = (service?: Service) => {
     if (service) {
       setEditingService(service);
       setName(service.name);
       setPrice(String(service.price));
       setDuration(String(service.duration_min));
       setDescription(service.description || '');
       setPopular(service.popular);
     } else {
       setEditingService(null);
       setName('');
       setPrice('');
       setDuration('30');
       setDescription('');
       setPopular(false);
     }
     setModalOpen(true);
   };
 
   const handleSubmit = async (e: React.FormEvent) => {
     e.preventDefault();
     
     const data = {
       name,
       price: Number(price),
       duration_min: Number(duration),
       description,
       popular,
       active: true,
     };
 
     if (editingService) {
       await updateService.mutateAsync({ id: editingService.id, ...data });
     } else {
       await createService.mutateAsync(data);
     }
     
     setModalOpen(false);
   };
 
   const handleDelete = async (id: number) => {
     if (confirm('Tem certeza que deseja excluir este serviço?')) {
       await deleteService.mutateAsync(id);
     }
   };
 
   if (isLoading) {
     return (
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {[1, 2, 3, 4, 5, 6].map(i => (
           <div key={i} className="h-52 skeleton rounded-2xl" />
         ))}
       </div>
     );
   }
 
   return (
     <div className="space-y-6 animate-fade-in-up">
       <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
         {/* Add New Card */}
         <div
           onClick={() => openModal()}
           className="admin-glass-panel p-6 rounded-2xl flex flex-col items-center justify-center gap-4 border-2 border-dashed border-border hover:border-primary/50 cursor-pointer group transition-all min-h-[200px]"
         >
           <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center group-hover:bg-primary transition-colors">
             <Plus className="w-8 h-8 text-muted-foreground group-hover:text-primary-foreground" />
           </div>
           <p className="font-bold text-muted-foreground group-hover:text-primary">Novo Serviço</p>
         </div>
 
         {/* Service Cards */}
         {services?.map(s => (
           <div key={s.id} className="admin-glass-panel p-6 rounded-2xl relative group">
             <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
               <button
                 onClick={() => openModal(s)}
                 className="p-2 bg-secondary hover:bg-primary rounded-lg text-foreground hover:text-primary-foreground transition-colors"
               >
                 <Edit2 className="w-4 h-4" />
               </button>
               <button
                 onClick={() => handleDelete(s.id)}
                 className="p-2 bg-secondary hover:bg-destructive rounded-lg text-foreground hover:text-destructive-foreground transition-colors"
               >
                 <Trash2 className="w-4 h-4" />
               </button>
             </div>
             
             <div className="flex items-center justify-between mb-4">
               <div className="p-3 bg-secondary rounded-xl text-primary">
                 <Scissors className="w-5 h-5" />
               </div>
               <span className="font-bold text-foreground bg-secondary px-3 py-1 rounded-lg">
                 R$ {s.price}
               </span>
             </div>
             
             <h3 className="font-bold text-foreground text-lg mb-1">{s.name}</h3>
             <p className="text-xs text-muted-foreground mb-4 h-10 overflow-hidden text-ellipsis">
               {s.description || 'Sem descrição'}
             </p>
             
             <div className="flex gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">
               <span>{s.duration_min} min</span>
               {s.popular && <span className="text-primary">• Popular</span>}
               {!s.active && <span className="text-destructive">• Inativo</span>}
             </div>
           </div>
         ))}
       </div>
 
       {/* Modal */}
       {modalOpen && (
         <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-background/80 backdrop-blur-sm">
           <div className="glass-panel w-full max-w-md rounded-2xl border border-border shadow-2xl overflow-hidden">
             <div className="p-6 border-b border-border flex justify-between items-center">
               <h3 className="text-xl font-bold text-foreground">
                 {editingService ? 'Editar Serviço' : 'Novo Serviço'}
               </h3>
               <button
                 onClick={() => setModalOpen(false)}
                 className="p-2 hover:bg-secondary rounded-full text-muted-foreground hover:text-foreground transition-colors"
               >
                 <X className="w-5 h-5" />
               </button>
             </div>
             
             <form onSubmit={handleSubmit} className="p-6 space-y-4">
               <div className="space-y-2">
                 <Label>Nome do Serviço</Label>
                 <Input
                   value={name}
                   onChange={(e) => setName(e.target.value)}
                   placeholder="Ex: Corte Masculino"
                   required
                 />
               </div>
               
               <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <Label>Preço (R$)</Label>
                   <Input
                     type="number"
                     value={price}
                     onChange={(e) => setPrice(e.target.value)}
                     placeholder="45"
                     required
                   />
                 </div>
                 <div className="space-y-2">
                   <Label>Duração (min)</Label>
                   <Input
                     type="number"
                     value={duration}
                     onChange={(e) => setDuration(e.target.value)}
                     placeholder="30"
                     required
                   />
                 </div>
               </div>
               
               <div className="space-y-2">
                 <Label>Descrição</Label>
                 <Input
                   value={description}
                   onChange={(e) => setDescription(e.target.value)}
                   placeholder="Descrição do serviço"
                 />
               </div>
               
               <div className="flex items-center space-x-2">
                 <Checkbox
                   id="popular"
                   checked={popular}
                   onCheckedChange={(checked) => setPopular(checked === true)}
                 />
                 <Label htmlFor="popular" className="cursor-pointer">Marcar como Popular</Label>
               </div>
               
               <div className="flex gap-3 pt-4">
                 <Button
                   type="button"
                   variant="outline"
                   onClick={() => setModalOpen(false)}
                   className="flex-1"
                 >
                   Cancelar
                 </Button>
                 <Button
                   type="submit"
                   className="flex-1"
                   disabled={createService.isPending || updateService.isPending}
                 >
                   {(createService.isPending || updateService.isPending) ? (
                     <span className="loader" />
                   ) : (
                     'Salvar'
                   )}
                 </Button>
               </div>
             </form>
           </div>
         </div>
       )}
     </div>
   );
 }